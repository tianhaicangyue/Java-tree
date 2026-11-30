import type { SkillNode } from '../data/types'

function scoreNode(node: SkillNode, query: string): number {
  const title = node.title.toLocaleLowerCase('zh-CN')

  if (title === query) return 0
  if (title.startsWith(query)) return 1
  if (title.includes(query)) return 2
  if (node.tags.some((tag) => tag.toLocaleLowerCase('zh-CN').includes(query))) return 3

  return Number.POSITIVE_INFINITY
}

/** 按标题或标签搜索节点；结果按匹配强度、层级和原始顺序排列。 */
export function searchSkillNodes(nodes: readonly SkillNode[], rawQuery: string): SkillNode[] {
  const query = rawQuery.trim().toLocaleLowerCase('zh-CN')
  if (!query) return []

  const originalIndex = new Map(nodes.map((node, index) => [node.id, index]))

  return nodes
    .map((node) => ({ node, score: scoreNode(node, query) }))
    .filter(({ score }) => Number.isFinite(score))
    .sort(
      (left, right) =>
        left.score - right.score ||
        left.node.level - right.node.level ||
        (originalIndex.get(left.node.id) ?? 0) - (originalIndex.get(right.node.id) ?? 0),
    )
    .map(({ node }) => node)
}
