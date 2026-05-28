"use client";

import { createContext, useContext, useCallback, useMemo, useState, useEffect, useRef } from "react";
import { INTERVIEW_CONFIG } from "@/config/interview";
import type {
  InterviewState,
  InterviewPhase,
  InterviewReport,
  StartupDetails,
  PersonaId,
  AIConfig,
  TranscriptItem,
} from "@/types";

const STATE_KEY = "ventureai-interview-state";

interface InterviewContextType {
  phase: InterviewPhase;
  transcript: TranscriptItem[];
  startupDetails: StartupDetails | null;
  persona: PersonaId | null;
  aiConfig: AIConfig | null;
  report: InterviewReport | null;
  exchangeCount: number;
  error: string | null;
  transition: (phase: InterviewPhase) => void;
  setError: (error: string) => void;
  startInterview: (d: StartupDetails, p: PersonaId, c: AIConfig) => void;
  endInterview: () => void;
  addTranscriptItem: (speaker: TranscriptItem["speaker"], text: string) => void;
  incrementExchange: () => void;
  setReport: (report: InterviewReport) => void;
  resetInterview: () => void;
}

const InterviewContext = createContext<InterviewContextType | null>(null);

const initialState: InterviewState = {
  phase: "idle",
  startupDetails: null,
  persona: null,
  aiConfig: null,
  transcript: [],
  exchangeCount: 0,
  report: null,
  error: null,
};

function loadState(): Partial<InterviewState> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveState(state: InterviewState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STATE_KEY, JSON.stringify({
      phase: state.phase,
      startupDetails: state.startupDetails,
      persona: state.persona,
      aiConfig: state.aiConfig,
      exchangeCount: state.exchangeCount,
      report: state.report,
      transcript: state.transcript,
    }));
  } catch {}
}

function clearState() {
  if (typeof window === "undefined") return;
  try { window.localStorage.removeItem(STATE_KEY); } catch {}
}

export function InterviewProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<InterviewState>(initialState);
  const hydrated = useRef(false);

  // Hydrate once
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    const saved = loadState();
    if (saved && saved.phase && saved.phase !== "completed" && saved.phase !== "idle") {
      setState((prev) => ({
        ...prev,
        phase: saved.phase ?? "idle",
        startupDetails: saved.startupDetails ?? null,
        persona: saved.persona ?? null,
        aiConfig: saved.aiConfig ?? null,
        exchangeCount: saved.exchangeCount ?? 0,
        report: saved.report ?? null,
        transcript: saved.transcript ?? [],
      }));
    }
  }, []);

  // Persist on phase/transcript changes
  useEffect(() => {
    saveState(state);
  }, [state.phase, state.exchangeCount, state.transcript.length, state.report]);

  const transition = useCallback((phase: InterviewPhase) => {
    setState((prev) => ({ ...prev, phase, error: null }));
  }, []);

  const setError = useCallback((error: string) => {
    setState((prev) => ({ ...prev, phase: "error", error }));
  }, []);

  const startInterview = useCallback((startupDetails: StartupDetails, persona: PersonaId, aiConfig: AIConfig) => {
    setState((prev) => ({
      ...prev,
      phase: "opening",
      startupDetails,
      persona,
      aiConfig,
      exchangeCount: 0,
      transcript: [],
      report: null,
      error: null,
    }));
  }, []);

  const endInterview = useCallback(() => {
    setState((prev) => ({ ...prev, phase: "ending" }));
  }, []);

  const addTranscriptItem = useCallback((speaker: TranscriptItem["speaker"], text: string) => {
    setState((prev) => ({
      ...prev,
      transcript: [...prev.transcript, { speaker, text, time: Date.now() }],
    }));
  }, []);

  const incrementExchange = useCallback(() => {
    setState((prev) => {
      const next = prev.exchangeCount + 1;
      if (next >= INTERVIEW_CONFIG.MAX_EXCHANGES && prev.phase === "in-progress") {
        return { ...prev, exchangeCount: next, phase: "ending" as InterviewPhase };
      }
      return { ...prev, exchangeCount: next };
    });
  }, []);

  const setReport = useCallback((report: InterviewReport) => {
    setState((prev) => ({ ...prev, report, phase: "completed" as InterviewPhase }));
    clearState();
  }, []);

  const resetInterview = useCallback(() => {
    setState(initialState);
    clearState();
  }, []);

  return (
    <InterviewContext.Provider
      value={useMemo(() => ({
        phase: state.phase,
        transcript: state.transcript,
        startupDetails: state.startupDetails,
        persona: state.persona,
        aiConfig: state.aiConfig,
        report: state.report,
        exchangeCount: state.exchangeCount,
        error: state.error,
        transition,
        setError,
        startInterview,
        endInterview,
        addTranscriptItem,
        incrementExchange,
        setReport,
        resetInterview,
      }), [
        state.phase, state.transcript, state.startupDetails, state.persona,
        state.aiConfig, state.report, state.exchangeCount, state.error,
        transition, setError, startInterview, endInterview,
        addTranscriptItem, incrementExchange, setReport, resetInterview,
      ])}
    >
      {children}
    </InterviewContext.Provider>
  );
}

export function useInterviewContext() {
  const ctx = useContext(InterviewContext);
  if (!ctx) throw new Error("useInterviewContext must be used within InterviewProvider");
  return ctx;
}

// Re-export as useInterview for backward compatibility
export { useInterviewContext as useInterview };