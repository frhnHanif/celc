"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  LayoutDashboard,
  GraduationCap,
  Receipt,
  ShieldCheck,
  LogOut,
  ChevronDown,
  Package,
  PlayCircle,
  CalendarDays,
  Users,
  BookOpen,
  Info,
  Award,
  MessageSquareQuote,
} from "lucide-react";
import type { Role } from "@prisma/client";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn, getInitials } from "@/lib/utils";
import { logoutAction } from "@/actions/auth";

export interface NavbarUser {
  name: string;
  email: string;
  role: Role;
  avatarUrl: string | null;
}

const learnLinks = [
  { href: "/videos", label: "Materi Video", desc: "Free & Paid Unlisted", icon: PlayCircle },
  {
    href: "/classes",
    label: "Kelas Offline UTS/UAS",
    desc: "Kursi tatap muka berbasis kuota",
    icon: CalendarDays,
  },
  {
    href: "/private-class",
    label: "Private & Group Class",
    desc: "Mentoring 1-on-1 & kelompok kecil",
    icon: Users,
  },
  {
    href: "/curriculum",
    label: "Kurikulum & Silabus",
    desc: "Peta Semester 1–8 ala SIX ITB",
    icon: BookOpen,
  },
];

const aboutLinks = [
  {
    href: "/about",
    label: "About Us & Dokumentasi",
    desc: "Visi, makna logo & galeri mengajar",
    icon: Info,
  },
  {
    href: "/founder",
    label: "Profil Founder",
    desc: "Milestone, riset & publikasi Scopus",
    icon: Award,
  },
  {
    href: "/team",
    label: "Tim & Pengajar",
    desc: "Instructors & Team Creator CELC",
    icon: Users,
  },
  {
    href: "/testimonials",
    label: "Testimoni",
    desc: "Cerita & hasil belajar mahasiswa",
    icon: MessageSquareQuote,
  },
];

function roleBadgeProps(role: Role) {
  switch (role) {
    case "paid":
      return { label: "Paid", variant: "paid" as const };
    case "admin":
      return { label: "Tutor", variant: "offline" as const };
    case "superadmin":
      return { label: "Owner", variant: "dark" as const };
    default:
      return { label: "Free", variant: "free" as const };
  }
}

