import { describe, expect, it } from 'vitest'
import { coreNodes } from '../data/core'
import type { NodeStatus, ProgressState, SkillNode } from '../data/types'
import { createInitialProgress } from '../store/progressStore'
import { isMastered, isUnlocked, nextAvailable } from './unlock'

function makeNode(id: string, prerequisites: string[] = []): SkillNode {
  return {
    id,
    branch: 'core',
    level: 0,
    kind: 'core',
    title: id,
    prerequisites,
    tags: [],
    estimatedMinutes: 1,
    xp: 1,
    content: { summary: 'test' },
  }
}

function makeProgress(statuses: Record<string, NodeStatus>): ProgressState {
  return {
    version: 1,
    nodes: Object.fromEntries(
      Object.entries(statuses).map(([id, status]) => [
        id,
        { status, updatedAt: '2026-11-29T00:00:00.000Z' },
      ]),
    ),
    xp: 0,
    level: 1,
    badges: [],
    checkin: [],
  }
}

describe('unlock', () => {
  const root = makeNode('root')
  const coreA = makeNode('core-a', ['root'])
  const coreB = makeNode('core-b', ['core-a'])
  const side = makeNode('side', ['root'])
  const nodes = [root, coreA, coreB, side]

  it('recognizes mastered nodes', () => {
    const progress = makeProgress({ root: 'mastered', 'core-a': 'in-progress' })

    expect(isMastered(root, progress)).toBe(true)
    expect(isMastered(coreA, progress)).toBe(false)
  })

  it('does not unlock a node when any prerequisite is incomplete', () => {
    const progress = makeProgress({ root: 'mastered', 'core-a': 'locked', 'core-b': 'locked' })

    expect(isUnlocked(coreB, progress)).toBe(false)
  })

  it('unlocks a node when every prerequisite is mastered', () => {
    const progress = makeProgress({ root: 'mastered', 'core-a': 'mastered' })

    expect(isUnlocked(coreB, progress)).toBe(true)
  })

  it('does not treat a mastered node as unlocked again', () => {
    const progress = makeProgress({ root: 'mastered' })

    expect(isUnlocked(root, progress)).toBe(false)
  })

  it('requires every prerequisite when a node has multiple dependencies', () => {
    const multi = makeNode('multi', ['root', 'core-a'])
    const incomplete = makeProgress({ root: 'mastered', 'core-a': 'locked' })
    const complete = makeProgress({ root: 'mastered', 'core-a': 'mastered' })

    expect(isUnlocked(multi, incomplete)).toBe(false)
    expect(isUnlocked(multi, complete)).toBe(true)
  })
  it('keeps in-progress nodes out of the next-available list', () => {
    const progress = makeProgress({
      root: 'mastered',
      'core-a': 'in-progress',
      'core-b': 'locked',
      side: 'available',
    })

    expect(isUnlocked(coreA, progress)).toBe(true)
    expect(nextAvailable(nodes, progress).map((node) => node.id)).toEqual(['side'])
  })

  it('does not let an optional side quest block main progress', () => {
    const progress = makeProgress({
      root: 'mastered',
      'core-a': 'mastered',
      'core-b': 'locked',
      side: 'available',
    })

    expect(nextAvailable(nodes, progress).map((node) => node.id)).toEqual(['core-b', 'side'])
  })

  it('returns both root nodes for a fresh production progress snapshot', () => {
    expect(nextAvailable(coreNodes, createInitialProgress()).map((node) => node.id)).toEqual([
      '0.1-认识Java',
      '6.5-Git版本控制',
    ])
  })
})
