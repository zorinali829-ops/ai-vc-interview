"use client";

import { ArrowRight } from "lucide-react";

interface Props {
  disabled: boolean;
  onClick: () => void;
}

export default function StartButton({ disabled, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full py-5 rounded-2xl bg-gradient-to-r from-teal-500 to-indigo-500 font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed hover:from-teal-400 hover:to-indigo-400 transition-all"
    >
      Start Fundraising Interview
      <ArrowRight className="w-5 h-5" />
    </button>
  );
}