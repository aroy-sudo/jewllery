import { Suspense, type ReactNode } from 'react';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { requireAdmin } from '@/lib/auth/admin';
import { getPendingOrdersCount } from '@/lib/queries/admin';

async function AdminGuard({ children }: { children: ReactNode }) {
  await requireAdmin();
  const pendingOrdersCount = await getPendingOrdersCount();

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row bg-[#FBF9F6]">
      <AdminSidebar pendingOrdersCount={pendingOrdersCount} />
      <div className="flex-1 min-w-0 bg-[#FBF9F6]/60 px-4 sm:px-8 py-6 sm:py-8 pb-safe">
        <div className="max-w-7xl mx-auto">{children}</div>
      </div>
    </div>
  );
}

function AdminShellFallback() {
  return (
    <div className="min-h-dvh flex flex-col lg:flex-row bg-[#FBF9F6]">
      <div className="lg:w-60 h-14 lg:h-dvh bg-[#FBF9F6] border-b lg:border-b-0 lg:border-r border-[#C6C8BC] shrink-0 animate-pulse" />
      <div className="flex-1 min-w-0 bg-[#FBF9F6]/60 px-4 sm:px-8 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto h-[520px] rounded-xl bg-white border border-[#C6C8BC] animate-pulse" />
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminShellFallback />}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
