import type { SkillNode } from '../data/types'

export interface SkillPathHighlight {
  nodeIds: string[]
  edgeIds: string[]
}

/** 收集目标节点及其全部上游前置，用于“从根到当前节点”的路径高亮。 */
export function collectUpstreamPath(
  nodes: readonly SkillNode[],
  targetId: string,
): SkillPathHighlight {
  const byId = new Map(nodes.map((node) => [node.id, node]))
  if (!byId.has(targetId)) return { nodeIds: [], edgeIds: [] }

  const visited = new Set<string>()
  const stack = [targetId]

  while (stack.length > 0) {
    const nodeId = stack.pop()
    if (!nodeId || visited.has(nodeId)) continue
    visited.add(nodeId)

    const node = byId.get(nodeId)
    for (const prerequisiteId of node?.prerequisites ?? []) {
      if (byId.has(prerequisiteId) && !visited.has(prerequisiteId)) {
        stack.push(prerequisiteId)
      }
    }
  }

  const edgeIds: string[] = []
  for (const node of nodes) {
    if (!visited.has(node.id)) continue

    for (const prerequisiteId of node.prerequisites) {
      if (visited.has(prerequisiteId)) {
        edgeIds.push(`${prerequisiteId}->${node.id}`)
      }
    }
  }

  return { nodeIds: [...visited], edgeIds }
}
