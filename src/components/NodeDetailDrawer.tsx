import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import type { NodeStatus, SkillNode } from '../data/types'
import { NodeExampleTab } from './NodeExampleTab'
import { NodePracticeTab } from './NodePracticeTab'
import { NodeResourcesTab } from './NodeResourcesTab'

const STATUS_META: Record<NodeStatus, { label: string; icon: string; className: string }> = {
  locked: {
    label: '锁定',
    icon: '○',
    className: 'border-slate-600/50 bg-slate-800/40 text-slate-400',
  },
  available: {
    label: '可学',
    icon: '✦',
    className: 'border-cyan-300/35 bg-cyan-400/10 text-cyan-200',
  },
  'in-progress': {
    label: '学习中',
    icon: '◐',
    className: 'border-blue-400/35 bg-blue-400/10 text-blue-200',
  },
  mastered: {
    label: '已掌握',
    icon: '✓',
    className: 'border-teal-300/35 bg-teal-400/10 text-teal-200',
  },
}

const KIND_LABEL = {
  core: '主干',
  side: '可选支线',
  milestone: '实战里程碑',
} as const

const TABS = [
  { id: 'explain', label: '讲解' },
  { id: 'example', label: '示例' },
  { id: 'practice', label: '练习' },
  { id: 'resources', label: '资源' },
] as const

type DetailTabId = (typeof TABS)[number]['id']

export interface PrerequisiteDetail {
  node: SkillNode
  status: NodeStatus
}

interface NodeDetailDrawerProps {
  node: SkillNode
  status: NodeStatus
  prerequisites: PrerequisiteDetail[]
  onMaster: () => void
  onClose: () => void
}

