import type { StartupDetails, AIConfig } from "@/types";

export function validateStartupDetails(d: StartupDetails): string | null {
  if (!d.name.trim()) return "Startup name is required.";
  if (d.name.length > 100) return "Startup name is too long (max 100 chars).";
  if (!d.description.trim()) return "Description is required.";
  if (d.description.length < 10) return "Description is too short (min 10 chars).";
  if (d.description.length > 2000) return "Description is too long (max 2000 chars).";
  if (!d.industry.trim()) return "Industry is required.";
  if (d.traction.length > 2000) return "Traction is too long (max 2000 chars).";
  return null;
}

export function validateAIConfig(c: AIConfig): string | null {
  if (!c.baseUrl.trim()) return "API endpoint is required.";
  if (!c.model.trim()) return "Model name is required.";
  if (!c.apiKey.trim()) return "API key is required.";
  try {
    new URL(c.baseUrl);
  } catch {
    return "Invalid API endpoint URL.";
  }
  return null;
}