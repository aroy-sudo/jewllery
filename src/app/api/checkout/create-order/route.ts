import crypto from 'node:crypto';
import { auth } from '@clerk/nextjs/server';
import { inArray } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/db';
import { orderItems, orders, productVariants } from '@/db/schema';
import { getRazorpayClient } from '@/lib/razorpay';

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().uuid('Invalid variant ID.'),
        quantity: z.number().int().min(1, 'Quantity must be at least 1.'),
      })
    )
    .min(1, 'Your bag is empty.'),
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

  const parsed = createOrderSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message || 'Invalid checkout payload.' },
      { status: 400 }
    );
  }

  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
  if (!keyId) {
    return NextResponse.json(
      { error: 'Razorpay checkout is not configured on the server.' },
      { status: 500 }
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

    if (totalInPaise <= 0) {
      return NextResponse.json(
        { error: 'Order total must be greater than zero.' },
        { status: 400 }
      );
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

    const razorpay = getRazorpayClient();
    const rzpOrder = await razorpay.orders.create({
      amount: totalInPaise,
      currency: 'INR',
      receipt: `aur_${crypto.randomUUID().slice(0, 12)}`,
      notes: {
        customerEmail,
      },
    });

    const createdOrder = await db.transaction(async (tx) => {
      const [order] = await tx
        .insert(orders)
        .values({
          userId: userId ?? null,
          customerEmail,
          customerPhone,
          shippingAddress: normalizedAddress,
          razorpayOrderId: rzpOrder.id,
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

    return NextResponse.json(
      {
        orderId: createdOrder.id,
        razorpayOrderId: rzpOrder.id,
        amountInPaise: totalInPaise,
        currency: 'INR',
        keyId,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('Razorpay create-order failed:', err);
    return NextResponse.json(
      { error: 'Unable to initialize payment right now. Please try again.' },
      { status: 500 }
    );
  }
}
