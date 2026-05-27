"use client";

import type { InterviewPhase } from "@/types";

const LABELS: Record<InterviewPhase, string> = {
  idle: "Setting up",
  opening: "Connecting...",
  "in-progress": "Live",
  ending: "Wrapping up...",
  scoring: "Generating report...",
  completed: "Completed",
  error: "Error",
};

const COLORS: Record<InterviewPhase, string> = {
  idle: "bg-white/10 text-white/40",
  opening: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  "in-progress": "bg-green-500/10 text-green-400 border-green-500/30",
  ending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  scoring: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
  completed: "bg-teal-500/10 text-teal-400 border-teal-500/30",
  error: "bg-red-500/10 text-red-400 border-red-500/30",
};

interface Props {
  phase: InterviewPhase;
  exchangeCount: number;
}

export default function StatusBar({ phase, exchangeCount }: Props) {
  return (
    <div className="flex items-center justify-between px-4 py-2">
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${COLORS[phase]}`}>
        {LABELS[phase]}
      </span>
      {phase === "in-progress" && (
        <span className="text-xs text-white/30">
          Q&A {exchangeCount}/12
        </span>
      )}
    </div>
  );
}