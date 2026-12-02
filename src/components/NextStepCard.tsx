import type { SkillNode } from '../data/types'

interface NextStepCardProps {
  recommendations: SkillNode[]
  onSelect: (node: SkillNode) => void
}

const KIND_LABEL = {
  core: '主干',
  side: '支线',
  milestone: '里程碑',
} as const

function markerOf(node: SkillNode): string {
  if (node.kind === 'milestone') return '★'
  if (node.kind === 'side') return '◇'
  return node.key ? '◆' : '•'
}

export function NextStepCard({ recommendations, onSelect }: NextStepCardProps) {
  const main = recommendations[0]
  const candidates = recommendations.slice(1, 4)

  if (!main) {
    return (
      <aside
        data-next-step-card="empty"
        className="fixed bottom-6 right-4 z-30 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-teal-300/20 bg-[#071426]/95 p-4 shadow-[0_24px_80px_rgb(0_0_0_/_0.55)] backdrop-blur sm:right-6"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-300/75">
          Next Step
        </p>
        <h2 className="mt-2 text-sm font-semibold text-teal-100">当前可学节点已全部完成</h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">等待新的节点解锁，或回看已点亮的技能。</p>
      </aside>
    )
  }

  return (
    <aside
      data-next-step-card="true"
      data-recommendation-node-id={main.id}
      className="fixed bottom-6 right-4 z-30 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-cyan-300/25 bg-[#071426]/95 shadow-[0_24px_80px_rgb(0_0_0_/_0.6)] backdrop-blur sm:right-6"
    >
      <div className="border-b border-white/8 bg-cyan-400/[0.05] px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-300/75">
            ⚡ 下一步该学什么
          </p>
          <span className="text-[10px] text-slate-600">
            {recommendations.length} 个候选
          </span>
        </div>

        <h2 className="mt-2 text-base font-semibold text-white">{main.title}</h2>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
          <span className="text-cyan-300">{markerOf(main)}</span>
          <span>L{main.level}</span>
          <span>{KIND_LABEL[main.kind]}</span>
          <span>约 {main.estimatedMinutes} 分钟</span>
          <span>+{main.xp} XP</span>
        </div>
        <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-400">{main.content.summary}</p>

        <button
          type="button"
          onClick={() => onSelect(main)}
          className="mt-3 w-full rounded-xl border border-cyan-300/30 bg-cyan-400/12 px-3 py-2.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-400/18"
        >
          去学它 →
        </button>
      </div>

      {candidates.length > 0 ? (
        <div className="p-2">
          <p className="px-2 py-1 text-[10px] uppercase tracking-[0.16em] text-slate-600">备选路径</p>
          <ul className="space-y-1">
            {candidates.map((node) => (
              <li key={node.id}>
                <button
                  type="button"
                  onClick={() => onSelect(node)}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-white/5"
                >
                  <span className="w-3 text-center text-xs text-cyan-300/75">{markerOf(node)}</span>
                  <span className="min-w-0 flex-1 truncate text-xs text-slate-300">{node.title}</span>
                  <span className="shrink-0 text-[10px] text-slate-600">L{node.level}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </aside>
  )
}
