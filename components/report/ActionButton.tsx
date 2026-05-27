"use client";

import { RotateCcw, Share2 } from "lucide-react";

interface Props {
  onNewInterview: () => void;
}

export default function ActionButton({ onNewInterview }: Props) {
  return (
    <div className="flex gap-3 pt-4">
      <button
        onClick={onNewInterview}
        className="flex-1 py-4 rounded-2xl bg-teal-500 hover:bg-teal-400 font-semibold flex items-center justify-center gap-2 transition"
      >
        <RotateCcw className="w-4 h-4" />
        New Interview
      </button>
      <button
        onClick={() => {
          // Placeholder for share functionality
        }}
        className="py-4 px-6 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center gap-2 transition text-sm"
        title="Share results"
      >
        <Share2 className="w-4 h-4" />
      </button>
    </div>
  );
}