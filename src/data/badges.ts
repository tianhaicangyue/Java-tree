import { coreNodes } from './core'
import type { Badge, ProgressState } from './types'

export interface AchievementDefinition extends Badge {
  condition: (progress: ProgressState) => boolean
}

function masteredIds(progress: ProgressState): Set<string> {
  return new Set(
    Object.entries(progress.nodes)
      .filter(([, node]) => node.status === 'mastered')
      .map(([id]) => id),
  )
}

function masteredCount(progress: ProgressState): number {
  return masteredIds(progress).size
}

function allMastered(progress: ProgressState, ids: readonly string[]): boolean {
  const mastered = masteredIds(progress)
  return ids.every((id) => mastered.has(id))
}

/** 计算连续打卡的最长天数。 */
export function longestCheckinStreak(dates: readonly string[]): number {
  const days = [...new Set(dates)]
    .map((date) => Date.parse(`${date}T00:00:00Z`))
    .filter((time) => Number.isFinite(time))
    .map((time) => Math.floor(time / 86_400_000))
    .sort((left, right) => left - right)

  let best = 0
  let current = 0
  let previous: number | undefined

  for (const day of days) {
    current = previous !== undefined && day === previous + 1 ? current + 1 : 1
    best = Math.max(best, current)
    previous = day
  }

  return best
}

const oopCoreIds = coreNodes
  .filter((node) => node.level === 2 && node.kind === 'core')
  .map((node) => node.id)
const milestoneIds = coreNodes
  .filter((node) => node.kind === 'milestone')
  .map((node) => node.id)
const allNodeIds = coreNodes.map((node) => node.id)

export const badgeDefinitions: AchievementDefinition[] = [
  {
    id: 'starter',
    title: '启程者',
    description: '完成 6 步新手引导。',
    icon: '🌟',
    condition: (progress) => progress.badges.includes('starter'),
  },
  {
    id: 'first-mastery',
    title: '初出茅庐',
    description: '点亮第一个技能节点。',
    icon: '🌱',
    condition: (progress) => masteredCount(progress) >= 1,
  },
  {
    id: 'light-10',
    title: '点亮十星',
    description: '累计点亮 10 个技能节点。',
    icon: '🎯',
    condition: (progress) => masteredCount(progress) >= 10,
  },
  {
    id: 'oop-complete',
    title: 'OOP 全支',
    description: '完成面向对象层级的所有主干节点。',
    icon: '🧬',
    condition: (progress) => allMastered(progress, oopCoreIds),
  },
  {
    id: 'milestone-hunter',
    title: '里程碑猎手',
    description: '完成全部实战里程碑。',
    icon: '🏁',
    condition: (progress) => allMastered(progress, milestoneIds),
  },
  {
    id: 'streak-3',
    title: '三日不断',
    description: '连续打卡 3 天。',
    icon: '🔥',
    condition: (progress) => longestCheckinStreak(progress.checkin) >= 3,
  },
  {
    id: 'xp-1000',
    title: '千点修行',
    description: '累计获得 1000 技能点。',
    icon: '💎',
    condition: (progress) => progress.xp >= 1000,
  },
  {
    id: 'tree-complete',
    title: '技能树大师',
    description: '点亮全部 57 个技能节点。',
    icon: '👑',
    condition: (progress) => allMastered(progress, allNodeIds),
  },
]

export function getBadgeDefinition(id: string): AchievementDefinition | undefined {
  return badgeDefinitions.find((badge) => badge.id === id)
}

/** 返回当前进度新命中的成就，不重复返回已获得徽章。 */
export function evaluateNewAchievements(progress: ProgressState): AchievementDefinition[] {
  return badgeDefinitions.filter(
    (badge) => !progress.badges.includes(badge.id) && badge.condition(progress),
  )
}
