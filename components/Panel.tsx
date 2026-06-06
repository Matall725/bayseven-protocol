import type { ReactNode } from "react";

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-5">
      <h3 className="text-xl font-semibold">{title}</h3>
      {children}
    </div>
  );
}
