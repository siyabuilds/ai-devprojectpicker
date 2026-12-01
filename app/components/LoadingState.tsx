"use client";

import { motion } from "framer-motion";
import { AlertCircle, BrainCircuit, CheckCircle2, Circle, Database, GitBranch, ListChecks } from "lucide-react";
import { AnalysisStage, StageMetadata, StageState } from "../types/analysis";

const stages = [
  [GitBranch, "Collecting repository signals", "Reviewing public repositories and their documented evidence."],
  [Database, "Evaluating project evidence", "Comparing technologies and project context against the role."],
  [ListChecks, "Ranking relevant work", "Identifying the strongest projects to feature."],
  [BrainCircuit, "Drafting your assessment", "Generating a focused summary and CV-ready evidence."],
] as const;

function metadataLabel(metadata?: StageMetadata) {
  if (!metadata) return null;
  if (metadata.repositoriesFound !== undefined) return `${metadata.repositoriesFound} repositories found`;
  if (metadata.repositoriesEvaluated !== undefined) return `${metadata.repositoriesEvaluated} repositories evaluated`;
  if (metadata.repositoriesRanked !== undefined && metadata.repositoriesSelected !== undefined) return `${metadata.repositoriesRanked} ranked, ${metadata.repositoriesSelected} selected`;
  return null;
}

export function LoadingState({ stages: progress }: { stages: StageState }) {
  return <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl border border-(--line) bg-(--surface) p-5 shadow-[0_12px_32px_rgb(24_28_34/0.06)] sm:p-6"><div className="mb-6 flex items-start gap-3"><div className="grid size-10 place-items-center rounded-md bg-blue-50 text-(--accent) dark:bg-blue-950/30"><BrainCircuit className="size-5" /></div><div><h2 className="font-display text-lg font-semibold">Preparing your assessment</h2><p className="mt-1 text-sm leading-6 text-(--muted)">Stages update as the analysis completes.</p></div></div><ol className="space-y-1">{stages.map(([, title, description], index) => { const stage = ["collecting", "evaluating", "ranking", "drafting"][index] as AnalysisStage; const state = progress[stage]; const detail = state.message || metadataLabel(state.metadata) || description; return <li key={title} className={`flex gap-3 rounded-md p-3 ${state.status === "active" ? "bg-(--surface-subtle)" : ""}`}><div className="relative mt-0.5 grid size-5 shrink-0 place-items-center">{state.status === "active" ? <motion.span animate={{ opacity: [0.35, 1, 0.35] }} transition={{ repeat: Infinity, duration: 1.4 }} className="absolute size-2 rounded-full bg-(--accent)" /> : state.status === "completed" ? <CheckCircle2 className="size-4 text-emerald-600" /> : state.status === "failed" ? <AlertCircle className="size-4 text-red-600 dark:text-red-400" /> : <Circle className="size-3.5 text-(--muted)" />}</div><div><p className={`text-sm font-medium ${state.status === "pending" ? "text-(--muted)" : ""}`}>{title}</p><p className={`mt-0.5 text-sm leading-5 ${state.status === "failed" ? "text-red-600 dark:text-red-400" : "text-(--muted)"}`}>{detail}</p>{state.status === "completed" && metadataLabel(state.metadata) && <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">{metadataLabel(state.metadata)}</p>}</div></li>; })}</ol><p className="mt-5 border-t pt-4 text-xs text-(--muted)">Each stage represents completed backend work, not simulated progress.</p></motion.section>;
}
