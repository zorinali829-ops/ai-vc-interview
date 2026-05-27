import { NextRequest, NextResponse } from "next/server";
import { PERSONAS } from "@/config/personas";
import { SCORING_DIMENSIONS } from "@/config/scoring-dimensions";
import { INTERVIEW_CONFIG } from "@/config/interview";
import { callAI } from "@/lib/ai-client";
import { normalizeReport } from "@/lib/scoring";
import type { ChatMessage, InterviewReport, PersonaId, ProviderId } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, persona, messages, startupDetails, config } = body;

    if (!action || !persona || !startupDetails || !config) {
      return NextResponse.json(
        { error: "Missing required fields: action, persona, startupDetails, config" },
        { status: 400 }
      );
    }

    const personaDef = PERSONAS[persona as PersonaId];
    if (!personaDef) {
      return NextResponse.json({ error: `Unknown persona: ${persona}` }, { status: 400 });
    }

    if (!Array.isArray(messages)) {
      return NextResponse.json({ error: "messages must be an array" }, { status: 400 });
    }
    if (messages.length > 200) {
      return NextResponse.json({ error: "Too many messages" }, { status: 400 });
    }

    // Use client-provided key, fall back to server env
    const apiKey = (config.apiKey || "").trim() || process.env.AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "No API key provided. Enter your key in settings or set AI_API_KEY in .env.local" },
        { status: 401 }
      );
    }

    const provider: ProviderId = config.provider || "openai";
    const baseUrl = config.baseUrl || process.env.AI_BASE_URL || "https://api.openai.com/v1";
    const model = config.model || process.env.AI_MODEL || "gpt-4o-mini";
    const headers = config.headers || {};

    const contextBlock = `Startup: ${startupDetails.name}\nIndustry: ${startupDetails.industry}\nDescription: ${startupDetails.description}\nTraction: ${startupDetails.traction || "Not provided"}`;

    switch (action) {
      case "opening": {
        const openingMessages: ChatMessage[] = [
          { role: "system", content: personaDef.systemPrompt },
          { role: "user", content: `${personaDef.openingPrompt}\n\n${contextBlock}` },
        ];
        const content = await callAIWithTimeout({
          provider, baseUrl, apiKey, model, messages: openingMessages, headers,
        });
        return NextResponse.json({ type: "opening", content });
      }

      case "chat": {
        const conversation = messages
          .map((m: ChatMessage) => `${m.role}: ${m.content}`)
          .join("\n");

        const chatMessages: ChatMessage[] = [
          { role: "system", content: `${personaDef.systemPrompt}\n\nIf the conversation has reached a natural conclusion (10+ exchanges) or the founder seems done, end your response with [END_INTERVIEW]. Otherwise, ask ONE sharp follow-up question. Keep questions under 20 words.` },
          { role: "user", content: `${contextBlock}\n\nConversation so far:\n${conversation}\n\nAsk your next question (or end with [END_INTERVIEW] if appropriate).` },
        ];
        const content = await callAIWithTimeout({
          provider, baseUrl, apiKey, model, messages: chatMessages, headers,
        });
        return NextResponse.json({ type: "chat", content });
      }

      case "scoring": {
        const transcript = messages
          .map((m: ChatMessage) => `${m.role}: ${m.content}`)
          .join("\n");

        const dimensionList = SCORING_DIMENSIONS.map(
          (d) => `"${d.id}" (${d.name}, weight: ${d.weight})`
        ).join(", ");

        const scoringMessages: ChatMessage[] = [
          {
            role: "system",
            content: `${personaDef.scoringPrompt}\n\nYou must output a valid JSON object that strictly matches this schema:\n{\n  "overallScore": number (0-100),\n  "overallVerdict": string ("Outstanding" | "Strong" | "Promising" | "Needs Work" | "Not Ready"),\n  "dimensions": [\n    { "id": string, "name": string, "score": number (0-100), "weight": number, "feedback": string }\n  ],\n  "strengths": string[] (2-4 items),\n  "weaknesses": string[] (2-4 items),\n  "summary": string (1-2 paragraphs),\n  "recommendation": string (would you invest? VC voice)\n}\n\nRequired dimensions: ${dimensionList}\n\nOutput ONLY the JSON object, no markdown, no code fences, no extra text.`,
          },
          { role: "user", content: `Evaluate this fundraising interview:\n\n${contextBlock}\n\nFull transcript:\n${transcript}` },
        ];

        const content = await callAIWithTimeout({
          provider, baseUrl, apiKey, model, messages: scoringMessages, headers,
        });

        let report: InterviewReport;
        try {
          let jsonStr = content.trim();
          if (jsonStr.startsWith("```")) {
            jsonStr = jsonStr.replace(/^```[a-z]*\n?/, "").replace(/\n?```$/, "");
          }
          const parsed = JSON.parse(jsonStr);
          report = normalizeReport(parsed);
        } catch {
          report = normalizeReport({
            summary: content,
            strengths: [],
            weaknesses: [],
            overallScore: 50,
            overallVerdict: "Needs Work",
            dimensions: [],
          });
        }

        return NextResponse.json({ type: "scoring", report });
      }

      default:
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
    }
  } catch (err: any) {
    console.error("Interview API error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}

async function callAIWithTimeout(
  params: Parameters<typeof callAI>[0]
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), INTERVIEW_CONFIG.AI_TIMEOUT_MS);
  try {
    return await callAI({ ...params, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}