import { asc, desc, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getDb } from '@/db';
import { orderItems, orders } from '@/db/schema';
import {
  ORDER_STATUS_LIST,
  type OrderStatus,
} from '@/lib/admin-order-styles';
import { AdminAuthError, assertAdminApi } from '@/lib/auth/admin';

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export async function GET(req: Request) {
  try {
    await assertAdminApi();
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const rawStatus = searchParams.get('status')?.trim().toUpperCase() ?? '';

  let filteredStatus: OrderStatus | null = null;
  if (rawStatus && rawStatus !== 'ALL') {
    if (!(ORDER_STATUS_LIST as string[]).includes(rawStatus)) {
      return NextResponse.json(
        { error: 'Invalid status filter.' },
        { status: 400 }
      );
    }
    filteredStatus = rawStatus as OrderStatus;
  }

  const db = getDb();
  const rows = await db.query.orders.findMany({
    where: filteredStatus ? eq(orders.status, filteredStatus) : undefined,
    with: {
      items: {
        orderBy: [asc(orderItems.id)],
      },
    },
    orderBy: [desc(orders.createdAt)],
  });

  const headers = [
    'Order ID',
    'Date',
    'Status',
    'Customer Name',
    'Email',
    'Phone',
    'Address',
    'City',
    'State',
    'Postal Code',
    'Items Count',
    'Total (INR)',
    'Payment Ref',
  ];

  const lines = [headers.map(escapeCsvCell).join(',')];

  for (const order of rows) {
    const addr = order.shippingAddress;
    const addressLine = [addr.line1, addr.line2?.trim()]
      .filter(Boolean)
      .join(', ');
    const itemsCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
    const totalInr = (order.totalInPaise / 100).toFixed(2);
    const paymentRef = order.razorpayPaymentId || order.razorpayOrderId;

    lines.push(
      [
        order.id,
        order.createdAt.toISOString(),
        order.status,
        addr.fullName,
        order.customerEmail,
        order.customerPhone,
        addressLine,
        addr.city,
        addr.state,
        addr.pincode,
        itemsCount,
        totalInr,
        paymentRef,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  const dateStamp = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  return new NextResponse(lines.join('\r\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="aurelia-orders-${dateStamp}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
