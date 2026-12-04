import { Suspense } from 'react';
import Sidebar from './components/Sidebar';
import LogoutButton from './components/LogoutButton';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <Suspense fallback={<aside className="h-20 w-full bg-slate-950 md:h-screen md:w-72" />}>
        <Sidebar />
      </Suspense>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-[68px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur md:px-10">
          <div>
            <p className="text-sm font-semibold text-slate-800">Panel Administrasi</p>
            <p className="hidden text-xs text-slate-400 sm:block">Sistem Informasi Akademik</p>
          </div>
          <LogoutButton />
        </header>

        <main className="w-full flex-1 px-4 py-6 md:px-8 md:py-8 xl:px-10">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}