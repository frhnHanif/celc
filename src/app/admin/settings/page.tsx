import type { Metadata } from "next";
import { requireSuperadmin } from "@/lib/auth-helpers";
import { getSiteSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata: Metadata = { title: "Pengaturan Situs" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireSuperadmin();
  const settings = await getSiteSettings();
  return <SettingsForm initial={settings} />;
}
