import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";

export function Footer() {
  return (
    <footer className="border-t border-celc-border bg-white mt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1 space-y-4">
            <BrandLogo />
            <p className="text-sm leading-relaxed text-celc-muted">
              <strong className="text-celc-dark">Chemical Engineering Learning Center (CELC)</strong>{" "}
              — Ekosistem pembelajaran Teknik Kimia terstruktur dengan komitmen integritas akademik.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-celc-dark mb-4">Program Belajar</h4>
            <ul className="space-y-2.5 text-sm text-celc-muted">
              <li>
                <Link href="/videos" className="hover:text-celc-primary transition-colors">
                  Materi Video
                </Link>
              </li>
              <li>
                <Link href="/classes" className="hover:text-celc-primary transition-colors">
                  Kelas Offline UTS/UAS
                </Link>
              </li>
              <li>
                <Link href="/private-class" className="hover:text-celc-primary transition-colors">
                  Private & Group Class
                </Link>
              </li>
              <li>
                <Link href="/curriculum" className="hover:text-celc-primary transition-colors">
                  Kurikulum & Silabus
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-celc-dark mb-4">Eksplorasi CELC</h4>
            <ul className="space-y-2.5 text-sm text-celc-muted">
              <li>
                <Link href="/blog" className="hover:text-celc-primary transition-colors">
                  Artikel & Riset Scopus
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-celc-primary transition-colors">
                  Our Product (Buku & Merch)
                </Link>
              </li>
              <li>
                <Link href="/testimonials" className="hover:text-celc-primary transition-colors">
                  Testimoni Mahasiswa
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-celc-dark mb-4">Tentang Kami</h4>
            <ul className="space-y-2.5 text-sm text-celc-muted">
              <li>
                <Link href="/about" className="hover:text-celc-primary transition-colors">
                  About Us & Dokumentasi
                </Link>
              </li>
              <li>
                <Link href="/founder" className="hover:text-celc-primary transition-colors">
                  Profil Founder
                </Link>
              </li>
              <li>
                <Link href="/team" className="hover:text-celc-primary transition-colors">
                  Tim & Pengajar
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-celc-primary transition-colors">
                  Dashboard Akun
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-celc-border pt-6 text-xs text-celc-muted">
          <p>© {new Date().getFullYear()} CELC — Chemical Engineering Learning Center.</p>
          <p>Academic Editorial Platform · Diskusi Konsep (Non-Joki)</p>
        </div>
      </div>
    </footer>
  );
}
