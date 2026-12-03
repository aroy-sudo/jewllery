'use server';

import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { orders } from '@/db/schema';
import { requireAdmin } from '@/lib/auth/admin';
import { sendOrderStatusEmail } from '@/lib/email';
import { getRazorpayClient } from '@/lib/razorpay';

const updateOrderStatusSchema = z.object({
  orderId: z.string().uuid('Invalid order ID.'),
  status: z.enum([
    'PENDING',
    'PAID',
    'SHIPPED',
    'DELIVERED',
    'FAILED',
    'REFUNDED',
  ]),
  notifyCustomer: z.boolean().default(false),
  trackingNote: z
    .string()
    .trim()
    .max(300, 'Tracking note must be 300 characters or fewer.')
    .optional(),
});

export type UpdateOrderStatusInput = z.input<typeof updateOrderStatusSchema>;

export type UpdateOrderStatusResult = {
  ok: boolean;
  status?: z.infer<typeof updateOrderStatusSchema>['status'];
  emailSent: boolean;
  emailError?: string;
  error?: string;
};

export async function updateOrderStatus(
  input: UpdateOrderStatusInput
): Promise<UpdateOrderStatusResult> {
  await requireAdmin();

  const parsed = updateOrderStatusSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      emailSent: false,
      error: parsed.error.issues[0]?.message || 'Invalid status update request.',
    };
  }

  const { orderId, status, notifyCustomer, trackingNote } = parsed.data;
  const db = getDb();

  const existingOrder = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
    with: {
      items: true,
    },
  });

  if (!existingOrder) {
    return {
      ok: false,
      emailSent: false,
      error: 'Order not found',
    };
  }

  try {
    await db
      .update(orders)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, existingOrder.id));
  } catch (err) {
    console.error('updateOrderStatus DB update failed:', err);
    return {
      ok: false,
      emailSent: false,
      error: 'Unable to update order status in the database.',
    };
  }

  let emailSent = false;
  let emailError: string | undefined;

  if (notifyCustomer) {
    const emailRes = await sendOrderStatusEmail({
      to: existingOrder.customerEmail,
      orderId: existingOrder.id,
      customerName: existingOrder.shippingAddress.fullName,
      newStatus: status,
      totalInPaise: existingOrder.totalInPaise,
      trackingNote: trackingNote || undefined,
      items: existingOrder.items.map((item) => ({
        title: item.productTitleSnapshot,
        quantity: item.quantity,
        unitPriceInPaise: item.unitPriceInPaise,
      })),
    });

    emailSent = emailRes.sent;
    emailError = emailRes.error;
  }

  revalidatePath('/admin');
  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${existingOrder.id}`);
  revalidatePath('/orders');
  revalidatePath(`/orders/${existingOrder.id}`);

  return {
    ok: true,
    status,
    emailSent,
    emailError,
  };
}

const refundOrderIdSchema = z.string().uuid('Invalid order ID.');

export type IssueRefundResult = {
  ok: boolean;
  refundId?: string;
  error?: string;
};

export async function issueRazorpayRefund(
  orderId: string
): Promise<IssueRefundResult> {
  await requireAdmin();

  const idCheck = refundOrderIdSchema.safeParse(orderId);
  if (!idCheck.success) {
    return { ok: false, error: 'Invalid order ID.' };
  }

  const db = getDb();
  const existingOrder = await db.query.orders.findFirst({
    where: eq(orders.id, idCheck.data),
  });

  if (!existingOrder) {
    return { ok: false, error: 'Order not found.' };
  }

  if (!existingOrder.razorpayPaymentId) {
    return {
      ok: false,
      error: 'This order has no captured Razorpay payment ID to refund.',
    };
  }

  if (existingOrder.status !== 'PAID' && existingOrder.status !== 'SHIPPED') {
    return {
      ok: false,
      error: `Only PAID or SHIPPED orders can be refunded (current status: ${existingOrder.status}).`,
    };
  }

  let refundId: string;
  try {
    const refund = await getRazorpayClient().payments.refund(
      existingOrder.razorpayPaymentId,
      {
        amount: existingOrder.totalInPaise,
      }
    );
    refundId = refund.id;
  } catch (err) {
    console.error('Razorpay refund failed:', err);
    const message =
      err instanceof Error
        ? err.message
        : 'Razorpay rejected the refund request.';
    return { ok: false, error: message };
  }

  await db
    .update(orders)
    .set({
      status: 'REFUNDED',
      updatedAt: new Date(),
    })
    .where(eq(orders.id, existingOrder.id));

  revalidatePath('/admin');
  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${existingOrder.id}`);
  revalidatePath('/orders');
  revalidatePath(`/orders/${existingOrder.id}`);

  return { ok: true, refundId };
}
