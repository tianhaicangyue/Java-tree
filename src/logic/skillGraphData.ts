import type { EdgeData, GraphData, NodeData } from '@antv/g6'
import type { SkillNode } from '../data/types'

const KIND_STYLE = {
  core: {
    fill: '#0b1735',
    stroke: '#2d8cff',
    labelFill: '#dbeafe',
  },
  side: {
    fill: '#111827',
    stroke: '#64748b',
    labelFill: '#cbd5e1',
  },
  milestone: {
    fill: '#241b10',
    stroke: '#fbbf24',
    labelFill: '#fde68a',
  },
} as const

function shortLabel(node: SkillNode): string {
  const number = node.id.split('-')[0]
  const title = node.title.length > 12 ? `${node.title.slice(0, 12)}…` : node.title
  const marker = node.kind === 'milestone' ? '★ ' : node.kind === 'side' ? '◇ ' : node.key ? '◆ ' : ''

  return `${marker}${number} ${title}`
}

/** 将技能树业务数据转换为 G6 Graph 所需的节点与边。 */
export function toSkillGraphData(nodes: readonly SkillNode[]): GraphData {
  const nodeIds = new Set(nodes.map((node) => node.id))

  const graphNodes: NodeData[] = nodes.map((node) => {
    const colors = KIND_STYLE[node.kind]

    return {
      id: node.id,
      data: {
        title: node.title,
        level: node.level,
        kind: node.kind,
        key: node.key ?? false,
      },
      style: {
        size: [136, 38],
        radius: 8,
        fill: colors.fill,
        stroke: node.key && node.kind === 'core' ? '#22d3ee' : colors.stroke,
        lineWidth: node.key ? 2 : 1,
        labelText: shortLabel(node),
        labelFill: colors.labelFill,
        labelFontSize: 10,
        labelFontFamily: 'Inter, "Noto Sans SC", sans-serif',
        cursor: 'pointer',
      },
    }
  })

  const graphEdges: EdgeData[] = nodes.flatMap((node) =>
    node.prerequisites
      .filter((prerequisiteId) => nodeIds.has(prerequisiteId))
      .map((prerequisiteId) => ({
        id: `${prerequisiteId}->${node.id}`,
        source: prerequisiteId,
        target: node.id,
        data: { prerequisiteId, nodeId: node.id },
      })),
  )

  return { nodes: graphNodes, edges: graphEdges }
}
