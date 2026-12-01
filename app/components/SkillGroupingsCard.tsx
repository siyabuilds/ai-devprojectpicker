"use client";

import { Layers3 } from "lucide-react";

interface SkillGroupingsCardProps { skillGroupings: { category: string; skills: string[] }[]; }

export function SkillGroupingsCard({ skillGroupings }: SkillGroupingsCardProps) {
  if (!skillGroupings.length) return null;
  return <section aria-labelledby="skills-title" className="rounded-xl border border-(--line) bg-(--surface) p-5 shadow-[0_12px_32px_rgb(24_28_34/0.06)] sm:p-6"><div className="flex gap-3"><div className="grid size-9 place-items-center rounded-md bg-(--surface-subtle)"><Layers3 className="size-4 text-(--muted)" /></div><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-(--muted)">Evidence map</p><h2 id="skills-title" className="mt-1 font-display text-lg font-semibold">Demonstrated skills</h2></div></div><dl className="mt-5 grid gap-5 sm:grid-cols-2">{skillGroupings.map((group) => <div key={group.category} className="border-t pt-3"><dt className="text-sm font-semibold">{group.category}</dt><dd className="mt-2 flex flex-wrap gap-1.5">{group.skills.map((skill) => <span key={skill} className="rounded-md border bg-(--surface-subtle) px-2 py-1 text-xs font-medium text-(--muted)">{skill}</span>)}</dd></div>)}</dl></section>;
}
