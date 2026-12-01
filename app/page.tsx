"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Activity, GitBranch, Sparkles } from "lucide-react";
import { useState } from "react";
import { AnalysisForm } from "./components/AnalysisForm";
import { EmptyState } from "./components/EmptyState";
import { LoadingState } from "./components/LoadingState";
import { ProjectCard } from "./components/ProjectCard";
import { SkillGroupingsCard } from "./components/SkillGroupingsCard";
import { SummaryCard } from "./components/SummaryCard";
import { ThemeToggle } from "./components/ThemeToggle";
import { VerdictCard } from "./components/VerdictCard";
import { AnalysisResult } from "./types";
import { AnalysisEvent, AnalysisStage, StageState } from "./types/analysis";

const initialStages: StageState = {
  collecting: { status: "pending" },
  evaluating: { status: "pending" },
  ranking: { status: "pending" },
  drafting: { status: "pending" },
};

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stages, setStages] = useState<StageState>(initialStages);
  const [pipelineFailed, setPipelineFailed] = useState(false);

  const handleAnalyze = async (username: string, jobDescription: string) => {
    setLoading(true); setError(null); setResults(null); setStages(initialStages); setPipelineFailed(false);
    try {
      const response = await fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, jobDescription }) });
      if (!response.ok || !response.body) {
        const data: unknown = await response.json().catch(() => null);
        const message = data && typeof data === "object" && "error" in data && typeof data.error === "string" ? data.error : "Failed to start the analysis.";
        throw new Error(message);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let completed = false;

      const handleEvent = (event: AnalysisEvent) => {
        if (event.type === "stage_started") {
          setStages((current) => ({ ...current, [event.stage]: { status: "active", message: event.message } }));
        } else if (event.type === "stage_completed") {
          setStages((current) => ({ ...current, [event.stage]: { status: "completed", message: event.message, metadata: event.metadata } }));
        } else if (event.type === "analysis_completed") {
          completed = true;
          setResults(event.result);
        } else {
          setStages((current) => event.stage ? { ...current, [event.stage]: { status: "failed", message: event.message } } : current);
          throw new Error(event.message);
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });

        let boundary = buffer.indexOf("\n\n");
        while (boundary >= 0) {
          const frame = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          boundary = buffer.indexOf("\n\n");
          const data = frame.split("\n").filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim()).join("\n");

          if (!data) continue;

          let event: unknown;
          try {
            event = JSON.parse(data);
          } catch {
            throw new Error("The analysis stream returned an invalid update.");
          }

          if (!event || typeof event !== "object" || !("type" in event)) {
            throw new Error("The analysis stream returned an invalid update.");
          }

          handleEvent(event as AnalysisEvent);
        }

        if (done) break;
      }

      if (!completed) throw new Error("The analysis was interrupted before completion. Please try again.");
    } catch (err: unknown) { setPipelineFailed(true); setStages((current) => { const activeStage = (Object.keys(current) as AnalysisStage[]).find((stage) => current[stage].status === "active"); return activeStage ? { ...current, [activeStage]: { status: "failed", message: err instanceof Error ? err.message : "Analysis failed." } } : current; }); setError(err instanceof Error ? err.message : "An unexpected error occurred while analysing this profile."); }
    finally { setLoading(false); }
  };

  return <MotionConfig reducedMotion="user"><div className="min-h-screen bg-(--page)"><header className="border-b border-(--line) bg-(--page)"><div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"><a href="#top" className="flex items-center gap-2 font-display text-sm font-semibold tracking-tight"><span className="grid size-8 place-items-center rounded-md bg-(--ink) text-(--surface)"><Sparkles className="size-4" /></span>Project Signal</a><div className="flex items-center gap-3"><a href="https://github.com" target="_blank" rel="noreferrer" className="hidden items-center gap-1.5 text-sm font-medium text-(--muted) transition-colors hover:text-(--ink) sm:flex"><GitBranch className="size-4" />GitHub</a><ThemeToggle /></div></div></header><main id="top" className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8"><section className="max-w-3xl"><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-(--accent)"><Activity className="size-3.5" /> Developer career intelligence</p><h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.055em] sm:text-5xl lg:text-6xl">Make your GitHub work speak directly to the role.</h1><p className="mt-5 max-w-2xl text-base leading-7 text-(--muted) sm:text-lg">Project Signal identifies the repository evidence that best demonstrates your fit, then turns it into a concise recruiter-ready narrative.</p></section><div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(340px,0.8fr)_minmax(0,1.2fr)] lg:gap-14"><aside className="lg:sticky lg:top-8"><AnalysisForm onAnalyze={handleAnalyze} loading={loading} error={error} /></aside><section aria-live="polite" aria-busy={loading} className="min-w-0"><AnimatePresence mode="wait">{loading || pipelineFailed ? <LoadingState key="loading" stages={stages} /> : results ? <motion.div key="results" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6"><VerdictCard verdict={results.verdict} roleRelevancePercentage={results.roleRelevancePercentage} />{results.summary && <SummaryCard summary={results.summary} />}{results.projects.length > 0 && <section aria-labelledby="projects-title"><div className="mb-4 flex items-baseline justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-(--muted)">Portfolio evidence</p><h2 id="projects-title" className="mt-1 font-display text-xl font-semibold">Recommended projects</h2></div><span className="text-sm text-(--muted)">{results.projects.length} selected</span></div><div className="space-y-4">{results.projects.map((project, index) => <ProjectCard key={`${project.url}-${index}`} project={project} index={index} />)}</div></section>}{results.skillGroupings.length > 0 && <SkillGroupingsCard skillGroupings={results.skillGroupings} />}{results.projects.length === 0 && <section className="rounded-xl border border-(--line) bg-(--surface) p-6"><h2 className="font-display text-lg font-semibold">No qualifying projects found</h2><p className="mt-2 text-sm leading-6 text-(--muted)">This profile did not return enough documented project evidence for a reliable recommendation. Try a profile with public repositories and complete README files.</p></section>}</motion.div> : <EmptyState key="empty" />}</AnimatePresence></section></div></main></div></MotionConfig>;
}
