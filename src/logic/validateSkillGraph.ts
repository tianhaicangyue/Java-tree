import type { SkillNode } from '../data/types'

export type SkillGraphIssue =
  | {
      type: 'duplicate-id'
      id: string
      occurrences: number
    }
  | {
      type: 'missing-prerequisite'
      nodeId: string
      prerequisiteId: string
    }
  | {
      type: 'cycle'
      path: string[]
    }

export interface SkillGraphValidation {
  valid: boolean
  issues: SkillGraphIssue[]
}

const VISITING = 1
const VISITED = 2

/**
 * 校验技能树数据是否构成合法 DAG。
 *
 * 检查项：
 * 1. 节点 id 唯一
 * 2. prerequisites 引用的 id 均存在
 * 3. 依赖图中不存在环（DFS 三色标记）
 */
export function validateSkillGraph(nodes: readonly SkillNode[]): SkillGraphValidation {
  const issues: SkillGraphIssue[] = []
  const idCounts = new Map<string, number>()
  const nodeById = new Map<string, SkillNode>()

  for (const node of nodes) {
    idCounts.set(node.id, (idCounts.get(node.id) ?? 0) + 1)
    if (!nodeById.has(node.id)) {
      nodeById.set(node.id, node)
    }
  }

  for (const [id, occurrences] of idCounts) {
    if (occurrences > 1) {
      issues.push({ type: 'duplicate-id', id, occurrences })
    }
  }

  for (const node of nodes) {
    for (const prerequisiteId of node.prerequisites) {
      if (!nodeById.has(prerequisiteId)) {
        issues.push({
          type: 'missing-prerequisite',
          nodeId: node.id,
          prerequisiteId,
        })
      }
    }
  }

  const states = new Map<string, number>()
  const path: string[] = []
  const reportedCycles = new Set<string>()

  function visit(nodeId: string) {
    states.set(nodeId, VISITING)
    path.push(nodeId)

    const node = nodeById.get(nodeId)
    for (const prerequisiteId of node?.prerequisites ?? []) {
      if (!nodeById.has(prerequisiteId)) continue

      const state = states.get(prerequisiteId) ?? 0
      if (state === 0) {
        visit(prerequisiteId)
        continue
      }

      if (state === VISITING) {
        const cycleStart = path.indexOf(prerequisiteId)
        const cyclePath = [...path.slice(cycleStart), prerequisiteId]
        const cycleKey = [...new Set(cyclePath)].sort().join('|')

        if (!reportedCycles.has(cycleKey)) {
          reportedCycles.add(cycleKey)
          issues.push({ type: 'cycle', path: cyclePath })
        }
      }
    }

    path.pop()
    states.set(nodeId, VISITED)
  }

  for (const nodeId of nodeById.keys()) {
    if ((states.get(nodeId) ?? 0) === 0) {
      visit(nodeId)
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  }
}
