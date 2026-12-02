import { NavLink, Outlet } from 'react-router-dom'
import { BadgeToast } from './BadgeToast'
import { DailyCheckin } from './DailyCheckin'
import { OnboardingTour } from './OnboardingTour'
import { ProgressSummary } from './ProgressSummary'
import { TopProgressBar } from './TopProgressBar'

const navItems = [
  { to: '/overview', label: '总览', icon: '⚡' },
  { to: '/path', label: '路径', icon: '🧭' },
  { to: '/achievements', label: '成就', icon: '🏆' },
  { to: '/settings', label: '设置', icon: '⚙️' },
] as const

export function AppLayout() {
  return (
    <div data-theme="game" className="relative min-h-screen overflow-x-clip bg-[#050816] text-slate-100">
      <div aria-hidden="true" className="app-ambient pointer-events-none fixed inset-0 z-0" />
      <div aria-hidden="true" className="app-grid pointer-events-none fixed inset-0 z-0" />
      <header className="sticky top-0 z-20 border-b border-cyan-400/15 bg-[#070b22]/82 shadow-[0_1px_0_rgb(34_211_238_/_0.04)] backdrop-blur-xl">
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-300/35 to-transparent" />
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <NavLink
            to="/overview"
            className="group flex items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-lg border border-cyan-300/30 bg-cyan-400/10 text-cyan-200 shadow-[0_0_20px_rgb(34_211_238_/_0.12)]"
            >
              ◆
            </span>
            <span>
              <span className="block text-sm font-semibold tracking-wide text-white">
                Java 技能树
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-cyan-300/70">
                Skill Tree
              </span>
            </span>
          </NavLink>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <nav aria-label="主导航" className="flex gap-1 overflow-x-auto pb-1 sm:pb-0">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    [
                      'flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-cyan-400/15 text-cyan-100 shadow-[inset_0_0_0_1px_rgb(34_211_238_/_0.18)]'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-100',
                    ].join(' ')
                  }
                >
                  <span aria-hidden="true">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <ProgressSummary />
          </div>
        </div>
        <TopProgressBar />
      </header>

      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-8 lg:px-8">
        <Outlet />
      </main>
      <DailyCheckin />
      <BadgeToast />
      <OnboardingTour />
    </div>
  )
}
