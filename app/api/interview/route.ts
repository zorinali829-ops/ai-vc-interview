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
          { role: "system", content: `${personaDef.systemPrompt}\n\n如果对话已经达到自然结束点（10轮以上）或创始人似乎已经回答完毕，在回复末尾加上 [END_INTERVIEW]。否则，只问一个犀利的追问问题。` },
          { role: "user", content: `${contextBlock}\n\n对话记录:\n${conversation}\n\n问你的下一个问题（如果合适的话，用 [END_INTERVIEW] 结束）。` },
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
          (d) => `"${d.id}" (${d.name}, 权重: ${d.weight})`
        ).join(", ");

        const scoringMessages: ChatMessage[] = [
          {
            role: "system",
            content: `${personaDef.scoringPrompt}\n\n你必须输出一个严格匹配以下 schema 的合法 JSON 对象:\n{\n  "overallScore": number (0-100),\n  "overallVerdict": string ("优秀" | "强" | "有潜力" | "需要努力" | "尚未准备好"),\n  "dimensions": [\n    { "id": string, "name": string, "score": number (0-100), "weight": number, "feedback": string }\n  ],\n  "strengths": string[] (2-4 项),\n  "weaknesses": string[] (2-4 项),\n  "summary": string (1-2 段),\n  "recommendation": string (你会投资吗? 用投资人语气)\n}\n\n需要的维度: ${dimensionList}\n\n只输出 JSON 对象，不要 markdown，不要代码块，不要额外文字。`,
          },
          { role: "user", content: `评估这场融资面试:\n\n${contextBlock}\n\n完整对话记录:\n${transcript}` },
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