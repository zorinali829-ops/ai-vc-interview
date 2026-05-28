"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import SetupWizard from "@/components/setup/SetupWizard";
import AppShell from "@/components/layout/AppShell";
import { useInterview } from "@/hooks/useInterview";
import { validateStartupDetails, validateAIConfig } from "@/lib/validation";
import type { StartupDetails, AIConfig, PersonaId } from "@/types";

export default function SetupPage() {
  const router = useRouter();
  const { startInterview, error: interviewError } = useInterview();

  const [details, setDetails] = useState<StartupDetails>({
    name: "",
    description: "",
    traction: "",
    industry: "",
  });

  const [aiConfig, setAIConfig] = useState<AIConfig>({
    provider: "openai",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
    apiKey: "",
  });

  const [persona, setPersona] = useState<PersonaId>("yc");
  const [startupError, setStartupError] = useState<string | null>(null);

  const handleStart = useCallback(() => {
    const err = validateStartupDetails(details) || validateAIConfig(aiConfig);
    if (err) {
      setStartupError(err);
      return;
    }
    startInterview(details, persona, aiConfig);
    router.push("/room");
  }, [details, persona, aiConfig, startInterview, router]);

  return (
    <AppShell>
      <SetupWizard
        details={details}
        setDetails={setDetails}
        aiConfig={aiConfig}
        setAIConfig={setAIConfig}
        persona={persona}
        setPersona={setPersona}
        onStart={handleStart}
        error={startupError || interviewError}
      />
    </AppShell>
  );
}