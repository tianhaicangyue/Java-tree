import { useMemo } from 'react'
import { coreNodes } from '../data/core'
import type { SkillNode } from '../data/types'
import { createSkillTreeLayout, type SkillTreeLayoutNode } from '../logic/skillTreeLayout'

const KIND_STYLE = {
  core: {
    fill: '#0b1735',
    stroke: '#2d8cff',
    label: '#dbeafe',
  },
  side: {
    fill: '#111827',
    stroke: '#64748b',
    label: '#cbd5e1',
  },
  milestone: {
    fill: '#241b10',
    stroke: '#fbbf24',
    label: '#fde68a',
  },
} as const

function nodeMarker(node: SkillNode): string {
  if (node.kind === 'milestone') return '★'
  if (node.kind === 'side') return '◇'
  if (node.key) return '◆'
  return ''
}

function shortTitle(title: string): string {
  return title.length > 10 ? `${title.slice(0, 10)}…` : title
}

function SkillNodeShape({ layoutNode }: { layoutNode: SkillTreeLayoutNode }) {
  const { node, x, y, width, height } = layoutNode
  const style = KIND_STYLE[node.kind]
  const left = x - width / 2
  const top = y - height / 2
  const marker = nodeMarker(node)

  return (
    <g
      data-node-id={node.id}
      data-level={node.level}
      data-kind={node.kind}
      data-key={node.key ?? false}
      className="skill-tree-node"
    >
      <title>{`${node.title} · L${node.level} · ${node.content.summary}`}</title>
      <rect
        x={left}
        y={top}
        width={width}
        height={height}
        rx={9}
        fill={style.fill}
        stroke={node.key && node.kind === 'core' ? '#22d3ee' : style.stroke}
        strokeWidth={node.key ? 2 : 1.2}
        strokeDasharray={node.kind === 'side' ? '5 4' : undefined}
      />
      {marker ? (
        <text
          x={left + 12}
          y={y + 3.5}
          fill={style.stroke}
          fontSize={9}
          textAnchor="middle"
        >
          {marker}
        </text>
      ) : null}
      <text x={left + 23} y={y + 3.5} fill="#6f8aab" fontSize={7.5}>
        {node.id.split('-')[0]}
      </text>
      <text x={left + 45} y={y + 3.5} fill={style.label} fontSize={10}>
        {shortTitle(node.title)}
      </text>
    </g>
  )
}

export function SkillTreeCanvas() {
  const layout = useMemo(() => createSkillTreeLayout(coreNodes), [])

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300/75">
            Java Core
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            核心技能树
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            按 7 个学习层级展开 57 个知识点，连线表示前置依赖。后续将在此画布加入状态着色、缩放与节点详情。
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-xs text-slate-400">
          <span className="rounded-lg border border-white/8 bg-slate-950/60 px-3 py-2">
            57 节点
          </span>
          <span className="rounded-lg border border-white/8 bg-slate-950/60 px-3 py-2">
            78 条依赖
          </span>
          <span className="rounded-lg border border-white/8 bg-slate-950/60 px-3 py-2">
            7 层级
          </span>
        </div>
      </header>

      <div className="overflow-x-auto rounded-2xl border border-cyan-300/20 bg-[#020617] shadow-[0_24px_80px_rgb(2_6_23_/_0.55)]">
        <div className="flex min-w-[1120px] flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3 text-xs text-slate-500">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="text-cyan-300">◆</span> 关键节点
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-amber-300">★</span> 实战里程碑
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-slate-400">◇</span> 可选支线
            </span>
          </div>
          <span>自研 SVG · 按业务 level 列布局</span>
        </div>

        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          role="img"
          aria-labelledby="skill-tree-title skill-tree-description"
          className="block h-auto min-w-[1120px] w-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <title id="skill-tree-title">Java 核心技能树</title>
          <desc id="skill-tree-description">
            57 个节点按 7 个业务层级分列，连线表示节点之间的前置依赖。
          </desc>
          <defs>
            <pattern id="skill-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#0f2742" strokeWidth="0.6" />
            </pattern>
            <marker
              id="skill-arrow"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <path d="M 0 0 L 7 3.5 L 0 7 z" fill="#5b8fbd" />
            </marker>
          </defs>

          <rect width={layout.width} height={layout.height} fill="#020617" />
          <rect width={layout.width} height={layout.height} fill="url(#skill-grid)" opacity="0.45" />

          {layout.levels.map((level) => (
            <g key={level.level} data-level-band={level.level}>
              <rect
                x={level.x - level.width / 2}
                y={58}
                width={level.width}
                height={layout.height - 82}
                rx={18}
                fill="#071426"
                stroke="#123252"
                strokeWidth="0.8"
              />
              <text
                x={level.x}
                y={32}
                fill="#5f83a8"
                fontSize={10}
                fontWeight={600}
                textAnchor="middle"
                letterSpacing="0.08em"
              >
                {level.label}
              </text>
              <text
                x={level.x}
                y={47}
                fill="#35526f"
                fontSize={8}
                textAnchor="middle"
              >
                {level.count} 节点
              </text>
            </g>
          ))}

          <g aria-label="前置依赖连线">
            {layout.edges.map((edge) => (
              <path
                key={edge.id}
                data-edge-id={edge.id}
                d={edge.path}
                fill="none"
                stroke={edge.sameLevel ? '#43698d' : '#31577d'}
                strokeWidth={edge.sameLevel ? 1 : 1.1}
                strokeDasharray={edge.sameLevel ? '4 4' : undefined}
                opacity={edge.sameLevel ? 0.65 : 0.7}
                markerEnd="url(#skill-arrow)"
              />
            ))}
          </g>

          <g aria-label="技能节点">
            {layout.nodes.map((layoutNode) => (
              <SkillNodeShape key={layoutNode.node.id} layoutNode={layoutNode} />
            ))}
          </g>
        </svg>
      </div>

      <p className="text-xs leading-5 text-slate-500">
        当前为 T3.1 静态画布：节点按业务层级固定分列，同层依赖以虚线绕行。状态颜色与悬停反馈将在 T3.2 接入。
      </p>
    </section>
  )
}
