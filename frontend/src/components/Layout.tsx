import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Target,
  CalendarRange,
  Compass,
} from 'lucide-react';

const navItems = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'Projets', icon: FolderKanban, end: false },
  { to: '/tasks', label: 'Tâches', icon: CheckSquare, end: false },
  { to: '/goals', label: 'Objectifs', icon: Target, end: false },
  { to: '/reviews', label: 'Bilan hebdomadaire', icon: CalendarRange, end: false },
];

export function Layout() {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex antialiased selection:bg-indigo-500/30">
      <aside className="w-64 shrink-0 border-r border-white/[0.07] bg-[#0c0c0f] px-4 py-6 flex flex-col justify-between">
        <div className="space-y-8">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-semibold tracking-tight text-white block leading-none">
                MyPilot
              </span>
              <span className="text-[11px] text-zinc-500 mt-1 block">
                Personal Workspace
              </span>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            <span className="px-3 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Navigation
            </span>
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white/[0.08] text-white shadow-sm ring-1 ring-white/10'
                      : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                  }`
                }
              >
                <Icon className="h-4 w-4 text-zinc-400 group-hover:text-indigo-400 transition-colors" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
            <span className="text-xs font-medium text-zinc-300">
              API & Neon connectés
            </span>
          </div>
          <p className="mt-1 text-[11px] text-zinc-500">
            Mode personnel actif
          </p>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-6 py-8 md:px-10 md:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}