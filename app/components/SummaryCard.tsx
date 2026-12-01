"use client";

import { Check, Clipboard, Copy } from "lucide-react";
import { useState } from "react";

interface SummaryCardProps { summary: string; }

export function SummaryCard({ summary }: SummaryCardProps) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(summary); setCopied(true); window.setTimeout(() => setCopied(false), 2000); };
  return <section aria-labelledby="summary-title" className="rounded-xl border border-(--line) bg-(--surface) p-5 shadow-[0_12px_32px_rgb(24_28_34/0.06)] sm:p-6"><div className="flex items-center justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-(--muted)">Positioning</p><h2 id="summary-title" className="mt-1 font-display text-lg font-semibold">Professional summary</h2></div><button type="button" onClick={copy} className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors hover:bg-(--surface-subtle)" aria-label="Copy professional summary">{copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}<span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span></button></div><div className="mt-5 flex gap-3 border-l-2 border-[var(--accent)] pl-4"><Clipboard className="mt-1 size-4 shrink-0 text-(--accent)" /><p className="max-w-3xl text-[15px] leading-7 text-(--muted)">{summary}</p></div></section>;
}
