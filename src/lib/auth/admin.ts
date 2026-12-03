import { auth, currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export class AdminAuthError extends Error {
  status: 401 | 403;

  constructor(status: 401 | 403, message: string) {
    super(message);
    this.name = 'AdminAuthError';
    this.status = status;
  }
}

/**
 * Server Component RBAC helper.
 * Redirects unauthenticated visitors to Clerk sign-in and non-admin users to '/'.
 */
export async function requireAdmin() {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) {
    return redirectToSignIn();
  }

  const user = await currentUser();
  const role = (user?.publicMetadata as { role?: string } | undefined)?.role;

  if (role !== 'admin') {
    redirect('/');
  }

  return user;
}

/**
 * API Route Handler and Server Action RBAC helper.
 * Throws AdminAuthError (401/403) when the caller is not an authenticated admin.
 */
export async function assertAdminApi() {
  const { userId } = await auth();
  if (!userId) {
    throw new AdminAuthError(401, 'Unauthorized');
  }

  const user = await currentUser();
  const role = (user?.publicMetadata as { role?: string } | undefined)?.role;

  if (role !== 'admin') {
    throw new AdminAuthError(403, 'Forbidden: Admin access required');
  }

  return user;
}
