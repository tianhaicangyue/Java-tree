import { describe, expect, it } from 'vitest'
import { levelFor, levelProgress, xpForLevel } from './level'

describe('level curve', () => {
  it('uses increasing cumulative XP thresholds', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map((level) => xpForLevel(level))).toEqual([
      0, 100, 250, 450, 700, 1000, 1350,
    ])
  })

  it('calculates the level at threshold boundaries', () => {
    expect(levelFor(0)).toBe(1)
    expect(levelFor(99)).toBe(1)
    expect(levelFor(100)).toBe(2)
    expect(levelFor(249)).toBe(2)
    expect(levelFor(250)).toBe(3)
    expect(levelFor(705)).toBe(5)
  })

  it('falls back to level 1 for invalid XP', () => {
    expect(levelFor(-1)).toBe(1)
    expect(levelFor(Number.NaN)).toBe(1)
    expect(levelFor(Number.POSITIVE_INFINITY)).toBe(1)
  })

  it('reports progress inside the current level', () => {
    expect(levelProgress(705)).toEqual({
      level: 5,
      floorXp: 700,
      nextLevelXp: 1000,
      xpIntoLevel: 5,
      xpForNextLevel: 300,
      percent: 2,
    })
  })

  it('keeps the complete 57-node XP total within a predictable level range', () => {
    expect(levelFor(5765)).toBe(14)
  })
})
