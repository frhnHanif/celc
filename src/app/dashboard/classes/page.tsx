import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, MapPin, MessageCircle, Ticket, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Kelas Saya" };
export const dynamic = "force-dynamic";

export default async function DashboardClassesPage() {
  const user = await requireAuth();

  const registrations = await prisma.classRegistration.findMany({
    where: { userId: user.id },
    orderBy: { offlineClass: { scheduleDate: "asc" } },
    include: {
      offlineClass: true,
      transaction: { select: { orderCode: true, amount: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-celc-dark">
          Kelas Offline Saya
        </h1>
        <p className="mt-1 text-sm text-celc-muted">
          Tiket resmi dan akses link grup WhatsApp untuk kelas intensif yang sudah diverifikasi.
        </p>
      </div>

      {registrations.length === 0 ? (
        <Card className="border-dashed p-12 text-center space-y-4">
          <Ticket className="mx-auto h-10 w-10 text-zinc-300" />
          <div>
            <p className="text-base font-bold text-celc-dark">Kamu belum terdaftar di kelas mana pun.</p>
            <p className="mt-1 text-sm text-celc-muted">
              Lihat jadwal kelas intensif tatap muka terdekat dan amankan kursimu.
            </p>
          </div>
          <Button asChild>
            <Link href="/classes">Jelajahi Kelas Offline</Link>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {registrations.map((reg) => (
            <Card key={reg.id} className="p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" /> Peserta Terverifikasi
                  </Badge>
                  <span className="font-mono text-xs font-semibold text-celc-muted">
                    {reg.transaction.orderCode}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-celc-dark leading-snug">
                  {reg.offlineClass.title}
                </h2>
                <div className="mt-4 space-y-2 text-sm text-zinc-700">
                  <p className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-celc-primary shrink-0" />
                    {formatDate(reg.offlineClass.scheduleDate, true)}
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-celc-primary shrink-0 mt-0.5" />
                    {reg.offlineClass.location}
                  </p>
                </div>
              </div>

              <div className="border-t border-celc-border pt-4">
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" asChild>
                  <a
                    href={reg.offlineClass.waGroupLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Gabung Grup WhatsApp Peserta
                  </a>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
