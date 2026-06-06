export function ShipMap({ areas }: { areas: any[] }) {
  return (
    <div className="relative grid grid-cols-4 grid-rows-3 gap-2 p-4 bg-[#09090b] rounded-sm aspect-[4/3] border border-teal-900/50">
      {areas?.map((state) => {
        const area = state.mapArea;
        const isOffline = state.status === "offline";
        const isDanger = state.status === "danger";
        
        let bgStyle = "bg-slate-900 border-teal-900/50";
        if (state.isUnlocked) {
          bgStyle = "bg-teal-950/30 border-teal-500 shadow-[0_0_10px_rgba(45,212,191,0.3)] text-teal-300";
        }
        if (isOffline) bgStyle = "bg-neutral-950 border-dashed border-red-900/50 opacity-60";
        if (isDanger) bgStyle = "bg-[#4a1a1a] border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-fast-pulse";

        return (
          <div
            key={state.id}
            className={`flex items-center justify-center p-2 border-2 rounded-sm ${bgStyle}`}
            style={{ gridColumn: area.gridX + 1, gridRow: area.gridY + 1 }}
            title={state.currentEvent}
          >
            <div className="text-center">
              <div className="text-2xl">{area.icon}</div>
              <div className="text-xs mt-1 text-slate-200">{area.name}</div>
              {!state.isUnlocked && <div className="text-[10px] text-slate-500 font-bold mt-1 tracking-widest">LOCKED</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}