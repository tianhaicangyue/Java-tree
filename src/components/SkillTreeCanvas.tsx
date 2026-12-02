import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { coreNodes } from '../data/core'
import type { NodeStatus, SkillNode } from '../data/types'
import {
  createSkillTreeLayout,
  type SkillTreeLayoutNode,
} from '../logic/skillTreeLayout'
import {
  centerViewportOnPoint,
  DEFAULT_CANVAS_VIEWPORT,
  panViewport,
  zoomViewportAt,
  type CanvasPoint,
  type CanvasViewport,
} from '../logic/canvasViewport'
import { nextRecommended } from '../logic/recommend'
import { collectUpstreamPath } from '../logic/skillPath'
import { useProgressStore } from '../store/progressStore'
import { NextStepCard } from './NextStepCard'
import { NodeDetailDrawer } from './NodeDetailDrawer'
import { SkillTreeSearch } from './SkillTreeSearch'

const STATUS_META = {
  locked: {
    label: '锁定',
    icon: '○',
    fill: '#0a1220',
    stroke: '#334155',
    text: '#64748b',
    opacity: 0.72,
    glow: null,
  },
  available: {
    label: '可学',
    icon: '✦',
    fill: '#08243d',
    stroke: '#67e8f9',
    text: '#ecfeff',
    opacity: 1,
    glow: '#22d3ee',
  },
  'in-progress': {
    label: '学习中',
    icon: '◐',
    fill: '#102446',
    stroke: '#60a5fa',
    text: '#dbeafe',
    opacity: 0.92,
    glow: null,
  },
  mastered: {
    label: '已掌握',
    icon: '✓',
    fill: '#062a35',
    stroke: '#2dd4bf',
    text: '#ccfbf1',
    opacity: 1,
    glow: '#2dd4bf',
  },
} as const

const KIND_MARKER = {
  core: '',
  side: '◇',
  milestone: '★',
} as const

const KIND_MARKER_COLOR = {
  core: '#22d3ee',
  side: '#94a3b8',
  milestone: '#fbbf24',
} as const

interface HoverState {
  nodeId: string
  x: number
  y: number
}

interface DragState {
  pointerId: number
  start: CanvasPoint
  origin: CanvasPoint
}

function clientToCanvasPoint(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number,
): CanvasPoint | null {
  const matrix = svg.getScreenCTM()
  if (!matrix) return null

  const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse())
  return { x: point.x, y: point.y }
}
function shortTitle(title: string): string {
  return title.length > 10 ? `${title.slice(0, 10)}…` : title
}

interface SkillNodeShapeProps {
  layoutNode: SkillTreeLayoutNode
  status: NodeStatus
  selected: boolean
  dimmed: boolean
  unlocking: boolean
  onSelect: (nodeId: string) => void
  onActivate: (nodeId: string) => void
  onHover: (event: MouseEvent<SVGGElement>, nodeId: string) => void
  onLeave: () => void
}

