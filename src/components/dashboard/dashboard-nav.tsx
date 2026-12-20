"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, GraduationCap, Receipt, PlayCircle, Package } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/dashboard/classes", label: "Kelas Saya", icon: GraduationCap },
  { href: "/dashboard/orders", label: "Pesanan Produk", icon: Package },
  { href: "/dashboard/transactions", label: "Riwayat Transaksi", icon: Receipt },
  { href: "/videos", label: "Katalog Video", icon: PlayCircle },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap gap-2 border-b border-celc-border pb-4 mb-8">
      {items.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              active
                ? "border-celc-primary bg-celc-primary text-white shadow-sm"
                : "border-celc-border bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
