import { describe, expect, it } from 'vitest'
import { coreNodes } from '../data/core'
import { searchSkillNodes } from './searchSkillNodes'

describe('searchSkillNodes', () => {
  it('returns no results for an empty query', () => {
    expect(searchSkillNodes(coreNodes, '   ')).toEqual([])
  })

  it('searches by title', () => {
    expect(searchSkillNodes(coreNodes, 'HashMap').map((node) => node.id)).toEqual([
      '3.5-HashMap与Set',
    ])
  })

  it('searches by tag case-insensitively', () => {
    const results = searchSkillNodes(coreNodes, 'oop')

    expect(results.length).toBeGreaterThan(0)
    expect(results.every((node) => node.tags.some((tag) => tag.toLowerCase().includes('oop')))).toBe(
      true,
    )
  })

  it('orders title prefixes before tag-only matches', () => {
    const results = searchSkillNodes(coreNodes, '并发')

    expect(results[0].level).toBe(5)
    expect(results[0].tags).toContain('并发')
  })
})
