import { describe, expect, it } from 'vitest'
import { coreNodes } from '../data/core'
import { createSkillTreeLayout } from './skillTreeLayout'

describe('createSkillTreeLayout', () => {
  const layout = createSkillTreeLayout(coreNodes)
  const nodeById = new Map(layout.nodes.map((node) => [node.node.id, node]))

  it('lays out all 57 nodes and 78 dependency edges', () => {
    expect(layout.nodes).toHaveLength(57)
    expect(layout.edges).toHaveLength(78)
    expect(layout.maxRows).toBe(11)
    expect(new Set(layout.nodes.map((node) => node.node.id)).size).toBe(57)
  })

  it('keeps the documented node count in each level column', () => {
    expect(layout.levels.map((level) => level.count)).toEqual([5, 8, 11, 10, 6, 10, 7])
  })

  it('places every node inside the SVG viewport', () => {
    for (const node of layout.nodes) {
      expect(node.x - node.width / 2).toBeGreaterThanOrEqual(0)
      expect(node.x + node.width / 2).toBeLessThanOrEqual(layout.width)
      expect(node.y - node.height / 2).toBeGreaterThanOrEqual(0)
      expect(node.y + node.height / 2).toBeLessThanOrEqual(layout.height)
    }
  })

  it('keeps nodes in the same level on one x coordinate and ordered vertically', () => {
    for (const level of layout.levels) {
      const nodes = layout.nodes
        .filter((node) => node.column === level.level)
        .sort((left, right) => left.row - right.row)

      expect(new Set(nodes.map((node) => node.x)).size).toBe(1)
      for (let index = 1; index < nodes.length; index += 1) {
        expect(nodes[index].y).toBeGreaterThan(nodes[index - 1].y)
      }
    }
  })

  it('never draws an edge backwards across level columns', () => {
    for (const edge of layout.edges) {
      const source = nodeById.get(edge.sourceId)
      const target = nodeById.get(edge.targetId)

      expect(source).toBeDefined()
      expect(target).toBeDefined()
      expect(source!.column).toBeLessThanOrEqual(target!.column)
      if (source!.column === target!.column) {
        expect(source!.row).toBeLessThan(target!.row)
      }
    }
  })

  it('creates path data and marks same-level dependencies', () => {
    const sameLevelEdges = layout.edges.filter((edge) => edge.sameLevel)

    expect(sameLevelEdges.length).toBeGreaterThan(0)
    expect(layout.edges.every((edge) => edge.path.startsWith('M ') && edge.path.includes(' C '))).toBe(
      true,
    )
  })

  it('returns an empty layout for an empty node list', () => {
    expect(createSkillTreeLayout([])).toEqual({
      width: 0,
      height: 0,
      maxRows: 0,
      nodes: [],
      edges: [],
      levels: [],
    })
  })
})
