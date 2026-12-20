import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { TestimonialsManager } from "@/components/admin/testimonials-manager";

export const metadata: Metadata = { title: "Kelola Testimoni" };
export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  await requireAdmin();
  const items = await prisma.testimonial.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
  return <TestimonialsManager items={items} />;
}
