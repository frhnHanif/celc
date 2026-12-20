import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();
  const pendingTrxCount =
    user.role === "superadmin"
      ? await prisma.transaction.count({ where: { status: "pending" } })
      : 0;

  return (
    <AdminShell
      user={{ name: user.name, email: user.email, role: user.role }}
      pendingTrxCount={pendingTrxCount}
    >
      {children}
    </AdminShell>
  );
}
