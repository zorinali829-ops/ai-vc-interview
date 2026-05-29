"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { TranscriptItem } from "@/types";

interface Props {
  items: TranscriptItem[];
}

export default function TranscriptReview({ items }: Props) {
  const [open, setOpen] = useState(false);

  const qaPairs = items.filter((t) => t.speaker !== "system");

  return (
    <div className="mt-6">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white/60 hover:text-white/80 transition"
      >
        <span>完整对话记录（{qaPairs.length} 条消息）</span>
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {open && (
        <div className="mt-3 border border-white/10 rounded-xl bg-white/5 divide-y divide-white/5 max-h-96 overflow-y-auto">
          {qaPairs.map((item, i) => (
            <div key={i} className="p-3 flex gap-3">
              <span className={`text-xs font-medium min-w-[32px] ${
                item.speaker === "ai" ? "text-teal-400" : "text-indigo-400"
              }`}>
                {item.speaker === "ai" ? "投资人" : "你"}:
              </span>
              <p className="text-sm text-white/70">{item.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}