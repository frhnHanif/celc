"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  BookOpen,
  CheckSquare,
  Library,
  FileText,
  PlayCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export interface PublicCourse {
  id: string;
  code: string;
  name: string;
  slug: string;
  semester: number;
  credits: number;
  isElective: boolean;
  summary: string;
  syllabus: string;
  cpmk: string;
  references: string;
  ebooks: string | null;
  category: {
    name: string;
    slug: string;
    _count: { videos: number };
  } | null;
}

const SEMESTER_TABS = [
  { key: "all", label: "Semua" },
  { key: "1", label: "Sem 1" },
  { key: "2", label: "Sem 2" },
  { key: "3", label: "Sem 3" },
  { key: "4", label: "Sem 4" },
  { key: "5", label: "Sem 5" },
  { key: "6", label: "Sem 6" },
  { key: "7", label: "Sem 7" },
  { key: "8", label: "Sem 8" },
  { key: "elective", label: "Pilihan" },
] as const;

export function CurriculumExplorer({ courses }: { courses: PublicCourse[] }) {
  const [tab, setTab] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(courses[0]?.id ?? null);

  const filtered = courses.filter((c) => {
    const matchesTab =
      tab === "all"
        ? true
        : tab === "elective"
          ? c.isElective
          : !c.isElective && String(c.semester) === tab;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.code.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      c.summary.toLowerCase().includes(q);
    return matchesTab && matchesQuery;
  });

  // Group by semester for systematic SIX ITB–style overview
  const groups = new Map<string, PublicCourse[]>();
  for (const c of filtered) {
    const label = c.isElective ? "Mata Kuliah Pilihan" : `Semester ${c.semester}`;
    const arr = groups.get(label) ?? [];
    arr.push(c);
    groups.set(label, arr);
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col gap-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kode (mis. TK2201) atau nama mata kuliah..."
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {SEMESTER_TABS.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setTab(s.key)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer",
                tab === s.key
                  ? "border-celc-primary bg-celc-primary text-white shadow-sm"
                  : "border-celc-border bg-white text-zinc-700 hover:bg-zinc-50"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Course Groups */}
      {groups.size === 0 ? (
        <Card className="p-12 text-center border-dashed">
          <p className="text-sm font-bold text-celc-dark">
            Mata kuliah tidak ditemukan untuk filter atau kata kunci ini.
          </p>
        </Card>
      ) : (
        <div className="space-y-8">
          {Array.from(groups.entries()).map(([groupLabel, items]) => {
            const totalSks = items.reduce((acc, c) => acc + c.credits, 0);
            return (
              <section key={groupLabel} className="space-y-3">
                <div className="flex items-center justify-between gap-2 border-b-2 border-celc-primary/20 pb-2">
                  <h2 className="text-lg sm:text-xl font-extrabold text-celc-dark">
                    {groupLabel}
                  </h2>
                  <Badge variant="neutral">
                    {items.length} MK · {totalSks} SKS
                  </Badge>
                </div>

                <div className="space-y-3">
                  {items.map((course) => {
                    const isOpen = expandedId === course.id;
                    return (
                      <Card
                        key={course.id}
                        className={cn(
                          "overflow-hidden transition-all",
                          isOpen ? "border-celc-primary/50 shadow-md" : "hover:border-zinc-300"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedId(isOpen ? null : course.id)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-4 p-4 sm:p-5 text-left cursor-pointer hover:bg-zinc-50/70 transition-colors"
                        >
                          <div className="flex flex-wrap items-center gap-3 min-w-0">
                            <span className="rounded-lg bg-celc-dark px-2.5 py-1 font-mono text-xs font-bold text-white shrink-0">
                              {course.code}
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-sm sm:text-base font-bold text-celc-dark leading-snug">
                                {course.name}
                              </h3>
                              <p className="text-xs text-celc-muted mt-0.5 line-clamp-1">
                                {course.summary}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Badge variant={course.isElective ? "paid" : "offline"}>
                              {course.credits} SKS
                            </Badge>
                            {course.category && course.category._count.videos > 0 && (
                              <Badge variant="free" className="hidden sm:inline-flex">
                                <PlayCircle className="h-3 w-3" />
                                {course.category._count.videos} Video
                              </Badge>
                            )}
                            {isOpen ? (
                              <ChevronUp className="h-5 w-5 text-celc-primary" />
                            ) : (
                              <ChevronDown className="h-5 w-5 text-zinc-400" />
                            )}
                          </div>
                        </button>

                        {isOpen && (
                          <div className="border-t border-celc-border bg-zinc-50/50 p-5 sm:p-6 space-y-5">
                            <p className="text-sm text-zinc-700 leading-relaxed">
                              {course.summary}
                            </p>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                              <div className="rounded-xl border border-celc-border bg-white p-4 space-y-2">
                                <h4 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-celc-primary">
                                  <BookOpen className="h-3.5 w-3.5" />
                                  Silabus & Pokok Bahasan
                                </h4>
                                <p className="text-xs sm:text-sm text-zinc-700 whitespace-pre-line leading-relaxed">
                                  {course.syllabus}
                                </p>
                              </div>

                              <div className="rounded-xl border border-celc-border bg-white p-4 space-y-2">
                                <h4 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-celc-primary">
                                  <CheckSquare className="h-3.5 w-3.5" />
                                  CPMK (Capaian Pembelajaran)
                                </h4>
                                <p className="text-xs sm:text-sm text-zinc-700 whitespace-pre-line leading-relaxed">
                                  {course.cpmk}
                                </p>
                              </div>

                              <div className="rounded-xl border border-celc-border bg-white p-4 space-y-2">
                                <h4 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-celc-primary">
                                  <Library className="h-3.5 w-3.5" />
                                  Referensi / Pustaka Utama
                                </h4>
                                <p className="text-xs sm:text-sm text-zinc-700 whitespace-pre-line leading-relaxed">
                                  {course.references}
                                </p>
                              </div>

                              <div className="rounded-xl border border-celc-border bg-white p-4 space-y-2">
                                <h4 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-celc-primary">
                                  <FileText className="h-3.5 w-3.5" />
                                  E-Book & Sumber Belajar
                                </h4>
                                <p className="text-xs sm:text-sm text-zinc-700 whitespace-pre-line leading-relaxed">
                                  {course.ebooks || "Modul & e-book akan segera ditambahkan oleh tim akademik."}
                                </p>
                              </div>
                            </div>

                            {course.category && (
                              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-celc-border pt-4">
                                <p className="text-xs text-celc-muted">
                                  Materi video tersedia di kategori{" "}
                                  <strong className="text-celc-dark">{course.category.name}</strong>
                                </p>
                                <Button size="sm" asChild>
                                  <Link href={`/videos?category=${course.category.slug}`}>
                                    <PlayCircle className="h-4 w-4" />
                                    Buka Video Materi
                                  </Link>
                                </Button>
                              </div>
                            )}
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
