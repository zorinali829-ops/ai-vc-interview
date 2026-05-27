import type { ProviderId } from "@/types";

export interface AIRequest {
  provider: ProviderId;
  baseUrl: string;
  apiKey: string;
  model: string;
  messages: { role: string; content: string }[];
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export async function callAI(req: AIRequest): Promise<string> {
  switch (req.provider) {
    case "gemini":
      return callGemini(req);
    case "anthropic":
      return callAnthropic(req);
    default:
      return callOpenAICompat(req);
  }
}

async function callOpenAICompat(req: AIRequest): Promise<string> {
  const res = await fetch(
    `${req.baseUrl.replace(/\/$/, "")}/chat/completions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${req.apiKey}`,
        ...(req.headers || {}),
      },
      body: JSON.stringify({
        model: req.model,
        messages: req.messages,
        temperature: 0.7,
        stream: false,
      }),
      signal: req.signal,
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`AI API error ${res.status}: ${text.slice(0, 500)}`);
  }

  const data = await res.json();
  return data?.choices?.[0]?.message?.content || "";
}

async function callGemini(req: AIRequest): Promise<string> {
  // Separate system prompt from user/assistant messages
  let systemInstruction = "";
  const contents: any[] = [];

  for (const m of req.messages) {
    if (m.role === "system") {
      systemInstruction = m.content;
    } else {
      contents.push({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      });
    }
  }

  if (contents.length === 0) {
    contents.push({ role: "user", parts: [{ text: "Hello" }] });
  }

  const body: any = {
    contents,
    generationConfig: { temperature: 0.7 },
  };
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  const res = await fetch(
    `${req.baseUrl.replace(/\/$/, "")}/models/${req.model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": req.apiKey,
        ...(req.headers || {}),
      },
      body: JSON.stringify(body),
      signal: req.signal,
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gemini API error ${res.status}: ${text.slice(0, 500)}`);
  }

  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

async function callAnthropic(req: AIRequest): Promise<string> {
  // Separate system prompt
  let systemContent: string | undefined;
  const messages: any[] = [];

  for (const m of req.messages) {
    if (m.role === "system") {
      systemContent = m.content;
    } else {
      messages.push({
        role: m.role === "assistant" ? "assistant" : "user",
        content: [{ type: "text", text: m.content }],
      });
    }
  }

  const body: any = {
    model: req.model,
    max_tokens: 1024,
    messages,
    ...(systemContent ? { system: systemContent } : {}),
  };

  const res = await fetch(`${req.baseUrl.replace(/\/$/, "")}/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": req.apiKey,
      "anthropic-version": "2023-06-01",
      ...(req.headers || {}),
    },
    body: JSON.stringify(body),
    signal: req.signal,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Anthropic API error ${res.status}: ${text.slice(0, 500)}`);
  }

  const data = await res.json();
  const textBlocks = data?.content?.filter((c: any) => c.type === "text") || [];
  return textBlocks.map((c: any) => c.text).join("\n") || "";
}