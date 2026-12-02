import { useEffect } from 'react'
import { getBadgeDefinition } from '../data/badges'
import { useProgressStore } from '../store/progressStore'

export function BadgeToast() {
  const recentBadgeIds = useProgressStore((state) => state.recentlyBadgeIds)
  const clearRecentBadges = useProgressStore((state) => state.clearRecentBadges)
  const badges = recentBadgeIds
    .map((id) => getBadgeDefinition(id))
    .filter((badge): badge is NonNullable<typeof badge> => Boolean(badge))

  useEffect(() => {
    if (badges.length === 0) return

    const timer = window.setTimeout(clearRecentBadges, 3500)
    return () => window.clearTimeout(timer)
  }, [badges.length, clearRecentBadges])

  if (badges.length === 0) return null

  return (
    <div
      aria-live="polite"
      aria-label="新成就"
      className="fixed bottom-6 left-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-3 sm:left-6"
    >
      {badges.map((badge) => (
        <div
          key={badge.id}
          data-badge-id={badge.id}
          className="badge-pop relative overflow-hidden rounded-2xl border border-amber-300/30 bg-[#15120a]/95 p-4 shadow-[0_22px_70px_rgb(0_0_0_/_0.55)] backdrop-blur"
        >
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/80 to-transparent" />
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-amber-300/25 bg-amber-300/10 text-2xl">
              {badge.icon}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300/75">
                成就解锁
              </p>
              <h3 className="mt-1 text-base font-semibold text-amber-100">{badge.title}</h3>
              <p className="mt-1 text-xs leading-5 text-slate-400">{badge.description}</p>
            </div>
            <button
              type="button"
              aria-label="关闭成就提示"
              onClick={clearRecentBadges}
              className="grid size-7 shrink-0 place-items-center rounded-lg text-lg text-slate-500 hover:bg-white/5 hover:text-white"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
