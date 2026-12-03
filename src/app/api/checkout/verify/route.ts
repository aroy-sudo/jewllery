import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/db';
import { orders } from '@/db/schema';
import { finalizePaidOrder, verifyCheckoutSignature } from '@/lib/razorpay';

const verifySchema = z.object({
  orderId: z.string().uuid('Invalid order ID.'),
  razorpay_payment_id: z.string().trim().min(1, 'Payment ID is required.'),
  razorpay_signature: z.string().trim().min(1, 'Payment signature is required.'),
  razorpay_order_id: z.string().optional(),
});

export async function POST(req: Request) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const parsed = verifySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid verification payload.' },
      { status: 400 }
    );
  }

  const { orderId, razorpay_payment_id, razorpay_signature } = parsed.data;

  try {
    const db = getDb();
    const dbOrder = await db.query.orders.findFirst({
      where: eq(orders.id, orderId),
    });

    if (!dbOrder) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    const signatureValid = verifyCheckoutSignature({
      serverRazorpayOrderId: dbOrder.razorpayOrderId,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    if (!signatureValid) {
      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    const result = await finalizePaidOrder({
      razorpayOrderId: dbOrder.razorpayOrderId,
      razorpayPaymentId: razorpay_payment_id,
    });

    if ('notFound' in result && result.notFound) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    revalidatePath('/orders');
    revalidatePath(`/orders/${orderId}`);
    revalidatePath('/admin');
    revalidatePath('/admin/orders');
    revalidatePath('/shop');

    return NextResponse.json({ ok: true, orderId }, { status: 200 });
  } catch (err) {
    console.error('Razorpay payment verification failed:', err);
    return NextResponse.json(
      { error: 'Unable to verify payment right now.' },
      { status: 500 }
    );
  }
}
