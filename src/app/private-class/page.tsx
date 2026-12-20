import type { Metadata } from "next";
import { MessageCircle, User, Users, ShieldAlert, HelpCircle } from "lucide-react";
import { getSiteSettings } from "@/lib/settings";
import { PublicShell } from "@/components/layout/public-shell";
import { MarkdownContent } from "@/components/blog/markdown-content";
import { FaqAccordion } from "@/components/private-class/faq-accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Private & Group Class",
  description:
    "Mentoring Private (1-on-1) dan Group Class Teknik Kimia dengan jadwal fleksibel, FAQ, dan konsultasi langsung via WhatsApp.",
};

export const dynamic = "force-dynamic";

export default async function PrivateClassPage() {
  const settings = await getSiteSettings();
  const cfg = settings.privateClassConfig;
  const cleanWa = settings.adminWa.replace(/[^\d]/g, "");

  const waPrivateUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    "Halo Admin CELC, saya ingin konsultasi & mendaftar Private Class (1-on-1)."
  )}`;
  const waGroupUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    "Halo Admin CELC, saya ingin konsultasi & mendaftar Group Class bersama teman-teman."
  )}`;
  const waAskUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    "Halo Admin CELC, saya memiliki pertanyaan lanjutan terkait Private & Group Class."
  )}`;

  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-12">
        {/* Hero */}
        <div className="text-center max-w-2xl mx-auto">
          <Badge variant="offline" className="mb-3">
            Mentoring Fleksibel
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-celc-dark">
            Private & Group Class Teknik Kimia
          </h1>
          <p className="mt-3 text-base text-celc-muted leading-relaxed">
            Belajar lebih fokus sesuai materi dan jadwal pilihanmu—baik secara online maupun tatap
            muka langsung bersama tutor berpengalaman CELC.
          </p>
        </div>

        {/* Comparison Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="p-6 sm:p-8 flex flex-col justify-between gap-6 border-2 border-celc-border hover:border-zinc-300 transition-colors">
            <div className="space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-celc-primary-light text-celc-primary">
                <User className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-celc-dark">{cfg.privateTitle}</h2>
                <p className="mt-1 text-lg font-bold text-celc-primary">{cfg.privatePrice}</p>
              </div>
              <MarkdownContent content={cfg.privateDetails} />
            </div>
            <Button size="lg" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" asChild>
              <a href={waPrivateUrl} target="_blank" rel="noreferrer">
                <MessageCircle className="h-5 w-5" />
                Konsultasi Private Class
              </a>
            </Button>
          </Card>

          <Card className="p-6 sm:p-8 flex flex-col justify-between gap-6 border-2 border-celc-primary bg-celc-primary-light/20">
            <div className="space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-celc-primary text-white">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-celc-dark">{cfg.groupTitle}</h2>
                <p className="mt-1 text-lg font-bold text-celc-primary">{cfg.groupPrice}</p>
              </div>
              <MarkdownContent content={cfg.groupDetails} />
            </div>
            <Button size="lg" className="w-full" asChild>
              <a href={waGroupUrl} target="_blank" rel="noreferrer">
                <MessageCircle className="h-5 w-5" />
                Konsultasi Group Class
              </a>
            </Button>
          </Card>
        </div>

        {/* Technical Notes */}
        <Card className="border-amber-200 bg-amber-50/70 p-6 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-amber-800 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-amber-950">Ketentuan Teknis & Integritas Akademik</h3>
            <p className="mt-1 text-sm text-amber-900 leading-relaxed whitespace-pre-line">
              {cfg.technicalNotes}
            </p>
          </div>
        </Card>

        {/* FAQ */}
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-celc-primary" />
            <h2 className="text-2xl font-extrabold tracking-tight text-celc-dark">
              Pertanyaan yang Sering Diajukan (FAQ)
            </h2>
          </div>
          <FaqAccordion faqs={cfg.faqs} />
        </section>

        {/* Bottom CTA */}
        <Card className="bg-celc-dark text-white p-8 text-center space-y-4">
          <h2 className="text-2xl font-extrabold">Masih Ada Pertanyaan Lanjutan?</h2>
          <p className="text-sm text-zinc-300 max-w-lg mx-auto">
            Hubungi Owner/Admin CELC langsung via WhatsApp untuk diskusi silabus, jadwal, atau
            penawaran khusus kelas kelompok.
          </p>
          <Button variant="accent" size="lg" asChild>
            <a href={waAskUrl} target="_blank" rel="noreferrer">
              <MessageCircle className="h-5 w-5" />
              Chat WhatsApp CELC
            </a>
          </Button>
        </Card>
      </div>
    </PublicShell>
  );
}
