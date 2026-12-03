import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  notInArray,
  or,
  sql,
  sum,
  type SQL,
} from 'drizzle-orm';
import { connection } from 'next/server';
import { getDb } from '@/db';
import {
  orderItems,
  orders,
  products,
  productVariants,
  type Order,
  type OrderItem,
  type Product,
  type ProductVariant,
} from '@/db/schema';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type AdminOverviewStats = {
  totalProducts: number;
  activeProducts: number;
  totalOrders: number;
  totalRevenueInPaise: number;
};

export type AdminProductRow = Product & {
  variants: ProductVariant[];
  primaryPriceInPaise: number;
};

export type AdminProductWithVariants = Product & {
  variants: ProductVariant[];
};

export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  await connection();
  const db = getDb();

  const [
    [totalProductsRow],
    [activeProductsRow],
    [totalOrdersRow],
    [revenueRow],
  ] = await Promise.all([
    db.select({ value: count() }).from(products),
    db
      .select({ value: count() })
      .from(products)
      .where(eq(products.isActive, true)),
    db.select({ value: count() }).from(orders),
    db
      .select({ value: sum(orders.totalInPaise) })
      .from(orders)
      .where(notInArray(orders.status, ['FAILED', 'REFUNDED'])),
  ]);

  return {
    totalProducts: Number(totalProductsRow?.value ?? 0),
    activeProducts: Number(activeProductsRow?.value ?? 0),
    totalOrders: Number(totalOrdersRow?.value ?? 0),
    totalRevenueInPaise: Number(revenueRow?.value ?? 0),
  };
}

export async function getAdminProducts(): Promise<AdminProductRow[]> {
  await connection();
  const db = getDb();

  const rows = await db.query.products.findMany({
    with: {
      variants: {
        orderBy: [asc(productVariants.createdAt)],
      },
    },
    orderBy: [desc(products.createdAt)],
  });

  return rows.map((product) => ({
    ...product,
    primaryPriceInPaise: product.variants[0]?.priceInPaise ?? 0,
  }));
}

export async function getAdminProductById(
  id: string
): Promise<AdminProductWithVariants | null> {
  if (!UUID_REGEX.test(id)) {
    return null;
  }

  await connection();
  const db = getDb();

  const product = await db.query.products.findFirst({
    where: eq(products.id, id),
    with: {
      variants: {
        orderBy: [asc(productVariants.createdAt)],
      },
    },
  });

  return product ?? null;
}

export type AdminOrderWithItems = Order & {
  items: OrderItem[];
};

export async function getAdminOrders(
  searchQuery?: string
): Promise<AdminOrderWithItems[]> {
  await connection();
  const db = getDb();

  const normalizedQuery = searchQuery?.replace(/^#/, '').trim() ?? '';

  const whereClause = normalizedQuery
    ? or(
        ilike(sql`cast(${orders.id} as text)`, `${normalizedQuery}%`),
        ilike(orders.customerEmail, `%${normalizedQuery}%`),
        ilike(orders.customerPhone, `%${normalizedQuery}%`)
      )
    : undefined;

  return db.query.orders.findMany({
    where: whereClause,
    with: {
      items: {
        orderBy: [asc(orderItems.id)],
      },
    },
    orderBy: [desc(orders.createdAt)],
  });
}

export async function getAdminOrderById(
  id: string
): Promise<AdminOrderWithItems | null> {
  if (!UUID_REGEX.test(id)) {
    return null;
  }

  await connection();
  const db = getDb();

  const order = await db.query.orders.findFirst({
    where: eq(orders.id, id),
    with: {
      items: {
        orderBy: [asc(orderItems.id)],
      },
    },
  });

  return order ?? null;
}

export async function getPendingOrdersCount(): Promise<number> {
  await connection();
  const db = getDb();

  const [row] = await db
    .select({ value: count() })
    .from(orders)
    .where(eq(orders.status, 'PENDING'));

  return Number(row?.value ?? 0);
}

export type OverviewRange = '7d' | '30d' | 'all';

export type DailyRevenuePoint = {
  dateKey: string;
  shortLabel: string;
  fullDate: string;
  revenueInPaise: number;
  orderCount: number;
};

export type TopPieceStat = {
  title: string;
  quantity: number;
  revenueInPaise: number;
};

export type CategoryMixItem = {
  category: 'rings' | 'necklaces' | 'earrings' | 'bracelets';
  label: string;
  count: number;
};

export type AdminOperationsOverview = {
  range: OverviewRange;
  attention: {
    pendingOrdersCount: number;
    inactiveProductsCount: number;
  };
  kpis: {
    netRevenueInPaise: number;
    validOrderCount: number;
    totalOrdersCount: number;
    rangePendingCount: number;
    aovInPaise: number;
    activeProductsCount: number;
    totalProductsCount: number;
  };
  revenueTrend: DailyRevenuePoint[];
  recentOrders: Array<{
    id: string;
    customerName: string;
    customerEmail: string;
    totalInPaise: number;
    status: Order['status'];
    createdAt: Date;
  }>;
  topPieces: TopPieceStat[];
  categoryMix: CategoryMixItem[];
};

const DATE_KEY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'short',
});

