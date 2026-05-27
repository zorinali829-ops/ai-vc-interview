"use client";

import { motion, AnimatePresence } from "framer-motion";

interface Props {
  question: string;
  isNew: boolean;
}

export default function QuestionOverlay({ question, isNew }: Props) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={question}
        initial={isNew ? { opacity: 0, y: 10 } : { opacity: 1 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-6"
      >
        <div className="text-xs text-white/40 mb-2 uppercase tracking-widest">Investor asks</div>
        <p className="text-2xl md:text-3xl font-bold max-w-2xl mx-auto leading-relaxed">
          {question}
        </p>
      </motion.div>
    </AnimatePresence>
  );
}