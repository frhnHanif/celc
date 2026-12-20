import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { getSiteSettings } from "@/lib/settings";
import { ClassesManager } from "@/components/admin/classes-manager";

export const metadata: Metadata = { title: "Kelola Kelas Offline" };
export const dynamic = "force-dynamic";

export default async function AdminClassesPage() {
  await requireAdmin();

  const [classes, settings] = await Promise.all([
    prisma.offlineClass.findMany({
      orderBy: { scheduleDate: "asc" },
      include: {
        registrations: {
          orderBy: { createdAt: "asc" },
          include: {
            user: { select: { name: true, email: true, phone: true } },
            transaction: { select: { orderCode: true, amount: true, buyerPhone: true } },
          },
        },
      },
    }),
    getSiteSettings(),
  ]);

  const serialized = classes.map((cls) => ({
    ...cls,
    scheduleDate: cls.scheduleDate.toISOString(),
    registrations: cls.registrations.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  }));

  return <ClassesManager classes={serialized} adminEmail={settings.adminEmail} />;
}
