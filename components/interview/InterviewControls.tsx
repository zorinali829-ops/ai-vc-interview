"use client";

import { Mic, MicOff, PhoneOff } from "lucide-react";

interface Props {
  isListening: boolean;
  onToggleMic: () => void;
  onEndInterview: () => void;
}

export default function InterviewControls({ isListening, onToggleMic, onEndInterview }: Props) {
  return (
    <div className="flex items-center justify-center gap-6 py-4">
      <button
        onClick={onToggleMic}
        className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
          isListening
            ? "bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30"
            : "bg-white/10 hover:bg-white/20"
        }`}
      >
        {isListening ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
      </button>

      <button
        onClick={onEndInterview}
        className="w-14 h-14 rounded-full bg-white/10 hover:bg-red-500/80 flex items-center justify-center transition-all"
        title="End interview"
      >
        <PhoneOff className="w-5 h-5" />
      </button>
    </div>
  );
}