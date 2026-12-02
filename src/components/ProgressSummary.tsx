import { coreNodes } from '../data/core'
import { useProgressStore } from '../store/progressStore'

export function ProgressSummary() {
  const xp = useProgressStore((state) => state.xp)
  const level = useProgressStore((state) => state.level)
  const nodes = useProgressStore((state) => state.nodes)
  const masteredCount = Object.values(nodes).filter((node) => node.status === 'mastered').length

  return (
    <div
      aria-label="学习进度摘要"
      data-level={level}
      data-xp={xp}
      data-skill-points={xp}
      data-mastered={masteredCount}
      className="flex shrink-0 items-center gap-2 rounded-lg border border-cyan-300/15 bg-slate-950/60 px-3 py-2 text-xs"
    >
      <span className="font-semibold text-cyan-200">Lv.{level}</span>
      <span className="text-slate-500" aria-hidden="true">·</span>
      <span className="text-slate-300">技能点 {xp.toLocaleString('zh-CN')}</span>
      <span className="text-slate-500" aria-hidden="true">·</span>
      <span className="text-slate-400">
        已点亮 {masteredCount}/{coreNodes.length}
      </span>
    </div>
  )
}
