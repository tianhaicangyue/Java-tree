import { coreNodes } from '../data/core'
import { useProgressStore } from '../store/progressStore'

export function TopProgressBar() {
  const nodes = useProgressStore((state) => state.nodes)
  const masteredCount = Object.values(nodes).filter((node) => node.status === 'mastered').length
  const total = coreNodes.length
  const percent = total === 0 ? 0 : Math.round((masteredCount / total) * 100)

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-3 lg:px-8">
      <div className="flex items-center gap-3 text-[10px] text-slate-500">
        <span className="shrink-0 uppercase tracking-[0.14em] text-slate-500">总进度</span>
        <div
          role="progressbar"
          aria-label="总体学习进度"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          data-progress-percent={percent}
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/6"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-cyan-200 shadow-[0_0_12px_rgb(34_211_238_/_0.45)] transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
        <span className="shrink-0 tabular-nums text-slate-400">
          {masteredCount} / {total} · {percent}%
        </span>
      </div>
    </div>
  )
}
