import type { ScoringDimension } from "@/types";

export const SCORING_DIMENSIONS: Omit<ScoringDimension, "score" | "feedback">[] = [
  { id: "clarity",   name: "愿景清晰度",      weight: 0.20 },
  { id: "market",    name: "市场机会",          weight: 0.20 },
  { id: "traction",  name: "增长与指标",        weight: 0.15 },
  { id: "moat",      name: "护城河与防御性",    weight: 0.15 },
  { id: "team",      name: "团队与执行力",      weight: 0.15 },
  { id: "narrative", name: "故事与沟通能力",    weight: 0.15 },
];