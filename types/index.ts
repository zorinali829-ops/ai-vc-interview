export type PersonaId = "yc" | "sequoia" | "deeptech" | "conservative";

export type ProviderId =
  | "openai"
  | "gemini"
  | "anthropic"
  | "deepseek"
  | "moonshot"
  | "zhipu"
  | "qwen"
  | "doubao"
  | "custom";

export interface PersonaDefinition {
  id: PersonaId;
  name: string;
  description: string;
  focusAreas: string[];
  systemPrompt: string;
  openingPrompt: string;
  scoringPrompt: string;
}

export interface AIConfig {
  provider: ProviderId;
  baseUrl: string;
  model: string;
  apiKey: string;
  headers?: Record<string, string>;
}

export interface StartupDetails {
  name: string;
  description: string;
  traction: string;
  industry: string;
}

export interface TranscriptItem {
  speaker: "user" | "ai" | "system";
  text: string;
  time: number;
}

export type InterviewPhase =
  | "idle"
  | "opening"
  | "in-progress"
  | "ending"
  | "scoring"
  | "completed"
  | "error";

export interface InterviewState {
  phase: InterviewPhase;
  startupDetails: StartupDetails | null;
  persona: PersonaId | null;
  aiConfig: AIConfig | null;
  transcript: TranscriptItem[];
  exchangeCount: number;
  report: InterviewReport | null;
  error: string | null;
}

export interface ScoringDimension {
  id: string;
  name: string;
  score: number;
  weight: number;
  feedback: string;
}

export interface InterviewReport {
  overallScore: number;
  overallVerdict: string;
  dimensions: ScoringDimension[];
  strengths: string[];
  weaknesses: string[];
  summary: string;
  recommendation: string;
  generatedAt: number;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}