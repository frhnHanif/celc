"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Video,
  CalendarDays,
  FileText,
  ReceiptText,
  Users,
  Settings,
  Menu,
  X,
  ArrowLeft,
  LogOut,
  ShieldCheck,
  BookOpen,
  ShoppingBag,
  MessageSquareQuote,
  Image as ImageIcon,
  UserCheck,
} from "lucide-react";
import type { Role } from "@prisma/client";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/actions/auth";

interface AdminShellProps {
  user: {
    name: string;
    email: string;
    role: Role;
  };
  pendingTrxCount: number;
  children: React.ReactNode;
}

export function AdminShell({ user, pendingTrxCount, children }: AdminShellProps) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const setOpen = (next: boolean) => setOpenPath(next ? pathname : null);
  const isSuperadmin = user.role === "superadmin";

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenPath(null);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const contentLinks = [
    { href: "/admin/overview", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/videos", label: "Video & Kategori", icon: Video },
    { href: "/admin/classes", label: "Kelas Offline UTS/UAS", icon: CalendarDays },
    { href: "/admin/curriculum", label: "Kurikulum & Silabus", icon: BookOpen },
    { href: "/admin/posts", label: "Artikel & Scopus", icon: FileText },
  ];

  const brandLinks = [
    { href: "/admin/products", label: "Produk & Pesanan", icon: ShoppingBag },
    { href: "/admin/team", label: "Tim & Pengajar", icon: UserCheck },
    { href: "/admin/testimonials", label: "Testimoni", icon: MessageSquareQuote },
    { href: "/admin/gallery", label: "Galeri Dokumentasi", icon: ImageIcon },
  ];

  const superadminLinks = [
    {
      href: "/admin/transactions",
      label: "Verifikasi Transaksi",
      icon: ReceiptText,
      badge: pendingTrxCount > 0 ? pendingTrxCount : undefined,
    },
    { href: "/admin/users", label: "Manajemen User", icon: Users },
    { href: "/admin/settings", label: "Pengaturan Situs", icon: Settings },
  ];

  const renderGroup = (
    title: string,
    links: typeof contentLinks,
    onNavigate?: () => void
  ) => (
    <nav className="space-y-1">
      <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-celc-muted">
        {title}
      </p>
      {links.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
              active
                ? "bg-celc-primary text-white shadow-sm"
                : "text-zinc-700 hover:bg-zinc-100"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const renderNav = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-5">
        <div className="px-2">
          <BrandLogo href="/" />
          <div className="mt-3 flex items-center gap-2">
            <Badge variant={isSuperadmin ? "dark" : "offline"}>
              <ShieldCheck className="h-3 w-3" />
              {isSuperadmin ? "Superadmin" : "Admin / Tutor"}
            </Badge>
          </div>
        </div>

        {renderGroup("Konten & Akademik", contentLinks, onNavigate)}
        {renderGroup("Katalog & Brand", brandLinks, onNavigate)}

        {isSuperadmin && (
          <nav className="space-y-1">
            <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-celc-muted">
              Kontrol Superadmin
            </p>
            {superadminLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
                    active
                      ? "bg-celc-dark text-white shadow-sm"
                      : "text-zinc-700 hover:bg-zinc-100"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-bold",
                        active
                          ? "bg-celc-accent text-celc-dark"
                          : "bg-celc-primary text-white"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        )}
      </div>

      <div className="mt-6 space-y-2 border-t border-celc-border pt-4">
        <div className="px-2 pb-1">
          <p className="text-sm font-bold text-celc-dark truncate">{user.name}</p>
          <p className="text-xs text-celc-muted truncate">{user.email}</p>
        </div>
        <Button variant="outline" size="sm" className="w-full justify-start" asChild>
          <Link href="/" onClick={onNavigate}>
            <ArrowLeft className="h-4 w-4" />
            Lihat Situs Publik
          </Link>
        </Button>
        <form action={logoutAction}>
          <Button
            variant="ghost"
            size="sm"
            type="submit"
            className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </form>
      </div>
    </div>
  );

  const mobileDrawer =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[70] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu Admin"
          >
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <div className="fixed inset-y-0 left-0 z-[80] flex w-[82vw] max-w-xs flex-col overflow-y-auto border-r border-celc-border bg-white p-5 pt-12 shadow-2xl">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup menu admin"
                className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-celc-dark cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              {renderNav(() => setOpen(false))}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="flex min-h-screen bg-celc-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-celc-border bg-white p-4 sticky top-0 h-screen overflow-y-auto">
        {renderNav()}
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-celc-border bg-white/90 px-4 backdrop-blur-md lg:hidden">
          <BrandLogo href="/admin/overview" compact />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka menu admin"
            aria-expanded={open}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-celc-border bg-white text-celc-dark hover:bg-zinc-50 transition-colors cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {mobileDrawer}
    </div>
  );
}
