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

export interface ProviderPreset {
  id: ProviderId;
  name: string;
  baseUrl: string;
  models: string[];
  defaultModel: string;
  authType: "bearer" | "api-key-header" | "query-key" | "anthropic";
  authHeader: string;   // Header name or "query" for URL param
  isOpenAICompat: boolean;
  // For non-OpenAI-compat providers: how to build the request
  requestTransform?: "gemini" | "anthropic";
}

export const PROVIDERS: ProviderPreset[] = [
  {
    id: "openai",
    name: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    models: ["gpt-4.1", "gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "o4-mini"],
    defaultModel: "gpt-4o-mini",
    authType: "bearer",
    authHeader: "Authorization",
    isOpenAICompat: true,
  },
  {
    id: "gemini",
    name: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta",
    models: ["gemini-2.5-pro", "gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.0-flash-lite"],
    defaultModel: "gemini-2.5-flash",
    authType: "query-key",
    authHeader: "query",
    isOpenAICompat: false,
    requestTransform: "gemini",
  },
  {
    id: "anthropic",
    name: "Anthropic Claude",
    baseUrl: "https://api.anthropic.com/v1",
    models: ["claude-opus-4-7", "claude-sonnet-4-6", "claude-haiku-4-5"],
    defaultModel: "claude-sonnet-4-6",
    authType: "anthropic",
    authHeader: "x-api-key",
    isOpenAICompat: false,
    requestTransform: "anthropic",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    models: ["deepseek-chat", "deepseek-reasoner"],
    defaultModel: "deepseek-chat",
    authType: "bearer",
    authHeader: "Authorization",
    isOpenAICompat: true,
  },
  {
    id: "moonshot",
    name: "Moonshot (Kimi)",
    baseUrl: "https://api.moonshot.cn/v1",
    models: ["moonshot-v1-8k", "moonshot-v1-32k", "moonshot-v1-128k"],
    defaultModel: "moonshot-v1-32k",
    authType: "bearer",
    authHeader: "Authorization",
    isOpenAICompat: true,
  },
  {
    id: "zhipu",
    name: "智谱 GLM",
    baseUrl: "https://open.bigmodel.cn/api/paas/v4",
    models: ["glm-4-plus", "glm-4-flash", "glm-4-air", "glm-4-long"],
    defaultModel: "glm-4-flash",
    authType: "bearer",
    authHeader: "Authorization",
    isOpenAICompat: true,
  },
  {
    id: "qwen",
    name: "通义千问",
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    models: ["qwen-plus", "qwen-max", "qwen-turbo", "qwq-plus"],
    defaultModel: "qwen-plus",
    authType: "bearer",
    authHeader: "Authorization",
    isOpenAICompat: true,
  },
  {
    id: "doubao",
    name: "豆包 (火山引擎)",
    baseUrl: "https://ark.cn-beijing.volces.com/api/v3",
    models: ["doubao-pro-32k", "doubao-lite-32k", "deepseek-r1", "deepseek-v3"],
    defaultModel: "doubao-pro-32k",
    authType: "bearer",
    authHeader: "Authorization",
    isOpenAICompat: true,
  },
  {
    id: "custom",
    name: "Custom OpenAI Compatible",
    baseUrl: "",
    models: [],
    defaultModel: "",
    authType: "bearer",
    authHeader: "Authorization",
    isOpenAICompat: true,
  },
];

export function getProvider(id: ProviderId): ProviderPreset {
  return PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[PROVIDERS.length - 1];
}