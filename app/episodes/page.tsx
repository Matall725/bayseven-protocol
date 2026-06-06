import { listEpisodes } from "@/app/actions";

const statusLabels: Record<string, string> = {
  draft: "草稿",
  active: "进行中",
  complete: "已完成",
  archived: "已归档"
};

export default async function EpisodesPage() {
  const episodes = await listEpisodes();

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-semibold">集数</h2>
      <div className="space-y-4">
        {episodes.map((episode) => (
          <div key={episode.id} className="rounded-lg border border-slate-800 bg-slate-900/70 p-5">
            <div className="text-sm text-teal-300">第 {episode.number} 集</div>
            <h3 className="mt-1 text-xl font-semibold">{episode.title}</h3>
            <p className="mt-2 text-slate-400">{episode.premise}</p>
            <p className="mt-2 text-xs uppercase tracking-[0.18em] text-slate-500">{statusLabels[episode.status] ?? episode.status}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
