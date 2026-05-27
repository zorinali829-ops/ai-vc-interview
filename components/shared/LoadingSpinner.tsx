"use client";

import { Loader2 } from "lucide-react";

export default function LoadingSpinner({ text }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 p-12">
      <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
      {text && <p className="text-white/50 text-sm">{text}</p>}
    </div>
  );
}