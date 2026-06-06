import { listTimeline } from "@/app/actions";

const visibilityLabels: Record<string, string> = {
  PUBLIC: "公开",
  PRIVATE_TO_SCENE_PARTICIPANTS: "仅场景参与者可见",
  PRIVATE_TO_CHARACTER: "仅该角色可见",
  PRODUCER_ONLY: "仅制作人可见"
};

export default async function TimelinePage() {
  const events = await listTimeline();

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-semibold">时间线</h2>
      <div className="space-y-3">
        {events.length ? (
          events.map((event) => (
            <div key={event.id} className="rounded-lg border border-slate-800 bg-slate-900/70 p-5">
              <div className="text-xs uppercase tracking-[0.18em] text-teal-300">{visibilityLabels[event.visibility] ?? event.visibility}</div>
              <h3 className="mt-1 text-xl font-semibold">{event.title}</h3>
              <p className="mt-2 whitespace-pre-line text-slate-400">{event.description}</p>
            </div>
          ))
        ) : (
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-5 text-slate-400">暂无时间线事件。</div>
        )}
      </div>
    </div>
  );
}
