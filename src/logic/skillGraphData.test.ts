import { describe, expect, it } from 'vitest'
import { coreNodes } from '../data/core'
import { toSkillGraphData } from './skillGraphData'

describe('toSkillGraphData', () => {
  const graphData = toSkillGraphData(coreNodes)
  const nodeIds = new Set(graphData.nodes?.map((node) => String(node.id)))

  it('creates one G6 node for every skill node', () => {
    expect(graphData.nodes).toHaveLength(57)
    expect(graphData.nodes?.map((node) => node.id)).toEqual(coreNodes.map((node) => node.id))
  })

  it('creates one directed edge for every prerequisite', () => {
    expect(graphData.edges).toHaveLength(78)
    expect(new Set(graphData.edges?.map((edge) => edge.id)).size).toBe(78)
  })

  it('references only existing source and target nodes', () => {
    for (const edge of graphData.edges ?? []) {
      expect(nodeIds.has(String(edge.source))).toBe(true)
      expect(nodeIds.has(String(edge.target))).toBe(true)
    }
  })

  it('preserves multi-prerequisite DAG branches', () => {
    const incomingCounts = new Map<string, number>()

    for (const edge of graphData.edges ?? []) {
      const target = String(edge.target)
      incomingCounts.set(target, (incomingCounts.get(target) ?? 0) + 1)
    }

    expect([...incomingCounts.values()].filter((count) => count > 1)).toHaveLength(19)
    expect(incomingCounts.get('6.7-完整小项目雏形')).toBe(5)
  })

  it('keeps labels and visual markers in node styles', () => {
    const milestone = graphData.nodes?.find((node) => node.id === '1.8-命令行计算器')
    const side = graphData.nodes?.find((node) => node.id === '2.8-内部类')

    expect(milestone?.style?.labelText).toContain('★ 1.8')
    expect(side?.style?.labelText).toContain('◇ 2.8')
  })
})
