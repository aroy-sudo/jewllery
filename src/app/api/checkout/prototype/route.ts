import crypto from 'node:crypto';
import { auth } from '@clerk/nextjs/server';
import { inArray } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';
import { getDb } from '@/db';
import { orderItems, orders, productVariants } from '@/db/schema';
import { formatINR } from '@/lib/format';

const prototypeCheckoutSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().uuid('Invalid variant ID.'),
        quantity: z.number().int().min(1, 'Quantity must be at least 1.'),
      })
    )
    .min(1, 'Your cart is empty.'),
  customerEmail: z.string().trim().email('Please provide a valid email address.'),
  customerPhone: z.string().trim().min(1, 'Phone number is required.'),
  shippingAddress: z.object({
    fullName: z.string().trim().min(1, 'Full name is required.'),
    line1: z.string().trim().min(1, 'Address line 1 is required.'),
    line2: z.string().trim().optional(),
    city: z.string().trim().min(1, 'City is required.'),
    state: z.string().trim().min(1, 'State is required.'),
    pincode: z.string().trim().min(1, 'Pincode is required.'),
    country: z.string().trim().min(1, 'Country is required.'),
  }),
});

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export async function POST(req: Request) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = prototypeCheckoutSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message || 'Invalid checkout payload.' },
      { status: 400 }
    );
  }

  const { items, customerEmail, customerPhone, shippingAddress } = parsed.data;

  let userId: string | null = null;
  try {
    const authState = await auth();
    userId = authState.userId ?? null;
  } catch {
    userId = null;
  }

  // Aggregate quantities if duplicate variantIds were submitted
  const quantityByVariantId = new Map<string, number>();
  for (const item of items) {
    quantityByVariantId.set(
      item.variantId,
      (quantityByVariantId.get(item.variantId) ?? 0) + item.quantity
    );
  }
  const uniqueVariantIds = Array.from(quantityByVariantId.keys());

  try {
    const db = getDb();

    const dbVariants = await db.query.productVariants.findMany({
      where: inArray(productVariants.id, uniqueVariantIds),
      with: {
        product: true,
      },
    });

    if (dbVariants.length !== uniqueVariantIds.length) {
      return NextResponse.json(
        { error: 'One or more selected items could not be found.' },
        { status: 400 }
      );
    }

    const variantMap = new Map(dbVariants.map((v) => [v.id, v]));

    let totalInPaise = 0;
    const itemSnapshots: Array<{
      variantId: string;
      productTitleSnapshot: string;
      variantSpecsSnapshot: string;
      unitPriceInPaise: number;
      quantity: number;
    }> = [];

    for (const variantId of uniqueVariantIds) {
      const variant = variantMap.get(variantId);
      const quantity = quantityByVariantId.get(variantId) ?? 0;

      if (!variant || !variant.product || !variant.product.isActive) {
        return NextResponse.json(
          { error: 'One or more selected items are no longer available.' },
          { status: 400 }
        );
      }

      totalInPaise += variant.priceInPaise * quantity;

      const specs = variant.size
        ? `${variant.finish} · Size ${variant.size}`
        : variant.finish;

      itemSnapshots.push({
        variantId: variant.id,
        productTitleSnapshot: variant.product.title,
        variantSpecsSnapshot: specs,
        unitPriceInPaise: variant.priceInPaise,
        quantity,
      });
    }

    const normalizedAddress = {
      fullName: shippingAddress.fullName,
      line1: shippingAddress.line1,
      ...(shippingAddress.line2 ? { line2: shippingAddress.line2 } : {}),
      city: shippingAddress.city,
      state: shippingAddress.state,
      pincode: shippingAddress.pincode,
      country: shippingAddress.country,
    };

    const createdOrder = await db.transaction(async (tx) => {
      const [order] = await tx
        .insert(orders)
        .values({
          userId,
          customerEmail,
          customerPhone,
          shippingAddress: normalizedAddress,
          razorpayOrderId: `proto_${crypto.randomUUID()}`,
          totalInPaise,
          status: 'PENDING',
        })
        .returning({ id: orders.id });

      await tx.insert(orderItems).values(
        itemSnapshots.map((snapshot) => ({
          orderId: order.id,
          variantId: snapshot.variantId,
          productTitleSnapshot: snapshot.productTitleSnapshot,
          variantSpecsSnapshot: snapshot.variantSpecsSnapshot,
          unitPriceInPaise: snapshot.unitPriceInPaise,
          quantity: snapshot.quantity,
        }))
      );

      return order;
    });

    // Send confirmation email via Resend without failing order creation on email error
    try {
      const resendApiKey = process.env.RESEND_API_KEY;
      if (resendApiKey) {
        const resend = new Resend(resendApiKey);
        const from = process.env.RESEND_FROM_EMAIL?.trim() || 'onboarding@resend.dev';
        const formattedTotal = formatINR(totalInPaise);

        const addressLines = [
          normalizedAddress.fullName,
          normalizedAddress.line1,
          normalizedAddress.line2,
          `${normalizedAddress.city}, ${normalizedAddress.state} ${normalizedAddress.pincode}`,
          normalizedAddress.country,
        ].filter((line): line is string => Boolean(line));

        const itemsHtml = itemSnapshots
          .map(
            (item) =>
              `<li><strong>${escapeHtml(item.productTitleSnapshot)}</strong> (${escapeHtml(
                item.variantSpecsSnapshot
              )}) &times; ${item.quantity} &mdash; ${escapeHtml(
                formatINR(item.unitPriceInPaise * item.quantity)
              )}</li>`
          )
          .join('');

        const itemsText = itemSnapshots
          .map(
            (item) =>
              `- ${item.productTitleSnapshot} (${item.variantSpecsSnapshot}) x ${
                item.quantity
              }: ${formatINR(item.unitPriceInPaise * item.quantity)}`
          )
          .join('\n');

        await resend.emails.send({
          from,
          to: [customerEmail],
          subject: `Aurelia Order Confirmation #${createdOrder.id.slice(0, 8).toUpperCase()}`,
          html: [
            '<div style="font-family:Georgia,serif;max-width:580px;margin:0 auto;color:#1B1C1A;background:#FBF9F6;padding:28px;border:1px solid #C6C8BC;border-radius:8px;">',
            `<h1 style="margin:0 0 8px;font-size:24px;color:#566244;">Thank you for your order, ${escapeHtml(
              normalizedAddress.fullName
            )}</h1>`,
            `<p style="margin:0 0 18px;font-family:sans-serif;font-size:14px;color:#45483F;">Order ID: <strong>${escapeHtml(
              createdOrder.id
            )}</strong></p>`,
            '<h2 style="font-size:16px;margin:0 0 8px;">Order Items</h2>',
            `<ul style="font-family:sans-serif;font-size:14px;padding-left:18px;margin:0 0 16px;">${itemsHtml}</ul>`,
            `<p style="font-family:sans-serif;font-size:15px;margin:0 0 18px;"><strong>Grand Total: ${escapeHtml(
              formattedTotal
            )}</strong></p>`,
            '<h2 style="font-size:16px;margin:0 0 8px;">Shipping Address</h2>',
            `<p style="font-family:sans-serif;font-size:14px;color:#45483F;margin:0;">${addressLines
              .map(escapeHtml)
              .join('<br/>')}</p>`,
            '</div>',
          ].join(''),
          text: [
            `Thank you for your order, ${normalizedAddress.fullName}!`,
            `Order ID: ${createdOrder.id}`,
            '',
            'Items:',
            itemsText,
            '',
            `Grand Total: ${formattedTotal}`,
            '',
            'Shipping Address:',
            addressLines.join('\n'),
          ].join('\n'),
        });
      }
    } catch (emailErr) {
      console.error('Order confirmation email failed (non-blocking):', emailErr);
    }

    return NextResponse.json({ orderId: createdOrder.id }, { status: 201 });
  } catch (err) {
    console.error('Prototype checkout failed:', err);
    return NextResponse.json(
      { error: 'Unable to place your order right now. Please try again.' },
      { status: 500 }
    );
  }
}
