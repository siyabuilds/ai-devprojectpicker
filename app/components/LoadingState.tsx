"use client";

import { motion } from "framer-motion";
import { BrainCircuit, CheckCircle2, Database, GitBranch, ListChecks } from "lucide-react";

const stages = [
  [GitBranch, "Collecting repository signals", "Reviewing public repositories and their documented evidence."],
  [Database, "Evaluating project evidence", "Comparing technologies and project context against the role."],
  [ListChecks, "Ranking relevant work", "Identifying the strongest projects to feature."],
  [BrainCircuit, "Drafting your assessment", "Generating a focused summary and CV-ready evidence."],
] as const;

export function LoadingState() {
  return <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl border border-(--line) bg-(--surface) p-5 shadow-[0_12px_32px_rgb(24_28_34/0.06)] sm:p-6"><div className="mb-6 flex items-start gap-3"><div className="grid size-10 place-items-center rounded-md bg-blue-50 text-(--accent) dark:bg-blue-950/30"><BrainCircuit className="size-5" /></div><div><h2 className="font-display text-lg font-semibold">Preparing your assessment</h2><p className="mt-1 text-sm leading-6 text-(--muted)">This can take a moment for profiles with multiple repositories.</p></div></div><ol className="space-y-1">{stages.map(([, title, description], index) => <li key={title} className="flex gap-3 rounded-md p-3"><div className="relative mt-0.5 grid size-5 shrink-0 place-items-center"><motion.span animate={{ opacity: index === 0 ? [0.35, 1, 0.35] : 1 }} transition={{ repeat: index === 0 ? Infinity : 0, duration: 1.4 }} className="absolute size-2 rounded-full bg-(--accent)" />{index > 0 && <CheckCircle2 className="size-4 text-(--muted)" />}</div><div><p className="text-sm font-medium">{title}</p><p className="mt-0.5 text-sm leading-5 text-(--muted)">{description}</p></div></li>)}</ol><p className="mt-5 border-t pt-4 text-xs text-(--muted)">Stages describe the analysis approach. Completion is confirmed only when results are ready.</p></motion.section>;
}
