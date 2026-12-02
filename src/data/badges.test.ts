import { describe, expect, it } from 'vitest'
import { levelFor } from '../logic/level'
import { coreNodes } from './core'
import { badgeDefinitions, evaluateNewAchievements, longestCheckinStreak } from './badges'
import { createInitialProgress } from '../store/progressDefaults'

function progressWithMastered(ids: string[]) {
  const progress = createInitialProgress()
  for (const id of ids) {
    if (progress.nodes[id]) {
      progress.nodes[id] = {
        status: 'mastered',
        progress: 100,
        updatedAt: '2026-12-02T00:00:00.000Z',
      }
    }
  }
  progress.xp = ids.reduce((sum, id) => sum + (coreNodes.find((node) => node.id === id)?.xp ?? 0), 0)
  progress.level = levelFor(progress.xp)
  return progress
}

describe('achievement definitions', () => {
  it('has unique badge ids and includes the onboarding starter badge', () => {
    expect(new Set(badgeDefinitions.map((badge) => badge.id)).size).toBe(badgeDefinitions.length)
    expect(badgeDefinitions.some((badge) => badge.id === 'starter')).toBe(true)
  })

  it('awards the first-mastery badge', () => {
    const earned = evaluateNewAchievements(progressWithMastered(['0.1-认识Java']))

    expect(earned.map((badge) => badge.id)).toContain('first-mastery')
  })

  it('does not return badges the user already owns', () => {
    const progress = progressWithMastered(['0.1-认识Java'])
    progress.badges = ['first-mastery']

    expect(evaluateNewAchievements(progress).map((badge) => badge.id)).not.toContain('first-mastery')
  })

  it('awards light-10 and OOP completion', () => {
    const progress = progressWithMastered(coreNodes.slice(0, 10).map((node) => node.id))
    const ids = evaluateNewAchievements(progress).map((badge) => badge.id)

    expect(ids).toContain('light-10')
  })

  it('awards OOP completion when all level-2 core nodes are mastered', () => {
    const ids = coreNodes
      .filter((node) => node.level === 2 && node.kind === 'core')
      .map((node) => node.id)

    expect(evaluateNewAchievements(progressWithMastered(ids)).map((badge) => badge.id)).toContain(
      'oop-complete',
    )
  })

  it('awards the milestone hunter badge', () => {
    const ids = coreNodes.filter((node) => node.kind === 'milestone').map((node) => node.id)

    expect(evaluateNewAchievements(progressWithMastered(ids)).map((badge) => badge.id)).toContain(
      'milestone-hunter',
    )
  })

  it('counts consecutive check-in days', () => {
    expect(longestCheckinStreak(['2026-12-01', '2026-12-02', '2026-12-03'])).toBe(3)
    expect(longestCheckinStreak(['2026-12-01', '2026-12-03', '2026-12-04'])).toBe(2)
    expect(longestCheckinStreak([])).toBe(0)
  })

  it('awards streak and XP achievements', () => {
    const progress = progressWithMastered(['0.1-认识Java'])
    progress.checkin = ['2026-12-01', '2026-12-02', '2026-12-03']
    progress.xp = 1000

    expect(evaluateNewAchievements(progress).map((badge) => badge.id)).toEqual(
      expect.arrayContaining(['streak-3', 'xp-1000']),
    )
  })

  it('awards tree-complete when every node is mastered', () => {
    const ids = coreNodes.map((node) => node.id)

    expect(evaluateNewAchievements(progressWithMastered(ids)).map((badge) => badge.id)).toContain(
      'tree-complete',
    )
  })
})
