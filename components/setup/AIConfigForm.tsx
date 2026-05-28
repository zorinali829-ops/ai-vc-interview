"use client";

import { useState, memo } from "react";
import { ChevronDown } from "lucide-react";
import type { AIConfig, ProviderId } from "@/types";
import { PROVIDERS, getProvider } from "@/config/providers";

interface Props {
  config: AIConfig;
  onChange: (config: AIConfig) => void;
}

const AIConfigForm = memo(function AIConfigForm({ config, onChange }: Props) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const provider = getProvider(config.provider);

  const selectProvider = (id: ProviderId) => {
    const p = getProvider(id);
    onChange({
      ...config,
      provider: id,
      baseUrl: p.baseUrl,
      model: p.defaultModel || config.model,
    });
    setShowDropdown(false);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white/80">AI Configuration</h2>

      {/* Provider selector */}
      <div>
        <div className="text-sm text-white/50 mb-2">AI Provider</div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowDropdown(!showDropdown)}
            className="w-full bg-black border border-white/10 rounded-xl p-4 flex items-center justify-between text-white hover:border-teal-500/50 focus:outline-none transition"
          >
            <span>{provider.name}</span>
            <ChevronDown className={`w-4 h-4 text-white/40 transition ${showDropdown ? "rotate-180" : ""}`} />
          </button>

          {showDropdown && (
            <div className="absolute z-20 top-full mt-1 w-full bg-zinc-900 border border-white/10 rounded-xl overflow-hidden shadow-2xl max-h-64 overflow-y-auto">
              {PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectProvider(p.id)}
                  className={`w-full text-left px-4 py-3 text-sm hover:bg-white/10 transition ${
                    config.provider === p.id ? "text-teal-400 bg-teal-500/10" : "text-white/70"
                  }`}
                >
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-white/30 mt-0.5">
                    {p.isOpenAICompat ? "OpenAI Compatible" : p.id === "gemini" ? "Gemini API" : "Anthropic Messages API"}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* API Key (shown for all providers — user enters their own key) */}
      <div>
        <div className="text-sm text-white/50 mb-2">API Key</div>
        <input
          type="password"
          value={config.apiKey}
          onChange={(e) => onChange({ ...config, apiKey: e.target.value })}
          placeholder="sk-..."
          className="w-full bg-black border border-white/10 rounded-xl p-4 text-white placeholder:text-white/30 focus:border-teal-500/50 focus:outline-none transition"
        />
      </div>

      {/* Endpoint */}
      <div>
        <div className="text-sm text-white/50 mb-2">Endpoint</div>
        <input
          value={config.baseUrl}
          onChange={(e) => onChange({ ...config, baseUrl: e.target.value })}
          placeholder={provider.baseUrl || "https://api.openai.com/v1"}
          className="w-full bg-black border border-white/10 rounded-xl p-4 text-white placeholder:text-white/30 focus:border-teal-500/50 focus:outline-none transition"
        />
      </div>

      {/* Model */}
      <div>
        <div className="text-sm text-white/50 mb-2">Model</div>
        {provider.models.length > 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {provider.models.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChange({ ...config, model: m })}
                className={`text-left px-3 py-2 rounded-lg text-xs border transition ${
                  config.model === m
                    ? "border-teal-500 bg-teal-500/10 text-teal-300"
                    : "border-white/10 text-white/50 hover:border-white/30"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        ) : null}
        <input
          value={config.model}
          onChange={(e) => onChange({ ...config, model: e.target.value })}
          placeholder="Model name"
          className={`w-full bg-black border border-white/10 rounded-xl p-4 text-white placeholder:text-white/30 focus:border-teal-500/50 focus:outline-none transition ${provider.models.length > 0 ? "mt-2" : ""}`}
        />
      </div>

      {/* Advanced toggle */}
      <button
        type="button"
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="text-sm text-white/40 hover:text-white/70 transition"
      >
        {showAdvanced ? "Hide" : "Show"} advanced options
      </button>

      {showAdvanced && (
        <div>
          <div className="text-sm text-white/50 mb-2">Custom Headers (JSON object)</div>
          <textarea
            value={config.headers ? JSON.stringify(config.headers, null, 2) : ""}
            onChange={(e) => {
              try {
                const parsed = e.target.value ? JSON.parse(e.target.value) : {};
                onChange({ ...config, headers: parsed });
              } catch {}
            }}
            placeholder='{"X-Custom-Header": "value"}'
            className="w-full bg-black border border-white/10 rounded-xl p-4 h-24 text-white placeholder:text-white/30 focus:border-teal-500/50 focus:outline-none transition resize-none font-mono text-sm"
          />
        </div>
      )}
    </div>
  );
});

export default AIConfigForm;