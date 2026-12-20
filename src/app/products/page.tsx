import type { Metadata } from "next";
import Link from "next/link";
import { Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-helpers";
import { PublicShell } from "@/components/layout/public-shell";
import { ProductCatalog } from "@/components/products/product-catalog";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Our Product — Buku & Merchandise CELC",
  description:
    "Jual buku hardfile Chemical Engineering, jaket, T-shirt, kaos berkerah, gelas/tumbler, dan souvenir resmi CELC.",
};

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [user, products] = await Promise.all([
    getCurrentUser(),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        description: true,
        price: true,
        imageUrl: true,
        variants: true,
        stock: true,
      },
    }),
  ]);

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-celc-primary mb-2">
              Our Product · Official Store
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-celc-dark">
              Buku Teknik Kimia & Merchandise CELC
            </h1>
            <p className="mt-2.5 max-w-2xl text-base text-celc-muted">
              Pesan buku hardfile, jaket, T-shirt, kaos berkerah, tumbler, hingga souvenir resmi
              CELC dengan alur checkout manual & monitoring pesanan langsung di Dashboard.
            </p>
          </div>
          {user && (
            <Button variant="outline" size="sm" asChild className="self-start sm:self-auto shrink-0">
              <Link href="/dashboard/orders">
                <Package className="h-4 w-4" />
                Pantau Pesanan Saya
              </Link>
            </Button>
          )}
        </div>

        <ProductCatalog
          products={products}
          user={user ? { name: user.name, phone: user.phone } : null}
        />
      </div>
    </PublicShell>
  );
}