export function Navbar({ user }: { user: NavbarUser | null }) {
  const pathname = usePathname();
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<{
    key: "learn" | "about" | "profile";
    path: string;
  } | null>(null);

  const navRef = useRef<HTMLDivElement>(null);

  const mobileOpen = mobileOpenPath === pathname;
  const learnOpen = openMenu?.key === "learn" && openMenu.path === pathname;
  const aboutOpen = openMenu?.key === "about" && openMenu.path === pathname;
  const profileOpen = openMenu?.key === "profile" && openMenu.path === pathname;

  const setMobileOpen = (open: boolean) => setMobileOpenPath(open ? pathname : null);
  const toggleMenu = (key: "learn" | "about" | "profile") =>
    setOpenMenu((prev) =>
      prev?.key === key && prev.path === pathname ? null : { key, path: pathname }
    );
  const closeMenus = () => setOpenMenu(null);

  const badge = user ? roleBadgeProps(user.role) : null;
  const isAdmin = user?.role === "admin" || user?.role === "superadmin";

  const isLearnActive = learnLinks.some(
    (l) => pathname === l.href || pathname.startsWith(`${l.href}/`)
  );
  const isAboutActive = aboutLinks.some(
    (l) => pathname === l.href || pathname.startsWith(`${l.href}/`)
  );

  // Close desktop dropdowns on outside click or Escape
  useEffect(() => {
    if (!openMenu) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

  // Lock body scroll and listen to Escape while mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpenPath(null);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const mobileDrawer =
    mobileOpen && typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[70] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu Navigasi"
          >
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <div className="fixed inset-y-0 right-0 z-[80] flex w-[84vw] max-w-xs flex-col justify-between overflow-y-auto border-l border-celc-border bg-white p-5 pt-14 shadow-2xl">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu"
                className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-celc-dark transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex flex-col gap-4">
                <div className="px-2">
                  <BrandLogo href="/" />
                </div>

                {/* Belajar */}
                <div className="space-y-1">
                  <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-celc-muted">
                    Belajar
                  </p>
                  {learnLinks.map((link) => {
                    const Icon = link.icon;
                    const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                          active
                            ? "bg-celc-primary-light text-celc-primary"
                            : "text-zinc-700 hover:bg-zinc-100"
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {link.label}
                      </Link>
                    );
                  })}
                </div>

                {/* Direct links */}
                <div className="space-y-1 border-t border-celc-border pt-3">
                  <Link
                    href="/blog"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "block rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                      pathname.startsWith("/blog")
                        ? "bg-celc-primary-light text-celc-primary"
                        : "text-zinc-700 hover:bg-zinc-100"
                    )}
                  >
                    Artikel & Riset Scopus
                  </Link>
                  <Link
                    href="/products"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "block rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                      pathname.startsWith("/products")
                        ? "bg-celc-primary-light text-celc-primary"
                        : "text-zinc-700 hover:bg-zinc-100"
                    )}
                  >
                    Our Product (Merch & Buku)
                  </Link>
                </div>

                {/* Tentang Kami */}
                <div className="space-y-1 border-t border-celc-border pt-3">
                  <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-celc-muted">
                    Tentang Kami
                  </p>
                  {aboutLinks.map((link) => {
                    const Icon = link.icon;
                    const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                          active
                            ? "bg-celc-primary-light text-celc-primary"
                            : "text-zinc-700 hover:bg-zinc-100"
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {link.label}
                      </Link>
                    );
                  })}
                </div>

                {/* Account */}
                {user && (
                  <div className="space-y-1 border-t border-celc-border pt-3">
                    <div className="px-3 pb-2 flex items-center gap-3">
                      <Avatar className="h-9 w-9 shrink-0">
                        {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
                        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-bold text-celc-dark truncate">{user.name}</p>
                          {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
                        </div>
                        <p className="text-xs text-celc-muted truncate">{user.email}</p>
                      </div>
                    </div>

                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
                    >
                      <LayoutDashboard className="h-4 w-4 text-zinc-500" />
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/classes"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
                    >
                      <GraduationCap className="h-4 w-4 text-zinc-500" />
                      Kelas Saya
                    </Link>
                    <Link
                      href="/dashboard/orders"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
                    >
                      <Package className="h-4 w-4 text-zinc-500" />
                      Pesanan Produk
                    </Link>
                    <Link
                      href="/dashboard/transactions"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
                    >
                      <Receipt className="h-4 w-4 text-zinc-500" />
                      Riwayat Transaksi
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin/overview"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-celc-primary hover:bg-celc-primary-light"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        {user.role === "superadmin" ? "Panel Owner" : "Panel Tutor"}
                      </Link>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-6 border-t border-celc-border pt-4">
                {!user ? (
                  <div className="flex flex-col gap-2">
                    <Button variant="outline" className="w-full" asChild>
                      <Link href="/login" onClick={() => setMobileOpen(false)}>
                        Masuk
                      </Link>
                    </Button>
                    <Button className="w-full" asChild>
                      <Link href="/register" onClick={() => setMobileOpen(false)}>
                        Daftar Gratis
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <form action={logoutAction}>
                    <Button
                      variant="outline"
                      type="submit"
                      className="w-full text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <header className="fixed top-4 inset-x-0 mx-auto w-[92%] max-w-6xl z-50">
        <nav
          ref={navRef}
          className="flex h-16 items-center justify-between rounded-full border border-black/5 bg-white/85 px-4 sm:px-6 backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
        >
          {/* Left: Brand */}
          <BrandLogo />

          {/* Center: Desktop 4 Main Menus */}
          <div className="hidden lg:flex items-center gap-1">
            {/* Belajar Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu("learn")}
                aria-expanded={learnOpen}
                aria-haspopup="menu"
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer",
                  isLearnActive || learnOpen
                    ? "bg-celc-primary-light text-celc-primary font-semibold"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-celc-dark"
                )}
              >
                Belajar
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-150",
                    learnOpen && "rotate-180"
                  )}
                />
              </button>

              {learnOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-2.5 z-[70] w-72 rounded-2xl border border-celc-border bg-white p-2 shadow-[0_14px_36px_rgba(0,0,0,0.12)]"
                >
                  {learnLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        role="menuitem"
                        href={item.href}
                        onClick={closeMenus}
                        className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-zinc-100 transition-colors"
                      >
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-celc-primary-light text-celc-primary">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span>
                          <span className="block text-sm font-bold text-celc-dark">
                            {item.label}
                          </span>
                          <span className="block text-[11px] text-celc-muted">{item.desc}</span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <Link
              href="/blog"
              onClick={closeMenus}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                pathname.startsWith("/blog")
                  ? "bg-celc-primary-light text-celc-primary font-semibold"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-celc-dark"
              )}
            >
              Artikel & Riset
            </Link>

            <Link
              href="/products"
              onClick={closeMenus}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                pathname.startsWith("/products")
                  ? "bg-celc-primary-light text-celc-primary font-semibold"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-celc-dark"
              )}
            >
              Produk
            </Link>

            {/* Tentang Kami Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu("about")}
                aria-expanded={aboutOpen}
                aria-haspopup="menu"
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer",
                  isAboutActive || aboutOpen
                    ? "bg-celc-primary-light text-celc-primary font-semibold"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-celc-dark"
                )}
              >
                Tentang Kami
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-150",
                    aboutOpen && "rotate-180"
                  )}
                />
              </button>

              {aboutOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-2.5 z-[70] w-72 rounded-2xl border border-celc-border bg-white p-2 shadow-[0_14px_36px_rgba(0,0,0,0.12)]"
                >
                  {aboutLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        role="menuitem"
                        href={item.href}
                        onClick={closeMenus}
                        className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-zinc-100 transition-colors"
                      >
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-celc-dark">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span>
                          <span className="block text-sm font-bold text-celc-dark">
                            {item.label}
                          </span>
                          <span className="block text-[11px] text-celc-muted">{item.desc}</span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Auth / Profile (Desktop) */}
          <div className="hidden lg:flex items-center gap-2.5">
            {!user ? (
              <>
                <Button variant="ghost" size="pill" asChild>
                  <Link href="/login">Masuk</Link>
                </Button>
                <Button size="pill" asChild>
                  <Link href="/register">Daftar</Link>
                </Button>
              </>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggleMenu("profile")}
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  aria-label="Menu akun"
                  className="flex items-center gap-2 rounded-full border border-celc-border bg-white p-1 pl-2.5 pr-2.5 hover:bg-zinc-50 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-celc-primary/30"
                >
                  {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
                  <Avatar className="h-8 w-8">
                    {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
                    <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                  </Avatar>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-zinc-500 transition-transform duration-150",
                      profileOpen && "rotate-180"
                    )}
                  />
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    aria-label="Menu akun pengguna"
                    className="absolute right-0 top-full mt-2.5 z-[70] min-w-[230px] overflow-hidden rounded-2xl border border-celc-border bg-white p-1.5 text-celc-dark shadow-[0_12px_32px_rgba(0,0,0,0.12)]"
                  >
                    <div className="px-3 py-2 flex flex-col gap-0.5">
                      <span className="text-sm font-bold text-celc-dark truncate">{user.name}</span>
                      <span className="text-xs font-normal text-celc-muted truncate">
                        {user.email}
                      </span>
                    </div>
                    <div className="-mx-1 my-1 h-px bg-celc-border" />

                    <Link
                      role="menuitem"
                      href="/dashboard"
                      onClick={closeMenus}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-celc-dark hover:bg-zinc-100 transition-colors"
                    >
                      <LayoutDashboard className="h-4 w-4 text-zinc-500" />
                      Dashboard
                    </Link>
                    <Link
                      role="menuitem"
                      href="/dashboard/classes"
                      onClick={closeMenus}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-celc-dark hover:bg-zinc-100 transition-colors"
                    >
                      <GraduationCap className="h-4 w-4 text-zinc-500" />
                      Kelas Saya
                    </Link>
                    <Link
                      role="menuitem"
                      href="/dashboard/orders"
                      onClick={closeMenus}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-celc-dark hover:bg-zinc-100 transition-colors"
                    >
                      <Package className="h-4 w-4 text-zinc-500" />
                      Pesanan Produk
                    </Link>
                    <Link
                      role="menuitem"
                      href="/dashboard/transactions"
                      onClick={closeMenus}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-celc-dark hover:bg-zinc-100 transition-colors"
                    >
                      <Receipt className="h-4 w-4 text-zinc-500" />
                      Riwayat Transaksi
                    </Link>

                    {isAdmin && (
                      <>
                        <div className="-mx-1 my-1 h-px bg-celc-border" />
                        <Link
                          role="menuitem"
                          href="/admin/overview"
                          onClick={closeMenus}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-celc-primary hover:bg-celc-primary-light transition-colors"
                        >
                          <ShieldCheck className="h-4 w-4 text-celc-primary" />
                          {user.role === "superadmin" ? "Panel Owner" : "Panel Tutor"}
                        </Link>
                      </>
                    )}

                    <div className="-mx-1 my-1 h-px bg-celc-border" />
                    <form action={logoutAction}>
                      <button
                        type="submit"
                        role="menuitem"
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            {user && (
              <Link
                href="/dashboard"
                aria-label="Buka dashboard akun"
                className="inline-flex items-center gap-1.5 rounded-full border border-celc-border bg-white p-0.5 sm:pl-2.5 sm:pr-1 hover:bg-zinc-50 transition-colors"
              >
                {badge && (
                  <Badge variant={badge.variant} className="hidden sm:inline-flex">
                    {badge.label}
                  </Badge>
                )}
                <Avatar className="h-8 w-8">
                  {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                </Avatar>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-celc-dark hover:bg-zinc-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celc-primary/40"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </nav>
      </header>

      {mobileDrawer}
    </>
  );
}
