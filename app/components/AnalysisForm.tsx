"use client";

import { AlertCircle, ArrowRight, BriefcaseBusiness, CircleUserRound, RotateCcw, Sparkles } from "lucide-react";
import { FormEvent, useState } from "react";

interface AnalysisFormProps {
  onAnalyze: (username: string, jobDescription: string) => void;
  loading: boolean;
  error: string | null;
}

export function AnalysisForm({ onAnalyze, loading, error }: AnalysisFormProps) {
  const [username, setUsername] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const usernameError = submitted && !username.trim();
  const jobError = submitted && !jobDescription.trim();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (username.trim() && jobDescription.trim()) onAnalyze(username.trim().replace(/^@/, ""), jobDescription.trim());
  };

  return (
    <section className="overflow-hidden rounded-xl border border-(--line) bg-(--surface) shadow-[0_12px_32px_rgb(24_28_34/0.06)]">
      <div className="border-b border-(--line) px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="size-4 text-(--accent)" /> New assessment</div>
        <p className="mt-1 text-sm leading-6 text-(--muted)">Compare demonstrated repository evidence with the role requirements.</p>
      </div>
      <form noValidate onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6">
        <div className="space-y-2">
          <label htmlFor="username" className="flex items-center gap-2 text-sm font-medium"><CircleUserRound className="size-4 text-(--muted)" /> GitHub profile</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-(--muted)">github.com/</span>
            <input id="username" type="text" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} disabled={loading} aria-invalid={usernameError} aria-describedby={usernameError ? "username-error" : "username-help"} placeholder="your-handle" className="h-11 w-full rounded-md border bg-(--surface) pl-[6.65rem] pr-3 text-sm outline-none transition-colors placeholder:text-(--muted) focus:border-(--accent) disabled:cursor-not-allowed disabled:opacity-60" />
          </div>
          <p id={usernameError ? "username-error" : "username-help"} className={`text-xs ${usernameError ? "text-red-600 dark:text-red-400" : "text-(--muted)"}`}>{usernameError ? "Enter the GitHub username to analyse." : "Use the public profile username, without the @ symbol."}</p>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="job-description" className="flex items-center gap-2 text-sm font-medium"><BriefcaseBusiness className="size-4 text-(--muted)" /> Role requirements</label>
            <button type="button" onClick={() => setJobDescription("")} disabled={loading || !jobDescription} className="inline-flex items-center gap-1 text-xs font-medium text-(--muted) transition-colors hover:text-(--ink) disabled:cursor-not-allowed disabled:opacity-40"><RotateCcw className="size-3" /> Clear</button>
          </div>
          <textarea id="job-description" value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} disabled={loading} aria-invalid={jobError} aria-describedby={jobError ? "job-error" : "job-help"} placeholder="Paste the job description, responsibilities, required technologies, and preferred qualifications." className="min-h-52 w-full resize-y rounded-md border bg-(--surface) p-3 text-sm leading-6 outline-none transition-colors placeholder:text-(--muted) focus:border-(--accent) disabled:cursor-not-allowed disabled:opacity-60" />
          <div className="flex justify-between gap-3 text-xs text-(--muted)"><p id={jobError ? "job-error" : "job-help"} className={jobError ? "text-red-600 dark:text-red-400" : ""}>{jobError ? "Paste the role requirements to continue." : "Include skills and responsibilities for the most useful comparison."}</p><span aria-live="polite">{jobDescription.length.toLocaleString()} characters</span></div>
        </div>
        {error && <div role="alert" className="flex gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm leading-5 text-red-700 dark:border-red-900/80 dark:bg-red-950/30 dark:text-red-300"><AlertCircle className="mt-0.5 size-4 shrink-0" /><p>{error}</p></div>}
        <button type="submit" disabled={loading} className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-(--ink) px-4 text-sm font-semibold text-(--surface) transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Analysing repository evidence…" : <>Generate assessment <ArrowRight className="size-4" /></>}</button>
      </form>
    </section>
  );
}
