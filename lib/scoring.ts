import type { InterviewReport, ScoringDimension } from "@/types";
import { SCORING_DIMENSIONS } from "@/config/scoring-dimensions";

export function computeWeightedScore(dimensions: ScoringDimension[]): number {
  if (dimensions.length === 0) return 0;
  const total = dimensions.reduce((sum, d) => sum + d.score * d.weight, 0);
  const totalWeight = dimensions.reduce((sum, d) => sum + d.weight, 0);
  return totalWeight > 0 ? Math.round(total / totalWeight) : 0;
}

export function getVerdict(score: number): string {
  if (score >= 90) return "Outstanding";
  if (score >= 75) return "Strong";
  if (score >= 60) return "Promising";
  if (score >= 40) return "Needs Work";
  return "Not Ready";
}

export function validateReport(report: unknown): report is InterviewReport {
  if (!report || typeof report !== "object") return false;
  const r = report as Record<string, unknown>;
  return (
    typeof r.overallScore === "number" &&
    Array.isArray(r.dimensions) &&
    Array.isArray(r.strengths) &&
    Array.isArray(r.weaknesses) &&
    typeof r.summary === "string" &&
    typeof r.recommendation === "string"
  );
}

export function normalizeReport(raw: Partial<InterviewReport>): InterviewReport {
  const dimensions = SCORING_DIMENSIONS.map((def) => {
    const found = raw.dimensions?.find((d) => d.id === def.id);
    return {
      ...def,
      score: clamp(found?.score ?? 50, 0, 100),
      feedback: found?.feedback ?? "No specific feedback for this dimension.",
    };
  });

  const overallScore =
    typeof raw.overallScore === "number"
      ? clamp(raw.overallScore, 0, 100)
      : computeWeightedScore(dimensions);

  return {
    overallScore,
    overallVerdict: raw.overallVerdict || getVerdict(overallScore),
    dimensions,
    strengths: raw.strengths ?? [],
    weaknesses: raw.weaknesses ?? [],
    summary: raw.summary ?? "Unable to generate summary.",
    recommendation: raw.recommendation ?? "No recommendation available.",
    generatedAt: raw.generatedAt ?? Date.now(),
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}