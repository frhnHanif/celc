import type { Metadata } from "next";
import { requireSuperadmin } from "@/lib/auth-helpers";
import { getSiteSettings } from "@/lib/settings";
import { getStorageUsageSummary } from "@/lib/storage";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata: Metadata = { title: "Pengaturan Situs" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireSuperadmin();
  const [settings, storageSummary] = await Promise.all([
    getSiteSettings(),
    getStorageUsageSummary(),
  ]);
  return <SettingsForm initial={settings} storageSummary={storageSummary} />;
}
