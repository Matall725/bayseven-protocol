import Link from "next/link";
import type { ReactNode } from "react";

const navItems = [
  ["总览", "/"],
  ["角色", "/characters"],
  ["集数", "/episodes"],
  ["场景", "/scenes"],
  ["时间线", "/timeline"],
  ["状态", "/state"],
  ["导出", "/exports"],
  ["设置", "/settings"]
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0b1020] text-slate-100">
      <aside className="fixed left-0 top-0 h-full w-64 border-r border-slate-800 bg-[#111827] p-5">
        <div className="text-sm uppercase tracking-[0.24em] text-teal-300">制作控制台</div>
        <h1 className="mt-2 text-2xl font-semibold">第七舱室</h1>
        <nav className="mt-8 space-y-1">
          {navItems.map(([label, href]) => (
            <Link key={href} href={href} className="block rounded-md px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white">
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="ml-64 min-h-screen p-8">{children}</main>
    </div>
  );
}
