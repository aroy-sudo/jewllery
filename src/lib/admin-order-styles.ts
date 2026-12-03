import type { Order } from '@/db/schema';

export type OrderStatus = Order['status'];

export const ORDER_STATUS_LIST: OrderStatus[] = [
  'PENDING',
  'PAID',
  'SHIPPED',
  'DELIVERED',
  'FAILED',
  'REFUNDED',
];

export const ORDER_STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  PENDING: 'bg-warning/15 text-warning border border-warning/30',
  PAID: 'bg-success/12 text-success border border-success/25',
  SHIPPED: 'bg-light-primary/14 text-light-primary border border-light-primary/30',
  DELIVERED: 'bg-success text-on-success border border-success',
  FAILED: 'bg-light-tertiary/14 text-light-tertiary border border-light-tertiary/30',
  REFUNDED: 'bg-light-tertiary/14 text-light-tertiary border border-light-tertiary/30',
};
