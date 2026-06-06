import { getActiveEpisode, updateResources } from "@/app/actions";
import { SubmitButton, TextArea, TextInput } from "@/components/forms";

const resourceInputs = [
  ["oxygen", "氧气"],
  ["energy", "能源"],
  ["food", "食物"],
  ["medical", "医疗"]
] as const;

export default async function StatePage() {
  const episode = await getActiveEpisode();
  const resources = episode?.resourceState;

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-semibold">状态面板</h2>
      {resources ? (
        <form action={updateResources} className="grid max-w-3xl grid-cols-1 gap-4 rounded-lg border border-slate-800 bg-slate-900/70 p-5 sm:grid-cols-2">
          {resourceInputs.map(([name, label]) => (
            <label key={name} className="space-y-2 text-sm font-medium text-slate-200">
              <span>{label}</span>
              <TextInput name={name} type="number" step="1" min="0" max="100" defaultValue={resources[name]} />
            </label>
          ))}
          <label className="space-y-2 text-sm font-medium text-slate-200 sm:col-span-2">
            <span>备注</span>
            <TextArea name="notes" defaultValue={resources.notes} />
          </label>
          <div className="sm:col-span-2">
            <SubmitButton>保存资源</SubmitButton>
          </div>
        </form>
      ) : (
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-5 text-slate-400">暂无可用的资源状态。</div>
      )}
    </div>
  );
}
