import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { ProductsManager } from "@/components/admin/products-manager";

export const metadata: Metadata = { title: "Kelola Produk & Pesanan" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const user = await requireAdmin();
  const isSuperadmin = user.role === "superadmin";

  const [products, orders] = await Promise.all([
    prisma.product.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      include: { _count: { select: { orders: true } } },
    }),
    isSuperadmin
      ? prisma.productOrder.findMany({
          orderBy: { createdAt: "desc" },
          include: {
            product: { select: { name: true } },
            user: { select: { name: true, email: true } },
            transaction: { select: { orderCode: true, amount: true, status: true } },
          },
        })
      : Promise.resolve([]),
  ]);

  const serializedOrders = orders.map((o) => ({
    ...o,
    createdAt: o.createdAt.toISOString(),
  }));

  return (
    <ProductsManager
      products={products}
      orders={serializedOrders}
      isSuperadmin={isSuperadmin}
    />
  );
}
