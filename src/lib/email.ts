import { Resend } from 'resend';

const TEST_FROM_ADDRESS = 'Jewelry Store <onboarding@resend.dev>';
const MAX_RETRY_ATTEMPTS = 3;

let cachedResend: Resend | null = null;

function getResendClient(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('RESEND_API_KEY environment variable is not set.');
  }
  if (!cachedResend) {
    cachedResend = new Resend(apiKey);
  }
  return cachedResend;
}

function getFromAddress(): string {
  const configuredFrom = process.env.RESEND_FROM_EMAIL?.trim();
  if (configuredFrom) {
    return configuredFrom;
  }
  if (process.env.NODE_ENV !== 'production') {
    return TEST_FROM_ADDRESS;
  }
  throw new Error('RESEND_FROM_EMAIL must be configured with a verified domain in production.');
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

    const statusCode = 'statusCode' in error ? (error.statusCode as number | null) : null;
    if (attempt < MAX_RETRY_ATTEMPTS && isRetryableStatus(statusCode)) {
      const backoffMs = 500 * 2 ** (attempt - 1);
      await sleep(backoffMs);
      continue;
    }

    console.error('Resend email failed:', error);
    return { data: null, error };
  }

  return { data: null, error: { message: 'Max retry attempts exceeded', name: 'retry_exhausted' } };
}

export interface WelcomeEmailInput {
  userId: string;
  email: string;
  firstName?: string | null;
}

export async function sendWelcomeEmail({ userId, email, firstName }: WelcomeEmailInput) {
  const name = firstName?.trim() || 'there';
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
      subject: `Welcome to Jewelry Store, ${name}!`,
      html: [
        '<div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#18181b;">',
        `<h1>Welcome, ${safeName}!</h1>`,
        '<p>Thank you for joining Jewelry Store. Your account is ready.</p>',
        '<p>If you have any questions, simply reply to this email.</p>',
        '</div>',
      ].join(''),
      text: `Welcome, ${name}! Thank you for joining Jewelry Store. Your account is ready. If you have any questions, simply reply to this email.`,
      tags: [
        { name: 'category', value: 'welcome' },
        { name: 'user_id', value: userId },
      ],
    },
    { idempotencyKey }
  );
}

export interface OrderReceiptEmailInput {
  orderId: string;
  email: string;
  customerName?: string | null;
  itemsSummary: string;
  totalAmount: string;
}

export async function sendOrderReceiptEmail({
  orderId,
  email,
  customerName,
  itemsSummary,
  totalAmount,
}: OrderReceiptEmailInput) {
  const name = customerName?.trim() || 'Customer';
  const from = getFromAddress();
  const templateId = process.env.RESEND_ORDER_RECEIPT_TEMPLATE_ID?.trim();
  const idempotencyKey = `order-receipt/${orderId}`;

  if (templateId) {
    return sendWithRetry(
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
  }

  const safeName = escapeHtml(name);
  const safeOrderId = escapeHtml(orderId);
  const safeItems = escapeHtml(itemsSummary);
  const safeTotal = escapeHtml(totalAmount);

  return sendWithRetry(
    {
      from,
      to: [email],
      subject: `Order Confirmation #${orderId}`,
      html: [
        '<div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#18181b;">',
        `<h1>Thank you for your order, ${safeName}!</h1>`,
        `<p>Order ID: <strong>#${safeOrderId}</strong></p>`,
        `<p>Items: ${safeItems}</p>`,
        `<p>Total: <strong>${safeTotal}</strong></p>`,
        '<p>We will notify you when your order ships.</p>',
        '</div>',
      ].join(''),
      text: `Thank you for your order, ${name}! Order ID: #${orderId}. Items: ${itemsSummary}. Total: ${totalAmount}. We will notify you when your order ships.`,
      tags: [
        { name: 'category', value: 'order_receipt' },
        { name: 'order_id', value: orderId },
      ],
    },
    { idempotencyKey }
  );
}
