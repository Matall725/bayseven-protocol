export default function SettingsPage() {
  const hasKey = Boolean(process.env.OPENAI_COMPATIBLE_API_KEY);
  const baseUrl = process.env.OPENAI_COMPATIBLE_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.OPENAI_COMPATIBLE_MODEL || "gpt-4o-mini";

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-semibold">设置</h2>
      <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="text-xl font-semibold">模型供应商</h3>
        <div className="mt-4 space-y-2 text-slate-400">
          <p>模拟供应商（mock）始终可用。</p>
          <p>OpenAI 兼容供应商密钥：{hasKey ? "已配置" : "未配置"}</p>
          <p>OpenAI 兼容供应商基础 URL：{baseUrl}</p>
          <p>OpenAI 兼容供应商模型：{model}</p>
        </div>
      </div>
    </div>
  );
}
