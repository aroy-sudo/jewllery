import { desc, eq } from 'drizzle-orm';
import { connection } from 'next/server';
import { getDb } from '@/db';
import { orderItems, orders } from '@/db/schema';

export type OrderItemRow = typeof orderItems.$inferSelect;
export type OrderWithItems = typeof orders.$inferSelect & {
  items: OrderItemRow[];
};
export type OrderStatus = OrderWithItems['status'];

export async function getUserOrders(userId: string): Promise<OrderWithItems[]> {
  await connection();
  const db = getDb();

  return db.query.orders.findMany({
    where: eq(orders.userId, userId),
    with: {
      items: true,
    },
    orderBy: [desc(orders.createdAt)],
  });
}
