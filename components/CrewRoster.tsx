import { Avatar } from "./Avatar";

export function CrewRoster({ crewStates }: { crewStates: any[] }) {
  if(!crewStates || crewStates.length === 0) return <div className="text-slate-500">暂无乘员状态</div>;

  return (
    <div className="flex flex-col gap-3">
      {crewStates.map((state) => (
        <div key={state.id} className="flex flex-row items-center gap-3 p-3 bg-neutral-950 rounded-sm border border-teal-900/50">
          <Avatar svgData={state.character.avatarSvg} size={40} />
          
          <div className="flex-1">
            <div className="flex justify-between items-baseline">
              <span className="font-semibold text-slate-200">{state.character.name}</span>
              <span className="text-[10px] uppercase text-slate-500">{state.character.publicRole}</span>
            </div>
            
            <div className="mt-2 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] w-12 text-slate-500 uppercase">SANITY</span>
                <div className="flex-1 bg-neutral-900 h-1.5 rounded-none overflow-hidden border border-teal-900/30">
                  <div className="bg-teal-400 h-full" style={{ width: `${state.mentalStability}%` }}></div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] w-12 text-slate-500 uppercase">SUSPICION</span>
                <div className="flex-1 bg-neutral-900 h-1.5 rounded-none overflow-hidden border border-amber-900/30">
                  <div className="bg-amber-500 h-full" style={{ width: `${state.suspicionScore}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}