import { requireAuth } from "@/lib/auth-helpers";
import { PublicShell } from "@/components/layout/public-shell";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAuth();

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6">
        <DashboardNav />
        {children}
      </div>
    </PublicShell>
  );
}