const FULL_DATE_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const CATEGORY_ORDER: Array<{
  category: CategoryMixItem['category'];
  label: string;
}> = [
  { category: 'rings', label: 'Rings' },
  { category: 'necklaces', label: 'Necklaces' },
  { category: 'earrings', label: 'Earrings' },
  { category: 'bracelets', label: 'Bracelets' },
];

export async function getAdminOperationsOverview(
  range: OverviewRange
): Promise<AdminOperationsOverview> {
  await connection();
  const db = getDb();

  const now = Date.now();
  const rangeCutoff =
    range === '7d'
      ? new Date(now - 7 * 86_400_000)
      : range === '30d'
        ? new Date(now - 30 * 86_400_000)
        : null;

  const trendCutoff = new Date(now - 14 * 86_400_000);

  const rangeAllConditions: SQL[] = rangeCutoff
    ? [gte(orders.createdAt, rangeCutoff)]
    : [];
  const rangeValidConditions: SQL[] = [
    notInArray(orders.status, ['FAILED', 'REFUNDED']),
    ...(rangeCutoff ? [gte(orders.createdAt, rangeCutoff)] : []),
  ];
  const rangePendingConditions: SQL[] = [
    eq(orders.status, 'PENDING'),
    ...(rangeCutoff ? [gte(orders.createdAt, rangeCutoff)] : []),
  ];

  const [
    productCategoryRows,
    [globalPendingRow],
    [rangeTotalOrdersRow],
    [rangePendingRow],
    [rangeValidRevenueRow],
    trendOrderRows,
    recentOrderRows,
    topPiecesRows,
  ] = await Promise.all([
    db
      .select({
        category: products.category,
        isActive: products.isActive,
        value: count(),
      })
      .from(products)
      .groupBy(products.category, products.isActive),
    db
      .select({ value: count() })
      .from(orders)
      .where(eq(orders.status, 'PENDING')),
    db
      .select({ value: count() })
      .from(orders)
      .where(rangeAllConditions.length > 0 ? and(...rangeAllConditions) : undefined),
    db
      .select({ value: count() })
      .from(orders)
      .where(and(...rangePendingConditions)),
    db
      .select({
        revenue: sum(orders.totalInPaise),
        validCount: count(),
      })
      .from(orders)
      .where(and(...rangeValidConditions)),
    db
      .select({
        createdAt: orders.createdAt,
        totalInPaise: orders.totalInPaise,
      })
      .from(orders)
      .where(
        and(
          gte(orders.createdAt, trendCutoff),
          notInArray(orders.status, ['FAILED', 'REFUNDED'])
        )
      ),
    db
      .select({
        id: orders.id,
        shippingAddress: orders.shippingAddress,
        customerEmail: orders.customerEmail,
        totalInPaise: orders.totalInPaise,
        status: orders.status,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(5),
    db
      .select({
        title: orderItems.productTitleSnapshot,
        quantity: sql<number>`coalesce(sum(${orderItems.quantity}), 0)`,
        revenueInPaise: sql<number>`coalesce(sum(${orderItems.unitPriceInPaise} * ${orderItems.quantity}), 0)`,
      })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(and(...rangeValidConditions))
      .groupBy(orderItems.productTitleSnapshot)
      .orderBy(
        desc(sql`coalesce(sum(${orderItems.quantity}), 0)`),
        desc(
          sql`coalesce(sum(${orderItems.unitPriceInPaise} * ${orderItems.quantity}), 0)`
        )
      )
      .limit(5),
  ]);

  let totalProductsCount = 0;
  let activeProductsCount = 0;
  const countsByCategory: Record<CategoryMixItem['category'], number> = {
    rings: 0,
    necklaces: 0,
    earrings: 0,
    bracelets: 0,
  };

  for (const row of productCategoryRows) {
    const qty = Number(row.value ?? 0);
    totalProductsCount += qty;
    if (row.isActive) {
      activeProductsCount += qty;
    }
    const catKey = row.category.toLowerCase() as CategoryMixItem['category'];
    if (catKey in countsByCategory) {
      countsByCategory[catKey] += qty;
    }
  }

  const netRevenueInPaise = Number(rangeValidRevenueRow?.revenue ?? 0);
  const validOrderCount = Number(rangeValidRevenueRow?.validCount ?? 0);
  const aovInPaise =
    validOrderCount > 0 ? Math.round(netRevenueInPaise / validOrderCount) : 0;

  // Build continuous 14-day timeline ending today in IST
  const dayMap = new Map<string, DailyRevenuePoint>();
  const orderedKeys: string[] = [];
  for (let offset = 13; offset >= 0; offset -= 1) {
    const date = new Date(now - offset * 86_400_000);
    const dateKey = DATE_KEY_FORMATTER.format(date);
    if (!dayMap.has(dateKey)) {
      orderedKeys.push(dateKey);
      dayMap.set(dateKey, {
        dateKey,
        shortLabel: SHORT_DATE_FORMATTER.format(date),
        fullDate: FULL_DATE_FORMATTER.format(date),
        revenueInPaise: 0,
        orderCount: 0,
      });
    }
  }

  for (const order of trendOrderRows) {
    const dateKey = DATE_KEY_FORMATTER.format(order.createdAt);
    const bucket = dayMap.get(dateKey);
    if (bucket) {
      bucket.revenueInPaise += Number(order.totalInPaise ?? 0);
      bucket.orderCount += 1;
    }
  }

  return {
    range,
    attention: {
      pendingOrdersCount: Number(globalPendingRow?.value ?? 0),
      inactiveProductsCount: Math.max(0, totalProductsCount - activeProductsCount),
    },
    kpis: {
      netRevenueInPaise,
      validOrderCount,
      totalOrdersCount: Number(rangeTotalOrdersRow?.value ?? 0),
      rangePendingCount: Number(rangePendingRow?.value ?? 0),
      aovInPaise,
      activeProductsCount,
      totalProductsCount,
    },
    revenueTrend: orderedKeys.map((key) => dayMap.get(key)!),
    recentOrders: recentOrderRows.map((row) => ({
      id: row.id,
      customerName: row.shippingAddress.fullName,
      customerEmail: row.customerEmail,
      totalInPaise: row.totalInPaise,
      status: row.status,
      createdAt: row.createdAt,
    })),
    topPieces: topPiecesRows.map((row) => ({
      title: row.title,
      quantity: Number(row.quantity ?? 0),
      revenueInPaise: Number(row.revenueInPaise ?? 0),
    })),
    categoryMix: CATEGORY_ORDER.map((item) => ({
      category: item.category,
      label: item.label,
      count: countsByCategory[item.category],
    })),
  };
}
