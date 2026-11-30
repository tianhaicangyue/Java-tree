import type { NodeStatus, SkillNode } from '../data/types'

const STATUS_LABEL: Record<NodeStatus, string> = {
  locked: '锁定',
  available: '可学',
  'in-progress': '学习中',
  mastered: '已掌握',
}

const STATUS_CLASS: Record<NodeStatus, string> = {
  locked: 'border-slate-600/50 bg-slate-800/40 text-slate-400',
  available: 'border-cyan-300/35 bg-cyan-400/10 text-cyan-200',
  'in-progress': 'border-blue-400/35 bg-blue-400/10 text-blue-200',
  mastered: 'border-teal-300/35 bg-teal-400/10 text-teal-200',
}

interface NodeDetailDrawerProps {
  node: SkillNode
  status: NodeStatus
  onClose: () => void
}

export function NodeDetailDrawer({ node, status, onClose }: NodeDetailDrawerProps) {
  return (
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
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-cyan-300/20 bg-[#07101f] shadow-[-24px_0_80px_rgb(0_0_0_/_0.55)]"
      >
        <header className="border-b border-white/8 px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-300/70">
                Node Detail
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {node.id.split('-')[0]} · L{node.level} · {node.kind}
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
            <span className={`rounded-md border px-2 py-1 ${STATUS_CLASS[status]}`}>
              {STATUS_LABEL[status]}
            </span>
            <span className="rounded-md border border-white/8 bg-white/[0.03] px-2 py-1 text-slate-400">
              约 {node.estimatedMinutes} 分钟
            </span>
            <span className="rounded-md border border-white/8 bg-white/[0.03] px-2 py-1 text-slate-400">
              +{node.xp} XP
            </span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              概念摘要
            </h3>
            <p className="mt-3 text-sm leading-7 text-slate-300">{node.content.summary}</p>
          </section>

          <div className="mt-8 rounded-xl border border-dashed border-cyan-300/20 bg-cyan-400/[0.04] p-4 text-sm leading-6 text-slate-400">
            讲解 / 示例 / 练习 / 资源四个 tab 将在 T4.1 接入。
          </div>
        </div>
      </aside>
    </div>
  )
}
