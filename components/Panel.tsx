import type { ReactNode } from "react";

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-sm border border-teal-900/50 bg-slate-900/70 p-5">
      <h3 className="text-xl font-semibold font-mono">{title}</h3>
      {children}
    </div>
  );
}
