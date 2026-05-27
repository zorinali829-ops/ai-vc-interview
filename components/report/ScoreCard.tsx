"use client";

import { motion } from "framer-motion";

interface Props {
  score: number;
  verdict: string;
}

function getColor(score: number) {
  if (score >= 90) return { stroke: "#34d399", text: "#34d399", bg: "rgba(52,211,153,0.1)" };
  if (score >= 75) return { stroke: "#2dd4bf", text: "#2dd4bf", bg: "rgba(45,212,191,0.1)" };
  if (score >= 60) return { stroke: "#fbbf24", text: "#fbbf24", bg: "rgba(251,191,36,0.1)" };
  if (score >= 40) return { stroke: "#fb923c", text: "#fb923c", bg: "rgba(251,146,60,0.1)" };
  return { stroke: "#f87171", text: "#f87171", bg: "rgba(248,113,113,0.1)" };
}

export default function ScoreCard({ score, verdict }: Props) {
  const colors = getColor(score);
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
        className="relative w-36 h-36"
      >
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" stroke="rgba(255,255,255,0.06)" strokeWidth="8" fill="none" />
          <motion.circle
            cx="60" cy="60" r="54"
            stroke={colors.stroke}
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference, opacity: 0 }}
            animate={{ strokeDashoffset: offset, opacity: 1 }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.4 }}
          />
        </svg>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="absolute inset-0 flex flex-col items-center justify-center"
        >
          <span className="text-4xl font-bold" style={{ color: colors.text }}>
            {score}
          </span>
          <span className="text-xs text-white/30">/100</span>
        </motion.div>
      </motion.div>
      <motion.span
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="px-3 py-1 rounded-full text-sm font-medium"
        style={{ backgroundColor: colors.bg, color: colors.text }}
      >
        {verdict}
      </motion.span>
    </div>
  );
}