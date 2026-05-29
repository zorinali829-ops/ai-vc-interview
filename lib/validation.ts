import type { StartupDetails, AIConfig } from "@/types";

export function validateStartupDetails(d: StartupDetails): string | null {
  if (!d.name.trim()) return "请填写创业公司名称。";
  if (d.name.length > 100) return "公司名称过长（最多100个字符）。";
  if (!d.description.trim()) return "请填写项目描述。";
  if (d.description.length < 10) return "项目描述太短（最少10个字符）。";
  if (d.description.length > 2000) return "项目描述过长（最多2000个字符）。";
  if (!d.industry.trim()) return "请填写所属行业。";
  if (d.traction.length > 2000) return "增长数据过长（最多2000个字符）。";
  return null;
}

export function validateAIConfig(c: AIConfig): string | null {
  if (!c.baseUrl.trim()) return "请填写 API 接口地址。";
  if (!c.model.trim()) return "请填写模型名称。";
  if (!c.apiKey.trim()) return "请填写 API 密钥。";
  try {
    new URL(c.baseUrl);
  } catch {
    return "API 接口地址格式无效。";
  }
  return null;
}