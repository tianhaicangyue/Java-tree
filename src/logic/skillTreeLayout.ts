import type { SkillNode } from '../data/types'

const NODE_WIDTH = 158
const NODE_HEIGHT = 46
const COLUMN_GAP = 248
const ROW_GAP = 64
const SIDE_PADDING = 88
const CONTENT_TOP = 96
const CONTENT_BOTTOM = 82

const LEVEL_LABELS = [
  'L0 启程',
  'L1 语言基础',
  'L2 面向对象',
  'L3 常用类与集合',
  'L4 IO 与文件',
  'L5 并发与进阶',
  'L6 工程实践',
] as const

export interface SkillTreeLayoutNode {
  node: SkillNode
  column: number
  row: number
  x: number
  y: number
  width: number
  height: number
}

export interface SkillTreeLayoutEdge {
  id: string
  sourceId: string
  targetId: string
  path: string
  sameLevel: boolean
}

export interface SkillTreeLevel {
  level: number
  label: string
  x: number
  width: number
  count: number
}

export interface SkillTreeLayout {
  width: number
  height: number
  maxRows: number
  nodes: SkillTreeLayoutNode[]
  edges: SkillTreeLayoutEdge[]
  levels: SkillTreeLevel[]
}

interface PlacedPosition {
  level: number
  row: number
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}

function createEdgePath(
  source: SkillTreeLayoutNode,
  target: SkillTreeLayoutNode,
): string {
  if (source.column === target.column) {
    const x = round(source.x)
    const sourceY = round(source.y + source.height / 2)
    const targetY = round(target.y - target.height / 2)
    const laneX = round(x + source.width / 2 + 16 + ((source.row + target.row) % 3) * 8)

    return `M ${x} ${sourceY} C ${laneX} ${round(sourceY + 18)}, ${laneX} ${round(targetY - 18)}, ${x} ${targetY}`
  }

  const sourceX = round(source.x + source.width / 2)
  const targetX = round(target.x - target.width / 2)
  const curve = round((targetX - sourceX) * 0.45)

  return `M ${sourceX} ${round(source.y)} C ${round(sourceX + curve)} ${round(source.y)}, ${round(targetX - curve)} ${round(target.y)}, ${targetX} ${round(target.y)}`
}

/**
 * 按业务 level 固定分列。
 *
 * 同层节点使用拓扑排序，确保同层依赖始终从上向下；多个候选节点按前置重心排序，
 * 尽量减少跨列连线的交叉。
 */
export function createSkillTreeLayout(nodes: readonly SkillNode[]): SkillTreeLayout {
  if (nodes.length === 0) {
    return { width: 0, height: 0, maxRows: 0, nodes: [], edges: [], levels: [] }
  }

  const maxLevel = Math.max(...nodes.map((node) => node.level))
  const grouped = Array.from({ length: maxLevel + 1 }, () => [] as SkillNode[])

  for (const node of nodes) {
    grouped[node.level].push(node)
  }

  const levelCounts = grouped.map((levelNodes) => levelNodes.length)
  const maxRows = Math.max(...levelCounts)
  const placed = new Map<string, PlacedPosition>()
  const orderedLevels: SkillNode[][] = []

  const normalizedPosition = (position: PlacedPosition): number => {
    const count = levelCounts[position.level]
    return count <= 1 ? 0.5 : position.row / (count - 1)
  }

  for (let level = 0; level < grouped.length; level += 1) {
    const levelNodes = grouped[level]
    const levelIds = new Set(levelNodes.map((node) => node.id))
    const originalIndex = new Map(levelNodes.map((node, index) => [node.id, index]))
    const indegree = new Map(levelNodes.map((node) => [node.id, 0]))
    const outgoing = new Map<string, string[]>()

    for (const node of levelNodes) {
      for (const prerequisiteId of node.prerequisites) {
        if (!levelIds.has(prerequisiteId)) continue
        indegree.set(node.id, (indegree.get(node.id) ?? 0) + 1)
        const children = outgoing.get(prerequisiteId) ?? []
        children.push(node.id)
        outgoing.set(prerequisiteId, children)
      }
    }

    const ordered: SkillNode[] = []
    const remaining = new Set(levelNodes.map((node) => node.id))

    while (remaining.size > 0) {
      const candidates = levelNodes.filter(
        (node) => remaining.has(node.id) && (indegree.get(node.id) ?? 0) === 0,
      )

      if (candidates.length === 0) {
        throw new Error(`发现同层循环依赖：level ${level}`)
      }

      candidates.sort((left, right) => {
        const barycenter = (node: SkillNode) => {
          if (node.prerequisites.length === 0) return 0.5
          const positions = node.prerequisites
            .map((id) => placed.get(id))
            .filter((position): position is PlacedPosition => Boolean(position))
          return positions.length === 0
            ? 0.5
            : positions.reduce((sum, position) => sum + normalizedPosition(position), 0) /
                positions.length
        }

        return (
          barycenter(left) - barycenter(right) ||
          (originalIndex.get(left.id) ?? 0) - (originalIndex.get(right.id) ?? 0)
        )
      })

      const next = candidates[0]
      ordered.push(next)
      remaining.delete(next.id)
      placed.set(next.id, { level, row: ordered.length - 1 })

      for (const childId of outgoing.get(next.id) ?? []) {
        indegree.set(childId, Math.max(0, (indegree.get(childId) ?? 0) - 1))
      }
    }

    orderedLevels[level] = ordered
  }

  const contentHeight = (maxRows - 1) * ROW_GAP
  const height = CONTENT_TOP + contentHeight + CONTENT_BOTTOM
  const width = SIDE_PADDING * 2 + NODE_WIDTH + maxLevel * COLUMN_GAP
  const layoutNodes: SkillTreeLayoutNode[] = []
  const nodeById = new Map<string, SkillTreeLayoutNode>()

  for (let level = 0; level < orderedLevels.length; level += 1) {
    const ordered = orderedLevels[level]
    const count = ordered.length

    for (let row = 0; row < ordered.length; row += 1) {
      const node = ordered[row]
      const layoutNode: SkillTreeLayoutNode = {
        node,
        column: level,
        row,
        x: round(SIDE_PADDING + NODE_WIDTH / 2 + level * COLUMN_GAP),
        y: round(CONTENT_TOP + contentHeight / 2 + (row - (count - 1) / 2) * ROW_GAP),
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
      }
      layoutNodes.push(layoutNode)
      nodeById.set(node.id, layoutNode)
    }
  }

  const edges: SkillTreeLayoutEdge[] = []
  for (const node of nodes) {
    const target = nodeById.get(node.id)
    if (!target) continue

    for (const prerequisiteId of node.prerequisites) {
      const source = nodeById.get(prerequisiteId)
      if (!source) continue

      edges.push({
        id: `${prerequisiteId}->${node.id}`,
        sourceId: prerequisiteId,
        targetId: node.id,
        path: createEdgePath(source, target),
        sameLevel: source.column === target.column,
      })
    }
  }

  const levels: SkillTreeLevel[] = orderedLevels.map((levelNodes, level) => ({
    level,
    label: LEVEL_LABELS[level] ?? `L${level}`,
    x: round(SIDE_PADDING + NODE_WIDTH / 2 + level * COLUMN_GAP),
    width: NODE_WIDTH + 58,
    count: levelNodes.length,
  }))

  return { width, height, maxRows, nodes: layoutNodes, edges, levels }
}
