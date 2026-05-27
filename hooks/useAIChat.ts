"use client";

import { useState, useCallback, useRef } from "react";
import { INTERVIEW_CONFIG } from "@/config/interview";
import type { AIConfig, StartupDetails, TranscriptItem, InterviewReport, PersonaId } from "@/types";

type AIAction = "opening" | "chat" | "scoring";

interface UseAIChatReturn {
  sendMessage: (action: AIAction, messages: TranscriptItem[]) => Promise<any>;
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

export function useAIChat(
  aiConfig: AIConfig | null,
  startupDetails: StartupDetails | null,
  persona: PersonaId | null
): UseAIChatReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastCallRef = useRef<{ action: AIAction; messages: TranscriptItem[] } | null>(null);

  const sendMessage = useCallback(
    async (action: AIAction, messages: TranscriptItem[]) => {
      if (!aiConfig || !startupDetails || !persona) {
        setError("Missing configuration");
        return null;
      }

      setIsLoading(true);
      setError(null);
      lastCallRef.current = { action, messages };

      let retries = 0;
      while (true) {
        try {
          const res = await fetch("/api/interview", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action,
              persona,
              config: {
                provider: aiConfig.provider,
                baseUrl: aiConfig.baseUrl,
                model: aiConfig.model,
                apiKey: aiConfig.apiKey,
                headers: aiConfig.headers,
              },
              startupDetails,
              messages: messages.map((m) => ({
                role: m.speaker === "user" ? "user" : m.speaker === "ai" ? "assistant" : "system",
                content: m.text,
              })),
            }),
          });

          if (!res.ok) {
            const body = await res.json().catch(() => ({}));
            throw new Error(body.error || `API error ${res.status}`);
          }

          const data = await res.json();
          setIsLoading(false);
          return data;
        } catch (err: any) {
          retries++;
          if (retries > INTERVIEW_CONFIG.MAX_RETRIES) {
            setError(err.message || "Request failed");
            setIsLoading(false);
            return null;
          }
          await new Promise((r) => setTimeout(r, INTERVIEW_CONFIG.RETRY_DELAY_MS * retries));
        }
      }
    },
    [aiConfig, startupDetails, persona]
  );

  const retry = useCallback(() => {
    if (lastCallRef.current) {
      sendMessage(lastCallRef.current.action, lastCallRef.current.messages);
    }
  }, [sendMessage]);

  return { sendMessage, isLoading, error, retry };
}