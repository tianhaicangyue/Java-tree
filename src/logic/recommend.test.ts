import { describe, expect, it } from 'vitest'
import { coreNodes } from '../data/core'
import type { NodeKind, NodeStatus, ProgressState, SkillNode } from '../data/types'
import { createInitialProgress } from '../store/progressStore'
import { nextRecommended } from './recommend'

interface NodeOptions {
  level?: number
  kind?: NodeKind
  key?: boolean
  prerequisites?: string[]
}

function makeNode(id: string, options: NodeOptions = {}): SkillNode {
  return {
    id,
    branch: 'core',
    level: options.level ?? 0,
    kind: options.kind ?? 'core',
    key: options.key,
    title: id,
    prerequisites: options.prerequisites ?? [],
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

describe('nextRecommended', () => {
  const progress = makeProgress({ root: 'mastered' })

  it('sorts lower levels first regardless of node priority', () => {
    const nodes = [
      makeNode('level-2-key', { level: 2, key: true, prerequisites: ['root'] }),
      makeNode('level-1-side', {
        level: 1,
        kind: 'side',
        prerequisites: ['root'],
      }),
    ]

    expect(nextRecommended(nodes, progress).map((node) => node.id)).toEqual([
      'level-1-side',
      'level-2-key',
    ])
  })

  it('prioritizes milestones, key nodes, core nodes, then side quests within a level', () => {
    const nodes = [
      makeNode('side', { kind: 'side', prerequisites: ['root'] }),
      makeNode('core', { prerequisites: ['root'] }),
      makeNode('key', { key: true, prerequisites: ['root'] }),
      makeNode('milestone', { kind: 'milestone', prerequisites: ['root'] }),
    ]

    expect(nextRecommended(nodes, progress).map((node) => node.id)).toEqual([
      'milestone',
      'key',
      'core',
      'side',
    ])
  })

  it('keeps source order when level and priority are equal', () => {
    const nodes = [
      makeNode('second', { prerequisites: ['root'] }),
      makeNode('first', { prerequisites: ['root'] }),
    ]

    expect(nextRecommended(nodes, progress).map((node) => node.id)).toEqual(['second', 'first'])
  })

  it('returns the production root candidates for a fresh progress state', () => {
    expect(nextRecommended(coreNodes, createInitialProgress()).map((node) => node.id)).toEqual([
      '0.1-认识Java',
      '6.5-Git版本控制',
    ])
  })
})
