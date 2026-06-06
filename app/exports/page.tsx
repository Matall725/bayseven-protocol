import { getEpisodeExport } from "@/app/actions";

export default async function ExportsPage() {
  const output = await getEpisodeExport();

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-semibold">导出</h2>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-slate-200">
          <span>Markdown 剪辑稿</span>
          <textarea readOnly className="h-[70vh] w-full rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-sm text-slate-200" value={output.markdown} />
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-200">
          <span>JSON 可视化数据</span>
          <textarea readOnly className="h-[70vh] w-full rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-sm text-slate-200" value={output.json} />
        </label>
      </div>
    </div>
  );
}
