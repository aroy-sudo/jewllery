import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { and, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getDb } from '@/db';
import { orders, webhookEvents } from '@/db/schema';
import { finalizePaidOrder, verifyWebhookSignature } from '@/lib/razorpay';

type RazorpayWebhookPayload = {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
      };
    };
    refund?: {
      entity?: {
        id?: string;
        payment_id?: string;
      };
    };
  };
};

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature');

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: 'Invalid webhook signature' },
      { status: 400 }
    );
  }

  let payload: RazorpayWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json(
      { error: 'Invalid webhook JSON payload' },
      { status: 400 }
    );
  }

  const eventType = payload.event ?? 'unknown';
  const eventId =
    req.headers.get('x-razorpay-event-id')?.trim() ||
    crypto.createHash('sha256').update(rawBody).digest('hex');

  try {
    const db = getDb();

    const insertedEvent = await db
      .insert(webhookEvents)
      .values({
        eventId,
        eventType,
      })
      .onConflictDoNothing()
      .returning({ eventId: webhookEvents.eventId });

    if (insertedEvent.length === 0) {
      return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
    }

    if (eventType === 'payment.captured') {
      const payment = payload.payload?.payment?.entity;
      if (payment?.order_id && payment?.id) {
        await finalizePaidOrder({
          razorpayOrderId: payment.order_id,
          razorpayPaymentId: payment.id,
        });
      }
    } else if (eventType === 'payment.failed') {
      const payment = payload.payload?.payment?.entity;
      if (payment?.order_id) {
        await db
          .update(orders)
          .set({
            status: 'FAILED',
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(orders.razorpayOrderId, payment.order_id),
              eq(orders.status, 'PENDING')
            )
          );
      }
    } else if (eventType === 'refund.processed') {
      const refund = payload.payload?.refund?.entity;
      if (refund?.payment_id) {
        await db
          .update(orders)
          .set({
            status: 'REFUNDED',
            updatedAt: new Date(),
          })
          .where(eq(orders.razorpayPaymentId, refund.payment_id));
      }
    }

    revalidatePath('/admin');
    revalidatePath('/admin/orders');
    revalidatePath('/orders');
    revalidatePath('/shop');

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error('Razorpay webhook processing error:', err);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