export function NodeDetailDrawer({
  node,
  status,
  prerequisites,
  onMaster,
  onClose,
}: NodeDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<DetailTabId>('explain')
  const [showXpBurst, setShowXpBurst] = useState(false)
  const xpTimer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (xpTimer.current !== null) window.clearTimeout(xpTimer.current)
    },
    [],
  )

  function handleMaster() {
    if (status === 'locked' || status === 'mastered') return

    onMaster()
    setShowXpBurst(true)
    if (xpTimer.current !== null) window.clearTimeout(xpTimer.current)
    xpTimer.current = window.setTimeout(() => setShowXpBurst(false), 1200)
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return

    event.preventDefault()
    const direction = event.key === 'ArrowRight' ? 1 : -1
    const nextIndex = (index + direction + TABS.length) % TABS.length
    setActiveTab(TABS[nextIndex].id)
  }

  // Render into document.body so the drawer escapes <main>'s z-10 stacking context
  // and can paint above the sticky header (z-20).
  const drawer = (
    <div className="fixed inset-0 z-40">
      <button
        type="button"
        aria-label="关闭节点详情"
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="node-detail-title"
        data-drawer-node-id={node.id}
        className="node-detail-drawer absolute inset-y-0 right-0 flex w-full max-w-lg flex-col border-l border-cyan-300/20 bg-[#07101f] shadow-[-24px_0_80px_rgb(0_0_0_/_0.55)]"
      >
        <header className="border-b border-white/8 px-6 pb-5 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-300/70">
                Node Detail
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {node.id.split('-')[0]} · L{node.level} · {KIND_LABEL[node.kind]}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭详情抽屉"
              className="grid size-9 place-items-center rounded-lg border border-white/8 text-xl text-slate-400 hover:border-white/15 hover:bg-white/5 hover:text-white"
            >
              ×
            </button>
          </div>

          <h2 id="node-detail-title" className="mt-4 text-2xl font-semibold text-white">
            {node.title}
          </h2>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-md border px-2 py-1 ${STATUS_META[status].className}`}>
              {STATUS_META[status].icon} {STATUS_META[status].label}
            </span>
            <span className="rounded-md border border-white/8 bg-white/[0.03] px-2 py-1 text-slate-400">
              约 {node.estimatedMinutes} 分钟
            </span>
            <span className="rounded-md border border-white/8 bg-white/[0.03] px-2 py-1 text-slate-400">
              +{node.xp} XP
            </span>
          </div>
        </header>

        <section aria-labelledby="prerequisite-title" className="border-b border-white/8 px-6 py-4">
          <div className="flex items-center justify-between gap-3">
            <h3
              id="prerequisite-title"
              className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500"
            >
              前置依赖
            </h3>
            <span className="text-[10px] text-slate-600">{prerequisites.length} 项</span>
          </div>

          {prerequisites.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {prerequisites.map(({ node: prerequisite, status: prerequisiteStatus }) => (
                <li
                  key={prerequisite.id}
                  data-prerequisite-id={prerequisite.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/6 bg-white/[0.025] px-3 py-2"
                >
                  <span className="truncate text-xs text-slate-300">
                    {prerequisite.id.split('-')[0]} {prerequisite.title}
                  </span>
                  <span
                    className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] ${STATUS_META[prerequisiteStatus].className}`}
                  >
                    {STATUS_META[prerequisiteStatus].icon} {STATUS_META[prerequisiteStatus].label}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-500">无前置，可从起点直达。</p>
          )}
        </section>

        <div
          role="tablist"
          aria-label="节点详情内容"
          className="flex border-b border-white/8 px-4 pt-3"
        >
          {TABS.map((tab, index) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`node-detail-tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls={`node-detail-panel-${tab.id}`}
              tabIndex={activeTab === tab.id ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={[
                'relative flex-1 rounded-t-lg px-3 py-2.5 text-xs font-medium transition-colors',
                activeTab === tab.id
                  ? 'bg-cyan-400/8 text-cyan-200'
                  : 'text-slate-500 hover:bg-white/[0.03] hover:text-slate-300',
              ].join(' ')}
            >
              {tab.label}
              {activeTab === tab.id ? (
                <span className="absolute inset-x-3 bottom-0 h-px bg-cyan-300" />
              ) : null}
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          id={`node-detail-panel-${activeTab}`}
          aria-labelledby={`node-detail-tab-${activeTab}`}
          className="flex-1 overflow-y-auto px-6 py-6"
        >
          {activeTab === 'explain' ? (
            <>
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  概念摘要
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">{node.content.summary}</p>
              </section>

              <section className="mt-7">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                    核心要点
                  </h3>
                  <span className="text-[10px] text-slate-600">
                    {node.content.concepts?.length ?? 0} 项
                  </span>
                </div>

                {node.content.concepts && node.content.concepts.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {node.content.concepts.map((concept, index) => (
                      <li
                        key={`${index}-${concept}`}
                        data-concept-index={index}
                        className="flex gap-3 rounded-lg border border-white/6 bg-white/[0.025] px-3 py-2.5"
                      >
                        <span className="grid size-5 shrink-0 place-items-center rounded-full border border-cyan-300/25 bg-cyan-400/8 text-[10px] font-semibold text-cyan-300">
                          {index + 1}
                        </span>
                        <span className="text-sm leading-6 text-slate-300">{concept}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="mt-3 rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-4 text-sm leading-6 text-slate-500">
                    该节点的概念要点正在整理中，当前可先阅读上方摘要。
                  </div>
                )}
              </section>
            </>
          ) : activeTab === 'example' ? (
            <NodeExampleTab code={node.content.exampleCode} />
          ) : activeTab === 'practice' ? (
            <NodePracticeTab practice={node.content.practice} tasks={node.content.tasks} />
          ) : (
            <NodeResourcesTab resources={node.content.resources} />
          )}
        </div>

        <footer className="border-t border-white/8 bg-[#07101f] px-6 py-4">
          <div className="relative">
            {showXpBurst ? (
              <span
                aria-live="polite"
                className="xp-float pointer-events-none absolute bottom-full left-1/2 mb-2 whitespace-nowrap text-sm font-semibold text-cyan-300"
              >
                +{node.xp} XP
              </span>
            ) : null}

            <button
              type="button"
              onClick={handleMaster}
              disabled={status === 'locked' || status === 'mastered'}
              className={[
                'w-full rounded-xl border px-4 py-3 text-sm font-semibold transition-colors',
                status === 'mastered'
                  ? 'cursor-default border-teal-300/25 bg-teal-400/8 text-teal-200'
                  : status === 'locked'
                    ? 'cursor-not-allowed border-white/8 bg-white/[0.02] text-slate-600'
                    : 'border-cyan-300/30 bg-cyan-400/12 text-cyan-100 hover:bg-cyan-400/18',
              ].join(' ')}
            >
              {status === 'mastered'
                ? '✓ 已掌握'
                : status === 'locked'
                  ? '前置节点未完成'
                  : `✓ 我掌握了（+${node.xp} XP）`}
            </button>
          </div>
        </footer>
      </aside>
    </div>
  )

  return typeof document === 'undefined' ? drawer : createPortal(drawer, document.body)
}
