import { describe, expect, it } from 'vitest'
import { coreNodes } from './data/core'
import { nextRecommended } from './logic/recommend'
import { createProgressStore } from './store/progressStore'

describe('MVP acceptance', () => {
  it('masters every non-side node from L0 to L6 without completing side quests', () => {
    const store = createProgressStore(null)
    const mainNodes = coreNodes.filter((node) => node.kind !== 'side')
    const sideNodes = coreNodes.filter((node) => node.kind === 'side')

    for (let step = 0; step < mainNodes.length + 5; step += 1) {
      const availableMainNode = nextRecommended(coreNodes, store.getState()).find(
        (node) => node.kind !== 'side',
      )
      if (!availableMainNode) break

      store.getState().masterNode(availableMainNode.id)
    }

    const state = store.getState()
    expect(mainNodes.every((node) => state.nodes[node.id]?.status === 'mastered')).toBe(true)
    expect(sideNodes.every((node) => state.nodes[node.id]?.status !== 'mastered')).toBe(true)
    expect(state.nodes['6.7-完整小项目雏形'].status).toBe('mastered')

    for (let level = 0; level <= 6; level += 1) {
      expect(
        coreNodes.some(
          (node) =>
            node.level === level &&
            node.kind !== 'side' &&
            state.nodes[node.id]?.status === 'mastered',
        ),
      ).toBe(true)
    }

    expect(state.level).toBe(14)
    expect(state.badges).toContain('milestone-hunter')
    expect(state.badges).not.toContain('tree-complete')
  })

  it('keeps a completed main path after a fresh store is created from storage', () => {
    const values = new Map<string, string>()
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    }

    const first = createProgressStore(storage)
    first.getState().masterNode('0.1-认识Java')
    first.getState().masterNode('0.2-安装JDK与环境配置')

    const restored = createProgressStore(storage)
    expect(restored.getState().nodes['0.1-认识Java'].status).toBe('mastered')
    expect(restored.getState().nodes['0.2-安装JDK与环境配置'].status).toBe('mastered')
    expect(restored.getState().nodes['0.3-IDE使用'].status).toBe('available')
  })
})
