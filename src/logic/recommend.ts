import type { ProgressState, SkillNode } from '../data/types'
import { nextAvailable } from './unlock'

function recommendationRank(node: SkillNode): number {
  if (node.kind === 'milestone') return 0
  if (node.key) return 1
  if (node.kind === 'core') return 2
  return 3
}

/**
 * 生成“下一步该学什么”的候选序列。
 *
 * 排序规则：
 * 1. 层级升序
 * 2. 同层内：里程碑 → 关键节点 → 普通主干 → 可选支线
 * 3. 其余保持原始节点顺序
 */
export function nextRecommended(
  nodes: readonly SkillNode[],
  progress: ProgressState,
): SkillNode[] {
  return nextAvailable(nodes, progress)
    .map((node, index) => ({ node, index }))
    .sort(
      (left, right) =>
        left.node.level - right.node.level ||
        recommendationRank(left.node) - recommendationRank(right.node) ||
        left.index - right.index,
    )
    .map(({ node }) => node)
}
