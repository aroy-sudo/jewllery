import crypto from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import Razorpay from 'razorpay';
import { getDb } from '@/db';
import { orderItems, orders, productVariants, type Order } from '@/db/schema';
import { sendOrderReceiptEmail } from '@/lib/email';
import { formatINR } from '@/lib/format';

let cachedClient: Razorpay | null = null;

/**
 * Lazily returns a configured server-side Razorpay SDK instance.
 */
export function getRazorpayClient(): Razorpay {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (!keyId || !keySecret) {
    throw new Error(
      'Razorpay credentials (NEXT_PUBLIC_RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured.'
    );
  }

  if (!cachedClient) {
    cachedClient = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  return cachedClient;
}

function timingSafeHexEquals(expectedHex: string, actualSignature: string): boolean {
  const normalizedActual = actualSignature.trim().toLowerCase();
  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const actualBuf = Buffer.from(normalizedActual, 'utf8');

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Verifies Razorpay checkout HMAC-SHA256 signature using the server-stored razorpayOrderId.
 */
export function verifyCheckoutSignature({
  serverRazorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}: {
  serverRazorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (
    !keySecret ||
    !serverRazorpayOrderId ||
    !razorpayPaymentId ||
    !razorpaySignature
  ) {
    return false;
  }

  const expectedHex = crypto
    .createHmac('sha256', keySecret)
    .update(`${serverRazorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  return timingSafeHexEquals(expectedHex, razorpaySignature);
}

/**
 * Verifies raw Razorpay webhook body HMAC-SHA256 against RAZORPAY_WEBHOOK_SECRET.
 */
export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret || !signatureHeader) {
    return false;
  }

  const expectedHex = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  return timingSafeHexEquals(expectedHex, signatureHeader);
}

export type FinalizePaidOrderResult =
  | { alreadyProcessed: false; notFound?: false; order: Order }
  | { alreadyProcessed: true; notFound?: false; order: Order }
  | { alreadyProcessed?: false; notFound: true };

/**
 * Atomically transitions a PENDING order to PAID, decrements stock once, and dispatches confirmation email.
 * Safe for concurrent invocations from /api/checkout/verify and /api/webhooks/razorpay.
 */
export async function finalizePaidOrder({
  razorpayOrderId,
  razorpayPaymentId,
}: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
}): Promise<FinalizePaidOrderResult> {
  const db = getDb();

  const txResult = await db.transaction(async (tx) => {
    const [transitioned] = await tx
      .update(orders)
      .set({
        status: 'PAID',
        razorpayPaymentId,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(orders.razorpayOrderId, razorpayOrderId),
          eq(orders.status, 'PENDING')
        )
      )
      .returning();

    if (!transitioned) {
      const existing = await tx.query.orders.findFirst({
        where: eq(orders.razorpayOrderId, razorpayOrderId),
      });

      if (!existing) {
        return { kind: 'not_found' as const };
      }

      return { kind: 'already_processed' as const, order: existing };
    }

    const items = await tx.query.orderItems.findMany({
      where: eq(orderItems.orderId, transitioned.id),
    });

    for (const item of items) {
      if (item.variantId) {
        await tx
          .update(productVariants)
          .set({
            stockCount: sql`GREATEST(${productVariants.stockCount} - ${item.quantity}, 0)`,
          })
          .where(eq(productVariants.id, item.variantId));
      }
    }

    return { kind: 'transitioned' as const, order: transitioned, items };
  });

  if (txResult.kind === 'not_found') {
    return { notFound: true };
  }

  if (txResult.kind === 'already_processed') {
    return { alreadyProcessed: true, order: txResult.order };
  }

  // Non-blocking editorial receipt dispatch outside transaction
  try {
    const itemsSummary = txResult.items
      .map((item) => `${item.productTitleSnapshot} x ${item.quantity}`)
      .join(', ');

    await sendOrderReceiptEmail({
      orderId: txResult.order.id,
      email: txResult.order.customerEmail,
      customerName: txResult.order.shippingAddress.fullName,
      itemsSummary,
      totalAmount: formatINR(txResult.order.totalInPaise),
      items: txResult.items.map((item) => ({
        title: item.productTitleSnapshot,
        specs: item.variantSpecsSnapshot,
        quantity: item.quantity,
        unitPriceInPaise: item.unitPriceInPaise,
      })),
      shippingAddress: txResult.order.shippingAddress,
    });
  } catch (err) {
    console.error('Order receipt email failed after payment (non-blocking):', err);
  }

  return { alreadyProcessed: false, order: txResult.order };
}
