"use client";

import type { PersonaId } from "@/types";
import { PERSONAS } from "@/config/personas";

interface Props {
  selected: PersonaId;
  onSelect: (id: PersonaId) => void;
}

export default function PersonaSelector({ selected, onSelect }: Props) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white/80">Investor Persona</h2>

      <div className="grid grid-cols-2 gap-3">
        {Object.values(PERSONAS).map((p) => (
          <button
            key={p.id}
            onClick={() => onSelect(p.id)}
            className={`text-left p-4 rounded-2xl border transition-all ${
              selected === p.id
                ? "border-teal-500 bg-teal-500/10"
                : "border-white/10 hover:border-white/30"
            }`}
          >
            <div className="font-semibold text-sm">{p.name}</div>
            <div className="text-xs text-white/50 mt-1">{p.description}</div>
            <div className="flex flex-wrap gap-1 mt-2">
              {p.focusAreas.slice(0, 3).map((f) => (
                <span key={f} className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] text-white/40">
                  {f}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}