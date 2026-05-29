"use client";

import { memo } from "react";

interface Props {
  details: { name: string; description: string; traction: string; industry: string };
  onChange: (details: Props["details"]) => void;
  error?: string | null;
}

const StartupDetailsForm = memo(function StartupDetailsForm({ details, onChange, error }: Props) {
  const update = (field: string, value: string) => onChange({ ...details, [field]: value });

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-white/80">你的创业项目</h2>

      <input
        placeholder="创业公司名称 *"
        value={details.name}
        onChange={(e) => update("name", e.target.value)}
        className="w-full bg-black border border-white/10 rounded-xl p-4 text-white placeholder:text-white/30 focus:border-teal-500/50 focus:outline-none transition"
      />

      <input
        placeholder="行业 *"
        value={details.industry}
        onChange={(e) => update("industry", e.target.value)}
        className="w-full bg-black border border-white/10 rounded-xl p-4 text-white placeholder:text-white/30 focus:border-teal-500/50 focus:outline-none transition"
      />

      <textarea
        placeholder="你的创业项目是做什么的？ *"
        value={details.description}
        onChange={(e) => update("description", e.target.value)}
        className="w-full bg-black border border-white/10 rounded-xl p-4 h-32 text-white placeholder:text-white/30 focus:border-teal-500/50 focus:outline-none transition resize-none"
      />

      <textarea
        placeholder="增长数据 / 指标（选填）"
        value={details.traction}
        onChange={(e) => update("traction", e.target.value)}
        className="w-full bg-black border border-white/10 rounded-xl p-4 h-24 text-white placeholder:text-white/30 focus:border-teal-500/50 focus:outline-none transition resize-none"
      />

      {error && <p className="text-red-400 text-sm">{error}</p>}
    </div>
  );
});

export default StartupDetailsForm;