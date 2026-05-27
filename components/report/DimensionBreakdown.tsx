"use client";

import { motion } from "framer-motion";
import type { ScoringDimension } from "@/types";

interface Props {
  dimensions: ScoringDimension[];
}

function getBarColor(score: number) {
  if (score >= 75) return "bg-teal-500";
  if (score >= 60) return "bg-yellow-500";
  if (score >= 40) return "bg-orange-500";
  return "bg-red-500";
}

export default function DimensionBreakdown({ dimensions }: Props) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white/80">Dimension Breakdown</h3>
      <div className="grid gap-3">
        {dimensions.map((dim, i) => (
          <motion.div
            key={dim.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1 + i * 0.1 }}
            className="bg-white/5 border border-white/10 rounded-xl p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <div>
                <span className="text-sm font-medium">{dim.name}</span>
                <span className="text-xs text-white/30 ml-2">(weight: {Math.round(dim.weight * 100)}%)</span>
              </div>
              <span className="text-sm font-bold">{dim.score}/100</span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${dim.score}%` }}
                transition={{ duration: 0.8, delay: 1.2 + i * 0.1, ease: "easeOut" }}
                className={`h-full rounded-full ${getBarColor(dim.score)}`}
              />
            </div>
            <p className="text-xs text-white/40 mt-2">{dim.feedback}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}