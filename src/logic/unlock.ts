import type { ProgressState, SkillNode } from '../data/types'

/** 节点自身是否已经掌握。 */
export function isMastered(node: SkillNode, progress: ProgressState): boolean {
  return progress.nodes[node.id]?.status === 'mastered'
}

/**
 * 节点是否满足解锁条件。
 *
 * 可解锁 ⇔ 自身未掌握，且所有前置节点均已掌握。
 * 这里只判断依赖资格；学习中节点仍可能满足解锁条件。
 */
export function isUnlocked(node: SkillNode, progress: ProgressState): boolean {
  if (isMastered(node, progress)) return false

  return node.prerequisites.every(
    (prerequisiteId) => progress.nodes[prerequisiteId]?.status === 'mastered',
  )
}

/**
 * 返回当前可推荐的节点，保持传入节点顺序。
 *
 * 学习中节点不重复进入候选；排序与推荐优先级由 T2.3 负责。
 */
export function nextAvailable(nodes: readonly SkillNode[], progress: ProgressState): SkillNode[] {
  return nodes.filter((node) => {
    const status = progress.nodes[node.id]?.status
    if (status === 'in-progress' || status === 'mastered') return false

    return isUnlocked(node, progress)
  })
}
