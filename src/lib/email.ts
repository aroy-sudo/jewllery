import { Resend } from 'resend';
import type { ShippingAddress } from '@/db/schema';
import { formatINR } from '@/lib/format';

const FALLBACK_FROM_ADDRESS = 'Aurelia <onboarding@resend.dev>';
const MAX_RETRY_ATTEMPTS = 3;

let cachedResend: Resend | null = null;

function getResendClient(): Resend {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('RESEND_API_KEY environment variable is not set.');
  }
  if (!cachedResend) {
    cachedResend = new Resend(apiKey);
  }
  return cachedResend;
}

function getFromAddress(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || FALLBACK_FROM_ADDRESS;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function isRetryableStatus(statusCode: number | null | undefined): boolean {
  if (!statusCode) {
    return true;
  }
  return statusCode === 429 || statusCode >= 500;
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

type SendPayload = Parameters<Resend['emails']['send']>[0];
type SendOptions = Parameters<Resend['emails']['send']>[1];

async function sendWithRetry(payload: SendPayload, options?: SendOptions) {
  const resend = getResendClient();

  for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
    const { data, error } = await resend.emails.send(payload, options);

    if (!error) {
      console.info('Resend email queued:', data.id);
      return { data, error: null };
    }

    const statusCode =
      'statusCode' in error ? (error.statusCode as number | null) : null;
    if (attempt < MAX_RETRY_ATTEMPTS && isRetryableStatus(statusCode)) {
      const backoffMs = 500 * 2 ** (attempt - 1);
      await sleep(backoffMs);
      continue;
    }

    console.error('Resend email failed:', error);
    return { data: null, error };
  }

  return {
    data: null,
    error: { message: 'Max retry attempts exceeded', name: 'retry_exhausted' },
  };
}

export interface WelcomeEmailInput {
  userId: string;
  email: string;
  firstName?: string | null;
}

export async function sendWelcomeEmail({
  userId,
  email,
  firstName,
}: WelcomeEmailInput) {
  const name = firstName?.trim() || 'Patron';
  const from = getFromAddress();
  const templateId = process.env.RESEND_WELCOME_TEMPLATE_ID?.trim();
  const idempotencyKey = `welcome-user/${userId}`;

  if (templateId) {
    return sendWithRetry(
      {
        from,
        to: [email],
        template: {
          id: templateId,
          variables: {
            FIRST_NAME: name,
          },
        },
        tags: [
          { name: 'category', value: 'welcome' },
          { name: 'user_id', value: userId },
        ],
      },
      { idempotencyKey }
    );
  }

  const safeName = escapeHtml(name);

  return sendWithRetry(
    {
      from,
      to: [email],
      subject: `Welcome to Aurelia, ${name}`,
      html: [
        '<div style="font-family:Georgia,serif;max-width:580px;margin:0 auto;color:#1B1C1A;background:#FBF9F6;padding:30px;border:1px solid #C6C8BC;border-radius:12px;">',
        '<p style="margin:0 0 6px;font-family:sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#7F552D;">Aurelia Atelier</p>',
        `<h1 style="margin:0 0 12px;font-size:24px;color:#566244;font-weight:600;">Welcome to Aurelia, ${safeName}</h1>`,
        '<p style="margin:0 0 14px;font-family:sans-serif;font-size:14px;line-height:1.6;color:#45483F;">Thank you for joining Aurelia. Explore handcrafted heirloom pieces in 18k gold plated, sterling silver, and rose gold vermeil.</p>',
        '<p style="margin:0;font-family:sans-serif;font-size:12px;color:#76786E;">With care,<br/>Aurelia Atelier</p>',
        '</div>',
      ].join(''),
      text: `Welcome to Aurelia, ${name}. Thank you for joining Aurelia. Explore handcrafted heirloom pieces in 18k gold plated, sterling silver, and rose gold vermeil.`,
      tags: [
        { name: 'category', value: 'welcome' },
        { name: 'user_id', value: userId },
      ],
    },
    { idempotencyKey }
  );
}

export interface OrderReceiptEmailItem {
  title: string;
  specs?: string;
  quantity: number;
  unitPriceInPaise: number;
}

export interface OrderReceiptEmailInput {
  orderId: string;
  email: string;
  customerName?: string | null;
  itemsSummary: string;
  totalAmount: string;
  items?: OrderReceiptEmailItem[];
  shippingAddress?: ShippingAddress;
}

export async function sendOrderReceiptEmail({
  orderId,
  email,
  customerName,
  itemsSummary,
  totalAmount,
  items,
  shippingAddress,
}: OrderReceiptEmailInput): Promise<{ sent: boolean; error?: string }> {
  try {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (!apiKey) {
      return { sent: false, error: 'RESEND_API_KEY is not configured.' };
    }

    const name = customerName?.trim() || 'Valued Patron';
    const shortId = orderId.slice(0, 8).toUpperCase();
    const from = getFromAddress();
    const templateId = process.env.RESEND_ORDER_RECEIPT_TEMPLATE_ID?.trim();
    const idempotencyKey = `order-receipt/${orderId}`;

    if (templateId) {
      const { error } = await sendWithRetry(
        {
          from,
          to: [email],
          template: {
            id: templateId,
            variables: {
              CUSTOMER_NAME: name,
              ORDER_ID: orderId,
              ITEMS_SUMMARY: itemsSummary,
              TOTAL_AMOUNT: totalAmount,
            },
          },
          tags: [
            { name: 'category', value: 'order_receipt' },
            { name: 'order_id', value: orderId },
          ],
        },
        { idempotencyKey }
      );
      if (error) {
        return { sent: false, error: error.message };
      }
      return { sent: true };
    }

    const safeName = escapeHtml(name);
    const safeOrderId = escapeHtml(orderId);
    const safeTotal = escapeHtml(totalAmount);

    const itemsHtml =
      items && items.length > 0
        ? `<ul style="font-family:sans-serif;font-size:14px;color:#45483F;padding-left:18px;margin:0 0 16px;">${items
            .map(
              (item) =>
                `<li style="margin:0 0 6px;"><strong>${escapeHtml(
                  item.title
                )}</strong>${
                  item.specs ? ` (${escapeHtml(item.specs)})` : ''
                } &times; ${item.quantity} &mdash; ${escapeHtml(
                  formatINR(item.unitPriceInPaise * item.quantity)
                )}</li>`
            )
            .join('')}</ul>`
        : `<p style="font-family:sans-serif;font-size:14px;color:#45483F;margin:0 0 16px;">${escapeHtml(
            itemsSummary
          )}</p>`;

    const addressLines = shippingAddress
      ? [
          shippingAddress.fullName,
          shippingAddress.line1,
          shippingAddress.line2,
          `${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.pincode}`,
          shippingAddress.country,
        ].filter((line): line is string => Boolean(line))
      : [];

    const shippingHtml =
      addressLines.length > 0
        ? `<h2 style="font-size:15px;margin:0 0 6px;color:#1B1C1A;">Shipping Address</h2><p style="font-family:sans-serif;font-size:14px;color:#45483F;line-height:1.5;margin:0 0 18px;">${addressLines
            .map(escapeHtml)
            .join('<br/>')}</p>`
        : '';

    const { error } = await sendWithRetry(
      {
        from,
        to: [email],
        subject: `Aurelia Order Confirmation #${shortId}`,
        html: [
          '<div style="font-family:Georgia,serif;max-width:580px;margin:0 auto;color:#1B1C1A;background:#FBF9F6;padding:30px;border:1px solid #C6C8BC;border-radius:12px;">',
          '<p style="margin:0 0 6px;font-family:sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#7F552D;">Order Confirmed</p>',
          `<h1 style="margin:0 0 10px;font-size:24px;color:#566244;font-weight:600;">Thank you for your order, ${safeName}</h1>`,
          `<p style="margin:0 0 16px;font-family:sans-serif;font-size:13px;color:#45483F;">Order Reference: <strong>#${escapeHtml(
            shortId
          )}</strong> <span style="color:#76786E;">(${safeOrderId})</span></p>`,
          '<h2 style="font-size:15px;margin:0 0 8px;color:#1B1C1A;">Order Items</h2>',
          itemsHtml,
          `<p style="font-family:sans-serif;font-size:15px;margin:0 0 18px;padding-top:12px;border-top:1px solid #C6C8BC;color:#1B1C1A;"><strong>Grand Total: ${safeTotal}</strong></p>`,
          shippingHtml,
          '<p style="font-family:sans-serif;font-size:13px;color:#45483F;margin:0 0 14px;">We will notify you by email as soon as your pieces leave our atelier.</p>',
          '<p style="font-family:sans-serif;font-size:12px;color:#76786E;margin:0;">With care,<br/>Aurelia Atelier</p>',
          '</div>',
        ].join(''),
        text: [
          `Thank you for your order, ${name}!`,
          `Order Reference: #${shortId} (${orderId})`,
          '',
          `Items: ${itemsSummary}`,
          `Grand Total: ${totalAmount}`,
          ...(addressLines.length > 0
            ? ['', 'Shipping Address:', ...addressLines]
            : []),
          '',
          'We will notify you when your order ships.',
          'Aurelia Atelier',
        ].join('\n'),
        tags: [
          { name: 'category', value: 'order_receipt' },
          { name: 'order_id', value: orderId },
        ],
      },
      { idempotencyKey }
    );

    if (error) {
      return { sent: false, error: error.message };
    }
    return { sent: true };
  } catch (err) {
    console.error('sendOrderReceiptEmail unexpected error:', err);
    return {
      sent: false,
      error: err instanceof Error ? err.message : 'Unable to send receipt email.',
    };
  }
}

export type OrderNotificationStatus =
  | 'PENDING'
  | 'PAID'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'FAILED'
  | 'REFUNDED';

export interface OrderStatusEmailParams {
  to: string;
  orderId: string;
  customerName?: string;
  newStatus: OrderNotificationStatus;
  totalInPaise: number;
  trackingNote?: string;
  items: Array<{ title: string; quantity: number; unitPriceInPaise: number }>;
}

const STATUS_EMAIL_COPY: Record<
  OrderNotificationStatus,
  {
    eyebrow: string;
    heading: string;
    message: string;
  }
> = {
  PENDING: {
    eyebrow: 'Order Received',
    heading: 'Your Order Is Being Prepared',
    message:
      'Your Aurelia order is currently queued with our atelier team. We will send another update once payment and dispatch details are finalized.',
  },
  PAID: {
    eyebrow: 'Payment Confirmed',
    heading: 'Payment Received With Thanks',
    message:
      'We have confirmed your payment. Our bench jewellers are preparing your pieces and packaging them in signature Aurelia keepsake boxes.',
  },
  SHIPPED: {
    eyebrow: 'Dispatched With Care',
    heading: 'Your Aurelia Jewellery Is On Its Way',
    message:
      'Your order has left our atelier via insured courier and is travelling to your shipping address.',
  },
  DELIVERED: {
    eyebrow: 'Delivered',
    heading: 'Your Aurelia Order Has Arrived',
    message:
      'Your order has been marked as delivered. Wipe pieces gently with a dry microfiber cloth after wear and store each item individually in its pouch.',
  },
  FAILED: {
    eyebrow: 'Order Update',
    heading: 'Action Needed On Your Order',
    message:
      'Payment verification did not complete for this order. If this was unexpected or if any funds were debited, please reply to this email with your order reference.',
  },
  REFUNDED: {
    eyebrow: 'Refund Processed',
    heading: 'Your Refund Has Been Issued',
    message:
      'We have processed a refund for this order back to your original payment method. Please allow 5–7 business days for your bank to reflect the credit.',
  },
};

function buildOrderStatusSubject(
  newStatus: OrderNotificationStatus,
  shortId: string
): string {
  switch (newStatus) {
    case 'SHIPPED':
      return `Your Aurelia order #${shortId} has shipped`;
    case 'DELIVERED':
      return `Your Aurelia order #${shortId} has been delivered`;
    case 'PAID':
      return `Payment confirmed for Aurelia order #${shortId}`;
    case 'REFUNDED':
      return `Refund processed for Aurelia order #${shortId}`;
    case 'FAILED':
      return `Payment update for Aurelia order #${shortId}`;
    case 'PENDING':
    default:
      return `Order update for Aurelia order #${shortId}`;
  }
}

export async function sendOrderStatusEmail({
  to,
  orderId,
  customerName,
  newStatus,
  totalInPaise,
  trackingNote,
  items,
}: OrderStatusEmailParams): Promise<{ sent: boolean; error?: string }> {
  try {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (!apiKey) {
      return { sent: false, error: 'RESEND_API_KEY is not configured.' };
    }

    const from = getFromAddress();
    const shortId = orderId.slice(0, 8).toUpperCase();
    const greetingName = customerName?.trim() || 'Valued Patron';
    const copy = STATUS_EMAIL_COPY[newStatus];
    const subject = buildOrderStatusSubject(newStatus, shortId);
    const formattedTotal = formatINR(totalInPaise);
    const trimmedNote = trackingNote?.trim() || '';

    const itemsHtml = items
      .map(
        (item) =>
          `<li style="margin:0 0 6px;"><strong>${escapeHtml(
            item.title
          )}</strong> &times; ${item.quantity} &mdash; ${escapeHtml(
            formatINR(item.unitPriceInPaise * item.quantity)
          )}</li>`
      )
      .join('');

    const itemsText = items
      .map(
        (item) =>
          `- ${item.title} x ${item.quantity}: ${formatINR(
            item.unitPriceInPaise * item.quantity
          )}`
      )
      .join('\n');

    const trackingHtml = trimmedNote
      ? `<div style="margin:18px 0;padding:14px 16px;background:#EFEEEB;border:1px solid #C6C8BC;border-radius:8px;font-family:sans-serif;font-size:14px;color:#1B1C1A;"><strong style="color:#7F552D;text-transform:uppercase;font-size:11px;letter-spacing:0.08em;display:block;margin-bottom:4px;">Dispatch / Tracking Note</strong>${escapeHtml(
          trimmedNote
        )}</div>`
      : '';

    const html = [
      '<div style="font-family:Georgia,serif;max-width:580px;margin:0 auto;color:#1B1C1A;background:#FBF9F6;padding:30px;border:1px solid #C6C8BC;border-radius:12px;">',
      `<p style="margin:0 0 6px;font-family:sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#7F552D;">${escapeHtml(
        copy.eyebrow
      )}</p>`,
      `<h1 style="margin:0 0 12px;font-size:24px;color:#566244;font-weight:600;">${escapeHtml(
        copy.heading
      )}</h1>`,
      `<p style="margin:0 0 14px;font-family:sans-serif;font-size:14px;line-height:1.6;color:#45483F;">Dear ${escapeHtml(
        greetingName
      )},</p>`,
      `<p style="margin:0 0 18px;font-family:sans-serif;font-size:14px;line-height:1.6;color:#45483F;">${escapeHtml(
        copy.message
      )}</p>`,
      `<div style="margin:0 0 18px;padding:10px 14px;background:#FFFFFF;border:1px solid #C6C8BC;border-radius:8px;font-family:monospace;font-size:13px;color:#1B1C1A;">Order Reference: <strong>#${escapeHtml(
        shortId
      )}</strong> &middot; Status: <strong>${escapeHtml(newStatus)}</strong></div>`,
      trackingHtml,
      '<h2 style="font-size:16px;margin:0 0 10px;color:#1B1C1A;">Order Summary</h2>',
      `<ul style="font-family:sans-serif;font-size:14px;color:#45483F;padding-left:18px;margin:0 0 14px;">${itemsHtml}</ul>`,
      `<p style="font-family:sans-serif;font-size:15px;margin:0 0 20px;color:#1B1C1A;border-top:1px solid #C6C8BC;padding-top:12px;"><strong>Order Total: ${escapeHtml(
        formattedTotal
      )}</strong></p>`,
      '<p style="font-family:sans-serif;font-size:12px;color:#76786E;margin:0;">With care,<br/>Aurelia Atelier</p>',
      '</div>',
    ].join('');

    const textLines = [
      `${copy.heading}`,
      '',
      `Dear ${greetingName},`,
      copy.message,
      '',
      `Order Reference: #${shortId}`,
      `Status: ${newStatus}`,
      ...(trimmedNote ? [`Dispatch / Tracking Note: ${trimmedNote}`] : []),
      '',
      'Items:',
      itemsText,
      '',
      `Order Total: ${formattedTotal}`,
      '',
      'With care,',
      'Aurelia Atelier',
    ];

    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: [to],
      subject,
      html,
      text: textLines.join('\n'),
    });

    if (error) {
      console.error('Resend order status email failed:', error);
      return {
        sent: false,
        error: error.message || 'Resend rejected the email request.',
      };
    }

    return { sent: true };
  } catch (err) {
    console.error('Order status email unexpected error:', err);
    return {
      sent: false,
      error:
        err instanceof Error
          ? err.message
          : 'Unexpected error sending email.',
    };
  }
}
