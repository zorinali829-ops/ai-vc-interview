"use client";

import { motion } from "framer-motion";

export default function ThinkingIndicator() {
  return (
    <div className="flex items-center justify-center gap-1.5 py-6">
      <span className="text-sm text-white/40">AI is thinking</span>
      <motion.span
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ repeat: Infinity, duration: 1.2, delay: 0 }}
        className="w-1.5 h-1.5 rounded-full bg-teal-400"
      />
      <motion.span
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ repeat: Infinity, duration: 1.2, delay: 0.2 }}
        className="w-1.5 h-1.5 rounded-full bg-teal-400"
      />
      <motion.span
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ repeat: Infinity, duration: 1.2, delay: 0.4 }}
        className="w-1.5 h-1.5 rounded-full bg-teal-400"
      />
    </div>
  );
}