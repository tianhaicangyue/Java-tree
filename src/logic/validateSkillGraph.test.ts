import { describe, expect, it } from 'vitest'
import { coreNodes } from '../data/core'
import type { SkillNode } from '../data/types'
import { validateSkillGraph } from './validateSkillGraph'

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

describe('validateSkillGraph', () => {
  it('accepts a valid DAG', () => {
    const result = validateSkillGraph([makeNode('a'), makeNode('b', ['a'])])

    expect(result).toEqual({ valid: true, issues: [] })
  })

  it('detects duplicate ids', () => {
    const result = validateSkillGraph([makeNode('a'), makeNode('a'), makeNode('b')])

    expect(result.valid).toBe(false)
    expect(result.issues).toContainEqual({
      type: 'duplicate-id',
      id: 'a',
      occurrences: 2,
    })
  })

  it('detects missing prerequisite references', () => {
    const result = validateSkillGraph([makeNode('a', ['missing'])])

    expect(result.valid).toBe(false)
    expect(result.issues).toContainEqual({
      type: 'missing-prerequisite',
      nodeId: 'a',
      prerequisiteId: 'missing',
    })
  })

  it('detects cycles and includes the closed path', () => {
    const result = validateSkillGraph([
      makeNode('a', ['c']),
      makeNode('b', ['a']),
      makeNode('c', ['b']),
    ])
    const cycle = result.issues.find((issue) => issue.type === 'cycle')

    expect(result.valid).toBe(false)
    expect(cycle).toMatchObject({ type: 'cycle' })
    if (cycle?.type === 'cycle') {
      expect(cycle.path[0]).toBe(cycle.path.at(-1))
      expect(new Set(cycle.path)).toEqual(new Set(['a', 'b', 'c']))
    }
  })

  it('detects self-dependencies', () => {
    const result = validateSkillGraph([makeNode('a', ['a'])])

    expect(result.valid).toBe(false)
    expect(result.issues).toContainEqual({ type: 'cycle', path: ['a', 'a'] })
  })

  it('validates the production 57-node graph', () => {
    expect(validateSkillGraph(coreNodes)).toEqual({ valid: true, issues: [] })
  })
})
