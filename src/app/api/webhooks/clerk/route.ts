import { verifyWebhook } from '@clerk/nextjs/webhooks';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';
import { getDb } from '@/db';
import { users } from '@/db/schema';
import { sendWelcomeEmail } from '@/lib/email';

/**
 * Syncs Clerk user lifecycle events (`user.created`, `user.updated`, `user.deleted`) to Postgres.
 * Expects `CLERK_WEBHOOK_SIGNING_SECRET` and `DATABASE_URL` in the environment.
 */
export async function POST(req: NextRequest) {
  let evt;
  try {
    evt = await verifyWebhook(req);
  } catch (err) {
    console.error('Clerk webhook verification failed:', err);
    return new Response('Verification failed', { status: 400 });
  }

  try {
    const db = getDb();

    if (evt.type === 'user.created' || evt.type === 'user.updated') {
      const {
        id,
        email_addresses,
        primary_email_address_id,
        first_name,
        last_name,
        image_url,
      } = evt.data;

      const primaryEmail =
        email_addresses.find((e) => e.id === primary_email_address_id)?.email_address ??
        email_addresses[0]?.email_address ??
        null;

      const now = new Date();

      await db
        .insert(users)
        .values({
          clerkId: id,
          email: primaryEmail,
          firstName: first_name ?? null,
          lastName: last_name ?? null,
          imageUrl: image_url ?? null,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: users.clerkId,
          set: {
            email: primaryEmail,
            firstName: first_name ?? null,
            lastName: last_name ?? null,
            imageUrl: image_url ?? null,
            updatedAt: now,
          },
        });

      if (evt.type === 'user.created' && primaryEmail) {
        const { error } = await sendWelcomeEmail({
          userId: id,
          email: primaryEmail,
          firstName: first_name,
        });
        if (error) {
          console.error('Welcome email send failed (non-blocking):', error);
        }
      }
    } else if (evt.type === 'user.deleted') {
      const { id } = evt.data;
      if (id) {
        await db.delete(users).where(eq(users.clerkId, id));
      }
    }

    return new Response('OK', { status: 200 });
  } catch (err) {
    console.error('Failed to sync Clerk webhook event to Postgres:', err);
    return new Response('Database sync error', { status: 500 });
  }
}
