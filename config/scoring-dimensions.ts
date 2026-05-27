import type { ScoringDimension } from "@/types";

export const SCORING_DIMENSIONS: Omit<ScoringDimension, "score" | "feedback">[] = [
  { id: "clarity",   name: "Clarity of Vision",    weight: 0.20 },
  { id: "market",    name: "Market Opportunity",    weight: 0.20 },
  { id: "traction",  name: "Traction & Metrics",    weight: 0.15 },
  { id: "moat",      name: "Defensibility & Moat",  weight: 0.15 },
  { id: "team",      name: "Team & Execution",      weight: 0.15 },
  { id: "narrative", name: "Story & Communication", weight: 0.15 },
];