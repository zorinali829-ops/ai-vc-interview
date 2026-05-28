"use client";

import StartupDetailsForm from "./StartupDetailsForm";
import AIConfigForm from "./AIConfigForm";
import PersonaSelector from "./PersonaSelector";
import StartButton from "./StartButton";
import type { StartupDetails, AIConfig as AIConfigType, PersonaId } from "@/types";

interface Props {
  details: StartupDetails;
  setDetails: (d: StartupDetails) => void;
  aiConfig: AIConfigType;
  setAIConfig: (c: AIConfigType) => void;
  persona: PersonaId;
  setPersona: (p: PersonaId) => void;
  onStart: () => void;
  error: string | null;
}

export default function SetupWizard({ details, setDetails, aiConfig, setAIConfig, persona, setPersona, onStart, error }: Props) {
  const isValid = details.name.trim() && details.industry.trim() && details.description.trim().length >= 10
    && aiConfig.apiKey.trim() && aiConfig.model.trim() && aiConfig.baseUrl.trim();

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-8">
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <h1 className="text-6xl font-bold">VentureAI</h1>
            <p className="text-white/50 mt-4 text-lg">AI fundraising interview simulator</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
            <StartupDetailsForm details={details} onChange={setDetails} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
            <AIConfigForm config={aiConfig} onChange={setAIConfig} />
          </div>

          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
            <PersonaSelector selected={persona} onSelect={setPersona} />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm">
              {error}
            </div>
          )}

          <StartButton disabled={!isValid} onClick={onStart} />
        </div>
      </div>
    </div>
  );
}