"use client";

import { motion } from "framer-motion";
import ScoreCard from "./ScoreCard";
import DimensionBreakdown from "./DimensionBreakdown";
import TranscriptReview from "./TranscriptReview";
import ActionButton from "./ActionButton";
import type { InterviewReport, TranscriptItem } from "@/types";

interface Props {
  report: InterviewReport;
  transcript: TranscriptItem[];
  onNewInterview: () => void;
}

export default function FeedbackReport({ report, transcript, onNewInterview }: Props) {
  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-8 max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold">Interview Report</h1>
        <p className="text-white/40 mt-2">AI-powered fundraising feedback</p>
      </motion.div>

      <div className="flex justify-center mb-10">
        <ScoreCard score={report.overallScore} verdict={report.overallVerdict} />
      </div>

      <DimensionBreakdown dimensions={report.dimensions} />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="mt-8 space-y-6"
      >
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <h4 className="text-sm font-semibold text-green-400 mb-2">Strengths</h4>
            <ul className="space-y-1.5">
              {report.strengths.map((s, i) => (
                <li key={i} className="text-sm text-white/60 flex gap-2">
                  <span className="text-green-400">+</span> {s}
                </li>
              ))}
              {report.strengths.length === 0 && (
                <li className="text-sm text-white/30">No specific strengths identified.</li>
              )}
            </ul>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <h4 className="text-sm font-semibold text-red-400 mb-2">Areas to Improve</h4>
            <ul className="space-y-1.5">
              {report.weaknesses.map((w, i) => (
                <li key={i} className="text-sm text-white/60 flex gap-2">
                  <span className="text-red-400">-</span> {w}
                </li>
              ))}
              {report.weaknesses.length === 0 && (
                <li className="text-sm text-white/30">No specific weaknesses identified.</li>
              )}
            </ul>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-5">
          <h4 className="text-sm font-semibold text-white/60 mb-2">Summary</h4>
          <p className="text-sm text-white/70 leading-relaxed">{report.summary}</p>
        </div>

        <div className="bg-teal-500/5 border border-teal-500/20 rounded-xl p-5">
          <h4 className="text-sm font-semibold text-teal-400 mb-2">Investment Verdict</h4>
          <p className="text-sm text-white/70 leading-relaxed italic">&ldquo;{report.recommendation}&rdquo;</p>
        </div>

        <TranscriptReview items={transcript} />

        <ActionButton onNewInterview={onNewInterview} />
      </motion.div>
    </div>
  );
}