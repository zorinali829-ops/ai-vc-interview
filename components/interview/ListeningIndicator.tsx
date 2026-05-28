"use client";

import { motion } from "framer-motion";

interface Props {
  interimText: string;
  accumulatedText: string;
  isListening: boolean;
}

export default function ListeningIndicator({ interimText, accumulatedText, isListening }: Props) {
  if (!isListening) {
    return (
      <div className="text-center text-white/30 text-sm py-2">
        Microphone off
      </div>
    );
  }

  const displayText = accumulatedText + (interimText ? " " + interimText : "");

  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <div className="flex items-center gap-2">
        <motion.div
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-3 h-3 rounded-full bg-red-500"
        />
        <span className="text-xs text-white/40 uppercase tracking-wider">Listening</span>
      </div>
      {displayText && (
        <motion.p
          key={displayText}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-white/80 text-sm max-w-lg text-center px-4 py-2 bg-white/5 rounded-xl border border-white/10"
        >
          {displayText}
        </motion.p>
      )}
    </div>
  );
}