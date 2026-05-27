"use client";

import { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { TranscriptItem } from "@/types";

interface Props {
  items: TranscriptItem[];
}

export default function TranscriptPanel({ items }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [items.length]);

  if (items.length === 0) return null;

  return (
    <div className="mt-6 border border-white/10 rounded-2xl bg-white/5 overflow-hidden">
      <div className="px-4 py-2 border-b border-white/5 text-xs text-white/30 uppercase tracking-wider">
        Transcript
      </div>
      <div ref={scrollRef} className="max-h-64 overflow-y-auto p-4 space-y-3">
        <AnimatePresence initial={false}>
          {items.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 text-sm ${item.speaker === "system" ? "justify-center" : ""}`}
            >
              <span className={`font-medium min-w-[40px] ${
                item.speaker === "ai" ? "text-teal-400" :
                item.speaker === "user" ? "text-indigo-400" :
                "text-white/30"
              }`}>
                {item.speaker === "ai" ? "VC" : item.speaker === "user" ? "You" : ""}
              </span>
              <p className="text-white/70">{item.text}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}