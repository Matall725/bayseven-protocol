export function StatCard({ label, value, detail }: { label: string; value: string | number; detail?: string }) {
  return (
    <div className="rounded-sm border border-teal-900/50 bg-slate-900/70 p-4 shadow-inner">
      <div className="text-sm text-slate-400 font-mono">{label}</div>
      <div className="mt-2 text-3xl font-semibold text-white font-mono">{value}</div>
      {detail ? <div className="mt-2 text-sm text-slate-500 font-mono">{detail}</div> : null}
    </div>
  );
}