function SkillNodeShape({
  layoutNode,
  status,
  selected,
  dimmed,
  unlocking,
  onSelect,
  onActivate,
  onHover,
  onLeave,
}: SkillNodeShapeProps) {
  const { node, x, y, width, height } = layoutNode
  const statusStyle = STATUS_META[status]
  const left = x - width / 2
  const top = y - height / 2
  const kindMarker = node.key && node.kind === 'core' ? '◆' : KIND_MARKER[node.kind]

  function handleKeyDown(event: ReactKeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onActivate(node.id)
    }
  }

  return (
    <g
      data-node-id={node.id}
      data-level={node.level}
      data-kind={node.kind}
      data-key={node.key ?? false}
      data-status={status}
      data-unlocking={unlocking}
      role="button"
      tabIndex={0}
      aria-label={`${node.title}，${statusStyle.label}`}
      aria-pressed={selected}
      opacity={dimmed ? 0.28 : 1}
      className="skill-tree-node cursor-pointer outline-none"
      onClick={() => onActivate(node.id)}
      onFocus={() => onSelect(node.id)}
      onKeyDown={handleKeyDown}
      onMouseEnter={(event) => onHover(event, node.id)}
      onMouseMove={(event) => onHover(event, node.id)}
      onMouseLeave={onLeave}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <title>{`${node.title} · ${statusStyle.label}`}</title>

      {unlocking ? (
        <rect
          className="node-unlock-flash pointer-events-none"
          x={left - 6}
          y={top - 6}
          width={width + 12}
          height={height + 12}
          rx={14}
          fill="none"
          stroke="#67e8f9"
          strokeWidth={2}
        />
      ) : null}

      {statusStyle.glow ? (
        <rect
          x={left - 1}
          y={top - 1}
          width={width + 2}
          height={height + 2}
          rx={10}
          fill="none"
          stroke={statusStyle.glow}
          strokeWidth={4}
          opacity={0.3}
          filter="url(#node-glow)"
        />
      ) : null}

      {selected ? (
        <rect
          x={left - 5}
          y={top - 5}
          width={width + 10}
          height={height + 10}
          rx={13}
          fill="none"
          stroke="#f8fafc"
          strokeWidth={1.4}
          strokeDasharray="7 4"
        />
      ) : null}

      <rect
        x={left}
        y={top}
        width={width}
        height={height}
        rx={9}
        fill={statusStyle.fill}
        stroke={statusStyle.stroke}
        strokeWidth={node.key && status !== 'locked' ? 2 : 1.2}
        strokeDasharray={node.kind === 'side' ? '5 4' : undefined}
        opacity={statusStyle.opacity}
      />

      {kindMarker ? (
        <text
          x={left + 12}
          y={y + 3.5}
          fill={KIND_MARKER_COLOR[node.kind]}
          fontSize={9}
          textAnchor="middle"
        >
          {kindMarker}
        </text>
      ) : null}

      <text x={left + 23} y={y + 3.5} fill={statusStyle.text} fontSize={7.5} opacity={0.72}>
        {node.id.split('-')[0]}
      </text>
      <text x={left + 45} y={y + 3.5} fill={statusStyle.text} fontSize={10}>
        {shortTitle(node.title)}
      </text>
      <text
        x={left + width - 11}
        y={y + 3.5}
        fill={statusStyle.stroke}
        fontSize={9}
        textAnchor="middle"
      >
        {statusStyle.icon}
      </text>
    </g>
  )
}

