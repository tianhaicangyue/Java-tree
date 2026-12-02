import { useMemo, useState } from 'react'
import { badgeDefinitions, longestCheckinStreak } from '../data/badges'
import { formatLocalDate, recentLocalDates } from '../logic/checkin'
import { levelProgress } from '../logic/level'
import { useProgressStore } from '../store/progressStore'

export function AchievementsPage() {
  const badges = useProgressStore((state) => state.badges)
  const checkin = useProgressStore((state) => state.checkin)
  const xp = useProgressStore((state) => state.xp)
  const earnedBadges = useMemo(() => new Set(badges), [badges])
  const level = levelProgress(xp)
  const streak = longestCheckinStreak(checkin)
  const [calendar] = useState(() => {
    const now = new Date()
    return {
      today: formatLocalDate(now),
      recentDays: recentLocalDates(7, now),
    }
  })
  const { today, recentDays } = calendar

  return (
    <div data-page="achievements" className="space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-amber-300/75">
            Achievements
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            成就墙
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            每个点亮节点、实战里程碑和连续学习记录，都会在这里留下徽章。
          </p>
        </div>

        <div
          data-badge-progress={`${badges.length}/${badgeDefinitions.length}`}
          className="rounded-xl border border-amber-300/20 bg-amber-400/[0.04] px-4 py-3 text-sm text-amber-100"
        >
          已获得 <span className="font-semibold text-amber-300">{badges.length}</span> /{' '}
          {badgeDefinitions.length} 枚徽章
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <section className="rounded-2xl border border-cyan-300/15 bg-[#07101f] p-5 shadow-[0_20px_60px_rgb(0_0_0_/_0.3)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-300/70">
                Level Progress
              </p>
              <h2 className="mt-1 text-2xl font-semibold text-white">Lv.{level.level}</h2>
            </div>
            <span className="rounded-lg border border-cyan-300/20 bg-cyan-400/8 px-3 py-1.5 text-xs text-cyan-200">
              {xp.toLocaleString('zh-CN')} 技能点
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between text-[10px] text-slate-500">
            <span>本级 {level.xpIntoLevel} / {level.xpForNextLevel}</span>
            <span>下一级 Lv.{level.level + 1}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/6">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-300 shadow-[0_0_14px_rgb(34_211_238_/_0.35)]"
              style={{ width: `${level.percent}%` }}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-orange-300/15 bg-[#140f0a] p-5 shadow-[0_20px_60px_rgb(0_0_0_/_0.3)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-300/70">
                Check-in
              </p>
              <h2 className="mt-1 text-lg font-semibold text-orange-100">🔥 连续打卡 {streak} 天</h2>
            </div>
            <span className="text-[10px] text-slate-600">最近 7 天</span>
          </div>

          <div data-checkin-days="7" className="mt-4 grid grid-cols-7 gap-1.5">
            {recentDays.map((date) => {
              const checked = checkin.includes(date)
              const dayLabel = new Intl.DateTimeFormat('zh-CN', { weekday: 'short' }).format(
                new Date(`${date}T00:00:00`),
              )

              return (
                <div
                  key={date}
                  data-checkin-date={date}
                  className={[
                    'rounded-lg border px-1 py-2 text-center',
                    checked
                      ? 'border-orange-300/35 bg-orange-400/10 text-orange-200'
                      : 'border-white/6 bg-white/[0.02] text-slate-600',
                    date === today ? 'ring-1 ring-orange-300/35' : '',
                  ].join(' ')}
                >
                  <span className="block text-[9px]">{dayLabel}</span>
                  <span className="mt-1 block text-xs font-semibold">{date.slice(-2)}</span>
                  <span className="mt-1 block text-[10px]">{checked ? '✓' : '·'}</span>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-200">徽章墙</h2>
          <span className="text-[10px] text-slate-600">条件达成后自动点亮</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {badgeDefinitions.map((badge) => {
            const earned = earnedBadges.has(badge.id)

            return (
              <article
                key={badge.id}
                data-badge-id={badge.id}
                data-badge-earned={earned}
                className={[
                  'rounded-2xl border p-4 transition-colors',
                  earned
                    ? 'border-amber-300/25 bg-[#15120a] shadow-[0_12px_40px_rgb(245_158_11_/_0.06)]'
                    : 'border-white/6 bg-white/[0.02] opacity-55 grayscale',
                ].join(' ')}
              >
                <div className="flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/8 bg-white/[0.03] text-2xl">
                    {badge.icon}
                  </span>
                  <div className="min-w-0">
                    <h3 className={`text-sm font-semibold ${earned ? 'text-amber-100' : 'text-slate-400'}`}>
                      {badge.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{badge.description}</p>
                  </div>
                </div>
                <p className={`mt-3 text-[10px] ${earned ? 'text-amber-300/80' : 'text-slate-600'}`}>
                  {earned ? '已获得' : '未获得'}
                </p>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
