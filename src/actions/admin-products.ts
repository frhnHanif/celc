"use server";

import { revalidatePath } from "next/cache";
import { ProductCategory, ProductOrderStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireSuperadmin } from "@/lib/auth-helpers";
import { slugify } from "@/lib/utils";
import { deleteUploadedImage } from "@/lib/storage";
import type { AdminResult } from "@/actions/admin-videos";

const productSchema = z.object({
  name: z.string().trim().min(3, "Nama produk minimal 3 karakter.").max(180),
  slug: z.string().trim().optional(),
  category: z.nativeEnum(ProductCategory),
  description: z.string().trim().min(5, "Deskripsi produk wajib diisi."),
  price: z.coerce.number().int().min(1000, "Harga minimal Rp 1.000."),
  imageUrl: z.string().trim().optional(),
  variants: z.string().trim().optional(),
  stock: z.coerce.number().int().min(0, "Stok minimal 0."),
  order: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean(),
});

export async function createProductAction(formData: FormData): Promise<AdminResult> {
  await requireAdmin();
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    category: formData.get("category") || "souvenir",
    description: formData.get("description"),
    price: formData.get("price"),
    imageUrl: formData.get("imageUrl") || undefined,
    variants: formData.get("variants") || undefined,
    stock: formData.get("stock") ?? 0,
    order: formData.get("order") || 0,
    isActive: formData.get("isActive") === "true",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data produk tidak valid." };
  }

  const slug = slugify(parsed.data.slug || parsed.data.name);
  const exists = await prisma.product.findUnique({ where: { slug } });
  if (exists) return { error: "Slug produk sudah digunakan." };

  await prisma.product.create({
    data: {
      name: parsed.data.name,
      slug,
      category: parsed.data.category,
      description: parsed.data.description,
      price: parsed.data.price,
      imageUrl: parsed.data.imageUrl || null,
      variants: parsed.data.variants || null,
      stock: parsed.data.stock,
      order: parsed.data.order,
      isActive: parsed.data.isActive,
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
  return { success: "Produk berhasil ditambahkan." };
}

export async function updateProductAction(id: string, formData: FormData): Promise<AdminResult> {
  await requireAdmin();
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    category: formData.get("category") || "souvenir",
    description: formData.get("description"),
    price: formData.get("price"),
    imageUrl: formData.get("imageUrl") || undefined,
    variants: formData.get("variants") || undefined,
    stock: formData.get("stock") ?? 0,
    order: formData.get("order") || 0,
    isActive: formData.get("isActive") === "true",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data produk tidak valid." };
  }

  const previous = await prisma.product.findUnique({
    where: { id },
    select: { imageUrl: true },
  });
  if (!previous) return { error: "Produk tidak ditemukan." };

  const slug = slugify(parsed.data.slug || parsed.data.name);
  const exists = await prisma.product.findFirst({ where: { slug, NOT: { id } } });
  if (exists) return { error: "Slug produk sudah digunakan produk lain." };

  const nextImageUrl = parsed.data.imageUrl || null;

  await prisma.product.update({
    where: { id },
    data: {
      name: parsed.data.name,
      slug,
      category: parsed.data.category,
      description: parsed.data.description,
      price: parsed.data.price,
      imageUrl: nextImageUrl,
      variants: parsed.data.variants || null,
      stock: parsed.data.stock,
      order: parsed.data.order,
      isActive: parsed.data.isActive,
    },
  });

  if (previous.imageUrl && previous.imageUrl !== nextImageUrl) {
    await deleteUploadedImage(previous.imageUrl);
  }

  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
  return { success: "Produk berhasil diperbarui." };
}

export async function deleteProductAction(id: string): Promise<AdminResult> {
  await requireAdmin();
  const previous = await prisma.product.findUnique({
    where: { id },
    select: { imageUrl: true },
  });
  await prisma.product.delete({ where: { id } });
  if (previous?.imageUrl) {
    await deleteUploadedImage(previous.imageUrl);
  }
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
  return { success: "Produk berhasil dihapus." };
}

export async function updateProductOrderStatusAction(
  orderId: string,
  status: ProductOrderStatus,
  trackingNumber?: string
): Promise<AdminResult> {
  await requireSuperadmin();

  const valid = Object.values(ProductOrderStatus);
  if (!valid.includes(status)) {
    return { error: "Status pesanan tidak valid." };
  }

  await prisma.productOrder.update({
    where: { id: orderId },
    data: {
      fulfillmentStatus: status,
      trackingNumber: trackingNumber?.trim() || null,
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/dashboard/orders");
  return { success: "Status pesanan produk berhasil diperbarui." };
}
