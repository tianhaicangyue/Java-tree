import type { Graph as G6Graph } from '@antv/g6'
import { useEffect, useMemo, useRef, useState } from 'react'
import { coreNodes } from '../data/core'
import { toSkillGraphData } from '../logic/skillGraphData'

type RankDirection = 'LR' | 'TB'

const GRAPH_HEIGHT = 760

function getInitialRankdir(): RankDirection {
  if (typeof window === 'undefined') return 'LR'
  return new URLSearchParams(window.location.search).get('rankdir')?.toUpperCase() === 'TB'
    ? 'TB'
    : 'LR'
}

function getInitialZoom(): number | undefined {
  if (typeof window === 'undefined') return undefined
  const zoom = Number(new URLSearchParams(window.location.search).get('zoom'))
  return Number.isFinite(zoom) && zoom >= 0.2 && zoom <= 2 ? zoom : undefined
}

export function SkillGraphSpike() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [rankdir, setRankdir] = useState<RankDirection>(getInitialRankdir)
  const [error, setError] = useState<string | null>(null)
  const initialZoom = useMemo(() => getInitialZoom(), [])
  const graphData = useMemo(() => toSkillGraphData(coreNodes), [])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let cancelled = false
    let graph: G6Graph | null = null

    void import('@antv/g6')
      .then(({ Graph }) => {
        if (cancelled) return

        graph = new Graph({
          container,
          width: container.clientWidth,
          height: GRAPH_HEIGHT,
          data: graphData,
          autoFit: initialZoom ? { type: 'center' } : 'view',
          zoom: initialZoom,
          padding: 28,
          animation: false,
          layout: {
            type: 'antv-dagre',
            rankdir,
            align: 'UL',
            nodesep: rankdir === 'LR' ? 22 : 42,
            ranksep: rankdir === 'LR' ? 74 : 92,
            controlPoints: true,
            edgeLabelSpace: false,
          },
          node: {
            type: 'rect',
            style: {
              port: false,
            },
          },
          edge: {
            type: 'polyline',
            style: {
              stroke: '#31577d',
              lineWidth: 1,
              opacity: 0.78,
              endArrow: true,
              endArrowSize: 7,
              endArrowFill: '#5b8fbd',
            },
          },
          behaviors: ['drag-canvas', 'zoom-canvas'],
        })

        return graph.render()
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : 'G6 图渲染失败')
        }
      })

    return () => {
      cancelled = true
      graph?.destroy()
    }
  }, [graphData, initialZoom, rankdir])

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300/75">
            Technical Spike
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            57 节点 DAG 布局
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            使用 G6 Graph + antv-dagre 渲染真实技能树，检查多层前置与 78 条连线是否可读。拖拽平移，滚轮缩放。
          </p>
        </div>

        <div
          role="group"
          aria-label="布局方向"
          className="inline-flex w-fit rounded-xl border border-white/10 bg-slate-950/70 p-1"
        >
          {([
            ['LR', '横向 LR'],
            ['TB', '纵向 TB'],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={rankdir === value}
              onClick={() => {
                setError(null)
                setRankdir(value)
              }}
              className={[
                'rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                rankdir === value
                  ? 'bg-cyan-400/15 text-cyan-100'
                  : 'text-slate-400 hover:text-slate-100',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <div className="rounded-xl border border-amber-300/20 bg-amber-400/8 px-4 py-3 text-sm leading-6 text-amber-100/90">
        <span className="mr-2 font-semibold text-amber-200">Spike 结论</span>
        antv-dagre 能自动分层，但业务 level 与 dagre rank 不一致，跨层长边斜穿，6.7 的多条入边形成密集汇聚。因此 D1 调整为自研 SVG 按层布局。
      </div>
      <div className="overflow-hidden rounded-2xl border border-cyan-300/20 bg-[#020617] shadow-[0_24px_80px_rgb(2_6_23_/_0.55)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 px-4 py-3 text-xs text-slate-500">
          <span>57 节点 · 78 条有向边 · 19 个多前置节点</span>
          <span>antv-dagre / polyline / controlPoints</span>
        </div>
        <div ref={containerRef} className="h-[760px] w-full">
          {error ? (
            <div className="grid h-full place-items-center px-6 text-center text-sm text-rose-300">
              {error}
            </div>
          ) : null}
        </div>
      </div>

      <p className="text-xs leading-5 text-slate-500">
        本图保留为 T3.0 对照样张；T3.1 将改用按业务 level 分列的自研 SVG 画布。
      </p>
    </section>
  )
}
