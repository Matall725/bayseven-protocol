import { getActiveEpisode } from "@/app/actions";
import { StatCard } from "@/components/StatCard";
import { Panel } from "@/components/Panel";
import { ShipMap } from "@/components/ShipMap";
import { CrewRoster } from "@/components/CrewRoster";

export default async function DashboardPage() {
  const episode = await getActiveEpisode();
  const resources = episode?.resourceState;

  return (
    <div className="space-y-8">
      <section>
        <div className="text-sm uppercase tracking-[0.24em] text-teal-300">当前节目</div>
        <h2 className="mt-2 text-4xl font-semibold">{episode?.season.show.name}</h2>
        <p className="mt-3 max-w-3xl text-slate-300">{episode?.season.show.premise}</p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        <StatCard label="氧气" value={resources?.oxygen ?? 0} />
        <StatCard label="能源" value={resources?.energy ?? 0} />
        <StatCard label="食物" value={resources?.food ?? 0} />
        <StatCard label="医疗" value={resources?.medical ?? 0} />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="flex flex-col gap-6">
          <Panel title="飞船结构图">
            <div className="mt-3">
              <ShipMap areas={episode?.mapAreaStates || []} />
            </div>
          </Panel>
          <Panel title="当前集数">
            <p className="mt-2 text-slate-300">{episode?.title}</p>
            <p className="mt-2 text-sm text-slate-500">{episode?.premise}</p>
          </Panel>
        </div>
        
        <div className="flex flex-col gap-6">
          <Panel title="乘员监控">
            <div className="mt-3">
               <CrewRoster crewStates={episode?.characterStates || []} />
            </div>
          </Panel>
          
          <Panel title="最近场景">
            <div className="mt-3 space-y-2 text-slate-300">
              {episode?.scenes.length ? episode.scenes.map((scene) => <div key={scene.id}>{scene.title}</div>) : <div>暂无场景</div>}
            </div>
          </Panel>
        </div>
      </section>
    </div>
  );
}