export function SkillTreeCanvas() {
  const layout = useMemo(() => createSkillTreeLayout(coreNodes), [])
  const progressState = useProgressStore((state) => state)
  const progressNodes = progressState.nodes
  const recentlyUnlockedNodeIds = progressState.recentlyUnlockedNodeIds
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [drawerNodeId, setDrawerNodeId] = useState<string | null>(null)
  const [pathTargetNodeId, setPathTargetNodeId] = useState<string | null>(null)
  const [hover, setHover] = useState<HoverState | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const [view, setView] = useState<CanvasViewport>({ ...DEFAULT_CANVAS_VIEWPORT })
  const [isPanning, setIsPanning] = useState(false)
  const canvasRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const viewRef = useRef(view)
  const dragRef = useRef<DragState | null>(null)

  function commitView(nextView: CanvasViewport) {
    viewRef.current = nextView
    setView(nextView)
  }

  function zoomBy(factor: number) {
    const anchor = { x: layout.width / 2, y: layout.height / 2 }
    commitView(zoomViewportAt(viewRef.current, viewRef.current.scale * factor, anchor))
  }

  function resetView() {
    dragRef.current = null
    setIsPanning(false)
    commitView({ ...DEFAULT_CANVAS_VIEWPORT })
  }

  function handleCanvasPointerDown(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0 || !svgRef.current) return

    const start = clientToCanvasPoint(svgRef.current, event.clientX, event.clientY)
    if (!start) return

    dragRef.current = {
      pointerId: event.pointerId,
      start,
      origin: { x: viewRef.current.x, y: viewRef.current.y },
    }
    svgRef.current.setPointerCapture(event.pointerId)
    setIsPanning(true)
  }

  function handleCanvasPointerMove(event: PointerEvent<SVGSVGElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId || !svgRef.current) return

    const current = clientToCanvasPoint(svgRef.current, event.clientX, event.clientY)
    if (!current) return

    commitView(
      panViewport(
        { ...viewRef.current, x: drag.origin.x, y: drag.origin.y },
        current.x - drag.start.x,
        current.y - drag.start.y,
      ),
    )
  }

  function handleCanvasPointerEnd(event: PointerEvent<SVGSVGElement>) {
    if (dragRef.current?.pointerId !== event.pointerId) return

    dragRef.current = null
    setIsPanning(false)
    svgRef.current?.releasePointerCapture(event.pointerId)
  }

  useEffect(() => {
    if (!drawerNodeId) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setDrawerNodeId(null)
        setSelectedNodeId(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [drawerNodeId])
  useEffect(() => {
    const focusId = searchParams.get('focus')
    if (!focusId) return

    const node = coreNodes.find((candidate) => candidate.id === focusId)
    if (!node) return

    const frame = requestAnimationFrame(() => {
      const layoutNode = layout.nodes.find((candidate) => candidate.node.id === node.id)
      if (!layoutNode) return

      const nextView = centerViewportOnPoint(
        viewRef.current,
        { x: layoutNode.x, y: layoutNode.y },
        { x: layout.width, y: layout.height },
        Math.max(viewRef.current.scale, 1),
      )
      viewRef.current = nextView
      setView(nextView)
      setSelectedNodeId(node.id)
      setPathTargetNodeId(node.id)
      setHover(null)
      setSearchParams({}, { replace: true })
    })

    return () => cancelAnimationFrame(frame)
  }, [layout, searchParams, setSearchParams])
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    function handleWheel(event: WheelEvent) {
      event.preventDefault()
      const currentSvg = svgRef.current
      if (!currentSvg) return

      const anchor = clientToCanvasPoint(currentSvg, event.clientX, event.clientY)
      if (!anchor) return

      const factor = Math.exp(-event.deltaY * 0.0015)
      const nextView = zoomViewportAt(
        viewRef.current,
        viewRef.current.scale * factor,
        anchor,
      )
      viewRef.current = nextView
      setView(nextView)
    }

    svg.addEventListener('wheel', handleWheel, { passive: false })
    return () => svg.removeEventListener('wheel', handleWheel)
  }, [])

  const pathHighlight = useMemo(
    () =>
      pathTargetNodeId
        ? collectUpstreamPath(coreNodes, pathTargetNodeId)
        : { nodeIds: [], edgeIds: [] },
    [pathTargetNodeId],
  )
  const highlightedNodeIds = useMemo(() => new Set(pathHighlight.nodeIds), [pathHighlight])
  const highlightedEdgeIds = useMemo(() => new Set(pathHighlight.edgeIds), [pathHighlight])
  const recentlyUnlockedIds = useMemo(
    () => new Set(recentlyUnlockedNodeIds),
    [recentlyUnlockedNodeIds],
  )
  const recommendations = useMemo(
    () => nextRecommended(coreNodes, progressState),
    [progressState],
  )
  const pathTargetNode = pathTargetNodeId
    ? coreNodes.find((node) => node.id === pathTargetNodeId)
    : undefined
  const drawerNode = drawerNodeId
    ? coreNodes.find((node) => node.id === drawerNodeId)
    : undefined
  const drawerStatus = drawerNode
    ? (progressNodes[drawerNode.id]?.status ?? 'locked')
    : undefined
  const drawerPrerequisites = drawerNode
    ? drawerNode.prerequisites.flatMap((prerequisiteId) => {
        const prerequisite = coreNodes.find((candidate) => candidate.id === prerequisiteId)
        return prerequisite
          ? [
              {
                node: prerequisite,
                status: progressNodes[prerequisite.id]?.status ?? ('locked' as const),
              },
            ]
          : []
      })
    : []
  const hoveredLayoutNode = hover
    ? layout.nodes.find((node) => node.node.id === hover.nodeId)
    : undefined
  const hoveredNode = hoveredLayoutNode?.node
  const hoveredStatus = hoveredNode
    ? (progressNodes[hoveredNode.id]?.status ?? 'locked')
    : undefined

  function locateNode(node: SkillNode) {
    const layoutNode = layout.nodes.find((candidate) => candidate.node.id === node.id)
    if (!layoutNode) return

    commitView(
      centerViewportOnPoint(
        viewRef.current,
        { x: layoutNode.x, y: layoutNode.y },
        { x: layout.width, y: layout.height },
        Math.max(viewRef.current.scale, 1),
      ),
    )
    setSelectedNodeId(node.id)
    setPathTargetNodeId(node.id)
    setHover(null)
  }

  function masterDrawerNode() {
    if (!drawerNode || drawerStatus === 'locked' || drawerStatus === 'mastered') return
    useProgressStore.getState().masterNode(drawerNode.id)
  }

  function openNodeDrawer(nodeId: string) {



    setSelectedNodeId(nodeId)
    setDrawerNodeId(nodeId)
    setPathTargetNodeId(null)
    setHover(null)
  }

  function closeNodeDrawer() {
    setDrawerNodeId(null)
    setSelectedNodeId(null)
  }

  function goToRecommended(node: SkillNode) {
    locateNode(node)
    openNodeDrawer(node.id)
  }
  function handleHover(event: MouseEvent<SVGGElement>, nodeId: string) {
    const container = canvasRef.current
    if (!container) return

    const rect = container.getBoundingClientRect()
    const tooltipWidth = 264
    const x = Math.min(event.clientX - rect.left + 16, Math.max(12, rect.width - tooltipWidth - 12))
    const y = Math.max(12, event.clientY - rect.top - 18)
    setHover({ nodeId, x, y })
  }

  return (
    <section data-tour="skill-canvas" className="space-y-5">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300/75">
            Java Core
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            核心技能树
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            按 7 个学习层级展开 57 个知识点。节点状态由学习进度实时驱动，悬停查看摘要，点击标记当前节点。
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 text-xs text-slate-400 lg:w-80">
          <SkillTreeSearch nodes={coreNodes} onSelect={locateNode} />
          <div className="flex flex-wrap gap-2">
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
        </div>
      </header>

      <div className="overflow-x-auto rounded-2xl border border-cyan-300/20 bg-[#020617] shadow-[0_24px_80px_rgb(2_6_23_/_0.55)]">
        <div data-tour="status-legend" className="flex min-w-[1120px] flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-4">
            {(['locked', 'available', 'in-progress', 'mastered'] as const).map((status) => (
              <span key={status} className="flex items-center gap-1.5">
                <span style={{ color: STATUS_META[status].stroke }}>{STATUS_META[status].icon}</span>
                {STATUS_META[status].label}
              </span>
            ))}
            <span className="h-3 w-px bg-white/10" aria-hidden="true" />
            <span className="flex items-center gap-1.5">
              <span className="text-cyan-300">◆</span> 关键
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-amber-300">★</span> 里程碑
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-slate-400">◇</span> 支线
            </span>
          </div>
          {pathTargetNode ? (
            <span className="flex items-center gap-2 text-cyan-200/80">
              路径：{pathTargetNode.title}
              <button
                type="button"
                onClick={() => setPathTargetNodeId(null)}
                className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-slate-400 hover:text-white"
              >
                清除
              </button>
            </span>
          ) : (
            <span>自研 SVG · 滚轮缩放 · 拖拽平移</span>
          )}
        </div>

        <div ref={canvasRef} className="relative">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            role="img"
            aria-labelledby="skill-tree-title skill-tree-description"
            className={[
              'block h-auto min-w-[1120px] w-full touch-none select-none',
              isPanning ? 'cursor-grabbing' : 'cursor-grab',
            ].join(' ')}
            preserveAspectRatio="xMidYMid meet"
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerEnd}
            onPointerCancel={handleCanvasPointerEnd}
          >
            <title id="skill-tree-title">Java 核心技能树</title>
            <desc id="skill-tree-description">
              57 个节点按 7 个业务层级分列，颜色表示锁定、可学、学习中和已掌握状态。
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
              <filter id="node-glow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="edge-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="1.8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect width={layout.width} height={layout.height} fill="#020617" />
            <g transform={`translate(${view.x} ${view.y}) scale(${view.scale})`}>
              <rect
                width={layout.width}
                height={layout.height}
                fill="url(#skill-grid)"
                opacity="0.45"
              />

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
                <text x={level.x} y={47} fill="#35526f" fontSize={8} textAnchor="middle">
                  {level.count} 节点
                </text>
              </g>
            ))}

            <g aria-label="前置依赖连线">
              {layout.edges.map((edge) => {
                const hasPath = Boolean(pathTargetNodeId)
                const highlighted = hasPath && highlightedEdgeIds.has(edge.id)

                return (
                  <path
                    key={edge.id}
                    data-edge-id={edge.id}
                    d={edge.path}
                    fill="none"
                    stroke={highlighted ? '#67e8f9' : edge.sameLevel ? '#43698d' : '#31577d'}
                    strokeWidth={highlighted ? 2 : edge.sameLevel ? 1 : 1.1}
                    strokeDasharray={edge.sameLevel && !highlighted ? '4 4' : undefined}
                    opacity={hasPath ? (highlighted ? 0.95 : 0.08) : edge.sameLevel ? 0.65 : 0.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    filter={highlighted ? 'url(#edge-glow)' : undefined}
                    markerEnd="url(#skill-arrow)"
                  />
                )
              })}
            </g>

            <g aria-label="技能节点">
              {layout.nodes.map((layoutNode) => (
                <SkillNodeShape
                  key={layoutNode.node.id}
                  layoutNode={layoutNode}
                  status={progressNodes[layoutNode.node.id]?.status ?? 'locked'}
                  selected={selectedNodeId === layoutNode.node.id}
                  dimmed={Boolean(pathTargetNodeId) && !highlightedNodeIds.has(layoutNode.node.id)}
                  unlocking={recentlyUnlockedIds.has(layoutNode.node.id)}
                  onSelect={setSelectedNodeId}
                  onActivate={openNodeDrawer}
                  onHover={handleHover}
                  onLeave={() => setHover(null)}
                />
              ))}
            </g>
            </g>
          </svg>

          <div className="absolute right-3 top-3 z-30 flex items-center gap-1 rounded-xl border border-white/10 bg-[#071426]/90 p-1 shadow-lg backdrop-blur">
            <button
              type="button"
              onClick={() => zoomBy(1 / 1.18)}
              aria-label="缩小画布"
              className="grid size-8 place-items-center rounded-lg text-lg text-slate-300 hover:bg-white/8 hover:text-white"
            >
              −
            </button>
            <span
              aria-live="polite"
              className="min-w-12 text-center text-[10px] font-medium text-slate-400"
            >
              {Math.round(view.scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => zoomBy(1.18)}
              aria-label="放大画布"
              className="grid size-8 place-items-center rounded-lg text-lg text-slate-300 hover:bg-white/8 hover:text-white"
            >
              +
            </button>
            <button
              type="button"
              onClick={resetView}
              aria-label="复位画布"
              className="rounded-lg px-2 py-2 text-[10px] font-medium text-slate-400 hover:bg-white/8 hover:text-white"
            >
              复位
            </button>
          </div>

          {hoveredNode && hoveredStatus && hover ? (
            <div
              role="tooltip"
              className="pointer-events-none absolute z-20 w-64 rounded-xl border border-cyan-300/20 bg-[#071426]/95 p-3 shadow-[0_18px_60px_rgb(0_0_0_/_0.5)] backdrop-blur"
              style={{ left: hover.x, top: hover.y }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-cyan-300/70">
                    {hoveredNode.id.split('-')[0]} · L{hoveredNode.level}
                  </p>
                  <h3 className="mt-1 text-sm font-semibold text-slate-100">
                    {hoveredNode.title}
                  </h3>
                </div>
                <span
                  className="shrink-0 rounded-md border px-1.5 py-0.5 text-[10px]"
                  style={{
                    color: STATUS_META[hoveredStatus].stroke,
                    borderColor: `${STATUS_META[hoveredStatus].stroke}66`,
                  }}
                >
                  {STATUS_META[hoveredStatus].label}
                </span>
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-400">{hoveredNode.content.summary}</p>
              <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2 text-[10px] text-slate-500">
                <span>约 {hoveredNode.estimatedMinutes} 分钟</span>
                <span>+{hoveredNode.xp} XP</span>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <p className="text-xs leading-5 text-slate-500">
        搜索支持节点名与标签；定位后自动居中并高亮从起点到目标节点的上游路径。点击节点会打开右侧详情抽屉。
      </p>

      <NextStepCard recommendations={recommendations} onSelect={goToRecommended} />

      {drawerNode && drawerStatus ? (
        <NodeDetailDrawer
          node={drawerNode}
          status={drawerStatus}
          prerequisites={drawerPrerequisites}
          onMaster={masterDrawerNode}
          onClose={closeNodeDrawer}
        />
      ) : null}
    </section>
  )
}
