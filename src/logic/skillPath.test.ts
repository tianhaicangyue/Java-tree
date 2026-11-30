import { describe, expect, it } from 'vitest'
import { coreNodes } from '../data/core'
import { collectUpstreamPath } from './skillPath'

describe('collectUpstreamPath', () => {
  it('collects the target and every upstream prerequisite', () => {
    const path = collectUpstreamPath(coreNodes, '6.7-完整小项目雏形')
    const nodeIds = new Set(path.nodeIds)

    expect(nodeIds.has('6.7-完整小项目雏形')).toBe(true)
    expect(nodeIds.has('6.1-Maven与Gradle')).toBe(true)
    expect(nodeIds.has('6.2-单元测试JUnit')).toBe(true)
    expect(nodeIds.has('6.3-日志SLF4J')).toBe(true)
    expect(nodeIds.has('6.5-Git版本控制')).toBe(true)
    expect(nodeIds.has('5.5-StreamAPI')).toBe(true)
    expect(nodeIds.has('0.1-认识Java')).toBe(true)
    expect(path.edgeIds).toContain('6.1-Maven与Gradle->6.7-完整小项目雏形')
    expect(path.edgeIds.every((edgeId) => {
      const [sourceId, targetId] = edgeId.split('->')
      return nodeIds.has(sourceId) && nodeIds.has(targetId)
    })).toBe(true)
  })

  it('returns an empty path for an unknown node', () => {
    expect(collectUpstreamPath(coreNodes, 'missing')).toEqual({ nodeIds: [], edgeIds: [] })
  })
})
