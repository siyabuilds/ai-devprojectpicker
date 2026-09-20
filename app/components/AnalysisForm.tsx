"use client";

import { useState } from "react";
import {
  User,
  Briefcase,
  Search,
  Loader2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

interface AnalysisFormProps {
  onAnalyze: (username: string, jobDescription: string) => void;
  loading: boolean;
  error: string | null;
}

export function AnalysisForm({ onAnalyze, loading, error }: AnalysisFormProps) {
  const [username, setUsername] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !jobDescription) return;
    onAnalyze(username, jobDescription);
  };

  return (
    <div className="p-6 md:p-8 bg-white/30 dark:bg-zinc-900/30 backdrop-blur-xl rounded-none border border-white/20 dark:border-zinc-700/50 shadow-lg">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5 md:gap-6">
        <div>
          <label
            htmlFor="username"
            className="flex items-center gap-2 text-sm font-medium mb-2 text-zinc-600 dark:text-zinc-300"
          >
            <User className="w-4 h-4" />
            GitHub Username
          </label>
          <input
            id="username"
            type="text"
            className="w-full bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md border border-white/20 dark:border-zinc-700/50 rounded-none px-4 py-3 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-transparent transition-all shadow-sm"
            placeholder="e.g. torvalds"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="jobDescription"
              className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-300"
            >
              <Briefcase className="w-4 h-4" />
              Job Description
            </label>
            <button
              type="button"
              onClick={() => setJobDescription("")}
              disabled={loading || !jobDescription}
              className="flex items-center justify-center p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Clear job description"
              title="Clear job description"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
          <textarea
            id="jobDescription"
            className="w-full h-48 resize-y bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md border border-white/20 dark:border-zinc-700/50 rounded-none px-4 py-3 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-transparent transition-all shadow-sm"
            placeholder="Paste the job requirements and description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading || !username || !jobDescription}
          className="w-full group relative flex items-center justify-center gap-2 bg-zinc-900/90 text-white dark:bg-zinc-100/90 dark:text-zinc-900 backdrop-blur-md py-3.5 px-4 rounded-none font-medium tracking-tight hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:active:scale-100 shadow-lg border border-white/10 dark:border-black/10"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing repository...
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              Find Best Projects
            </>
          )}
        </button>
        {error && (
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400 bg-red-50/50 dark:bg-red-900/20 backdrop-blur-md border border-red-200 dark:border-red-800/50 p-4 rounded-none text-sm font-medium">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}
      </form>
    </div>
  );
}
