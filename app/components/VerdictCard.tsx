"use client";

import { CheckCircle2, CircleAlert, XCircle } from "lucide-react";

interface VerdictCardProps { verdict: string; roleRelevancePercentage?: number; }

export function VerdictCard({ verdict, roleRelevancePercentage = 0 }: VerdictCardProps) {
  const isStrong = verdict.includes("Strong");
  const isWeak = verdict.includes("Weak");
  const Icon = isStrong ? CheckCircle2 : isWeak ? XCircle : CircleAlert;
  const label = isStrong ? "High alignment" : isWeak ? "Limited alignment" : "Partial alignment";
  const score = Math.min(100, Math.max(0, roleRelevancePercentage));
  return <section aria-labelledby="assessment-title" className="overflow-hidden rounded-xl border border-(--line) bg-(--surface) shadow-[0_12px_32px_rgb(24_28_34/0.06)]"><div className="grid gap-6 p-5 sm:grid-cols-[1fr_auto] sm:p-6"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-(--muted)">Overall assessment</p><div className="mt-3 flex items-start gap-3"><div className={`grid size-10 shrink-0 place-items-center rounded-md ${isStrong ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300" : isWeak ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300" : "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"}`}><Icon className="size-5" /></div><div><h1 id="assessment-title" className="font-display text-xl font-semibold tracking-tight sm:text-2xl">{verdict || "Assessment complete"}</h1><p className="mt-1 text-sm leading-6 text-(--muted)">{label} based on the overlap between role requirements and documented project evidence.</p></div></div></div><div className="sm:text-right"><p className="font-display text-5xl font-semibold tracking-[-0.06em]">{score}<span className="text-2xl text-(--muted)">%</span></p><p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-(--muted)">Role relevance</p></div></div><div className="h-1 bg-(--surface-subtle)"><div className="h-full bg-(--accent) transition-[width] duration-700" style={{ width: `${score}%` }} /></div></section>;
}
