import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { coreNodes } from '../data/core'
import type { NodeStatus, SkillNode } from '../data/types'
import { useProgressStore } from '../store/progressStore'

const STATUS_META: Record<NodeStatus, { label: string; icon: string; className: string }> = {
  locked: {
    label: '锁定',
    icon: '○',
    className: 'border-slate-600/40 bg-slate-800/35 text-slate-500',
  },
  available: {
    label: '可学',
    icon: '✦',
    className: 'border-cyan-300/30 bg-cyan-400/10 text-cyan-200',
  },
  'in-progress': {
    label: '学习中',
    icon: '◐',
    className: 'border-blue-400/30 bg-blue-400/10 text-blue-200',
  },
  mastered: {
    label: '已掌握',
    icon: '✓',
    className: 'border-teal-300/30 bg-teal-400/10 text-teal-200',
  },
}

const KIND_MARKER = {
  core: '',
  side: '◇',
  milestone: '★',
} as const

function PathNodeRow({
  node,
  status,
  onSelect,
}: {
  node: SkillNode
  status: NodeStatus
  onSelect: (node: SkillNode) => void
}) {
  const meta = STATUS_META[status]

  return (
    <button
      type="button"
      data-path-node-id={node.id}
      onClick={() => onSelect(node)}
      className="group flex w-full items-center gap-3 rounded-xl border border-white/6 bg-white/[0.02] px-4 py-3 text-left transition-colors hover:border-cyan-300/20 hover:bg-cyan-400/[0.04]"
    >
      <span
        aria-hidden="true"
        className={[
          'grid size-8 shrink-0 place-items-center rounded-lg border text-xs',
          node.kind === 'milestone'
            ? 'border-amber-300/25 bg-amber-400/8 text-amber-300'
            : node.kind === 'side'
              ? 'border-slate-500/25 bg-slate-700/20 text-slate-400'
              : 'border-cyan-300/20 bg-cyan-400/8 text-cyan-300',
        ].join(' ')}
      >
        {KIND_MARKER[node.kind] || node.id.split('-')[0]}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-medium text-slate-200 group-hover:text-white">
            {node.title}
          </span>
          {node.kind === 'milestone' ? (
            <span className="rounded bg-amber-400/8 px-1.5 py-0.5 text-[9px] text-amber-300">里程碑</span>
          ) : null}
          {node.kind === 'side' ? (
            <span className="rounded bg-slate-500/10 px-1.5 py-0.5 text-[9px] text-slate-400">可选支线</span>
          ) : null}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
          <span>{node.id.split('-')[0]}</span>
          <span>约 {node.estimatedMinutes} 分钟</span>
          <span>+{node.xp} XP</span>
          <span>{node.tags.join(' / ')}</span>
        </span>
      </span>

      <span className={`shrink-0 rounded-md border px-2 py-1 text-[10px] ${meta.className}`}>
        {meta.icon} {meta.label}
      </span>
      <span aria-hidden="true" className="shrink-0 text-slate-600 group-hover:text-cyan-300">
        →
      </span>
    </button>
  )
}

export function PathPage() {
  const navigate = useNavigate()
  const progressNodes = useProgressStore((state) => state.nodes)
  const masteredCount = Object.values(progressNodes).filter(
    (node) => node.status === 'mastered',
  ).length
  const percent = Math.round((masteredCount / coreNodes.length) * 100)
  const levels = useMemo(
    () =>
      Array.from({ length: 7 }, (_, level) => ({
        level,
        nodes: coreNodes.filter((node) => node.level === level),
      })),
    [],
  )

  return (
    <div data-page="path" className="space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300/75">
            Learning Path
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            学习路径
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            把 Java 核心主干按层级拉平成清单。点击任意节点可返回技能树并自动定位。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 rounded-lg border border-white/8 bg-slate-950/60 px-3 py-2 text-xs text-slate-400">
            分支
            <select
              value="core"
              disabled
              className="bg-transparent font-medium text-slate-200 outline-none"
            >
              <option value="core">Java 核心主干</option>
            </select>
          </label>
          <span className="rounded-lg border border-white/8 bg-slate-950/60 px-3 py-2 text-xs text-slate-400">
            总进度 {masteredCount}/{coreNodes.length} · {percent}%
          </span>
        </div>
      </header>

      <div className="rounded-2xl border border-cyan-300/15 bg-[#07101f] p-4 shadow-[0_22px_70px_rgb(0_0_0_/_0.35)] sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/6">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-300"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="shrink-0 text-[10px] tabular-nums text-slate-500">{percent}%</span>
        </div>

        <div className="space-y-7">
          {levels.map(({ level, nodes }) => {
            const masteredInLevel = nodes.filter(
              (node) => progressNodes[node.id]?.status === 'mastered',
            ).length

            return (
              <section key={level} data-path-level={level}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300/70">
                    L{level} · {nodes[0]?.tags[0] ?? '阶段'}
                  </h2>
                  <span className="text-[10px] text-slate-600">
                    {masteredInLevel}/{nodes.length} 已掌握
                  </span>
                </div>

                <div className="space-y-2">
                  {nodes.map((node) => (
                    <PathNodeRow
                      key={node.id}
                      node={node}
                      status={progressNodes[node.id]?.status ?? 'locked'}
                      onSelect={(selected) =>
                        navigate(`/overview?focus=${encodeURIComponent(selected.id)}`)
                      }
                    />
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}
