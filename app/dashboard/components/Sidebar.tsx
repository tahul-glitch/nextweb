"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { href: "/dashboard", label: "Ringkasan", mark: "R" },
  { href: "/dashboard/mahasiswa", label: "Mahasiswa", mark: "M" },
  { href: "/dashboard/dosen", label: "Dosen", mark: "D" },
  { href: "/dashboard/profil", label: "Profil", mark: "P" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-slate-800 bg-slate-950 text-slate-300 md:sticky md:top-0 md:h-screen md:w-72 md:border-b-0 md:border-r">
      <div className="flex items-center gap-3 px-5 py-5 md:px-7 md:py-7">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500 text-lg font-black text-white shadow-lg shadow-blue-950/40">
          K
        </div>
        <div>
          <p className="text-sm font-bold tracking-wide text-white">KAMPUS</p>
          <p className="mt-0.5 text-xs text-slate-400">Sistem Informasi Akademik</p>
        </div>
      </div>

      <div className="hidden px-7 pb-2 pt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 md:block">
        Menu utama
      </div>
      <nav aria-label="Navigasi utama" className="flex gap-2 overflow-x-auto px-3 pb-4 md:flex-col md:gap-1 md:px-4 md:pb-0">
        {navigation.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-400/20"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold ${
                isActive ? "bg-blue-500 text-white" : "bg-slate-800 text-slate-400"
              }`}>
                {item.mark}
              </span>
              {item.label}
              {isActive && <span className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-blue-300 md:block" />}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden p-4 md:block">
        <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-4">
          <p className="text-xs font-semibold text-slate-200">Portal Akademik</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">Kelola informasi mahasiswa dan dosen dalam satu tempat.</p>
        </div>
      </div>
    </aside>
  );
}
