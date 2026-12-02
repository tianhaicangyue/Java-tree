import { beforeEach, describe, expect, it, vi } from 'vitest'
import { coreNodes } from '../data/core'
import { createInitialProgress, useProgressStore } from './progressStore'

describe('progressStore', () => {
  beforeEach(() => {
    useProgressStore.getState().reset()
  })

  it('creates the initial progress for all core nodes', () => {
    const state = useProgressStore.getState()

    expect(state.version).toBe(1)
    expect(Object.keys(state.nodes)).toHaveLength(coreNodes.length)
    expect(state.nodes['0.1-认识Java'].status).toBe('available')
    expect(state.nodes['6.5-Git版本控制'].status).toBe('available')
    expect(state.nodes['1.1-变量与基本数据类型'].status).toBe('locked')
    expect(state).toMatchObject({ xp: 0, level: 1, badges: [], checkin: [] })
  })

  it('marks a node as in progress without changing XP', () => {
    useProgressStore.getState().startNode('0.1-认识Java')
    const state = useProgressStore.getState()

    expect(state.nodes['0.1-认识Java'].status).toBe('in-progress')
    expect(state.nodes['0.1-认识Java'].updatedAt).not.toBe('')
    expect(Number.isNaN(Date.parse(state.nodes['0.1-认识Java'].updatedAt))).toBe(false)
    expect(state.xp).toBe(0)
  })

  it('masters a node and grants its XP only once', () => {
    useProgressStore.getState().masterNode('0.1-认识Java')
    const first = useProgressStore.getState()

    expect(first.nodes['0.1-认识Java']).toMatchObject({
      status: 'mastered',
      progress: 100,
    })
    expect(first.xp).toBe(60)

    useProgressStore.getState().masterNode('0.1-认识Java')
    expect(useProgressStore.getState().xp).toBe(60)
  })

  it('awards achievements and records recent badges', () => {
    useProgressStore.getState().masterNode('0.1-认识Java')
    const state = useProgressStore.getState()

    expect(state.badges).toContain('first-mastery')
    expect(state.recentlyBadgeIds).toContain('first-mastery')

    useProgressStore.getState().clearRecentBadges()
    expect(useProgressStore.getState().recentlyBadgeIds).toEqual([])
  })
  it('removes a badge for onboarding replay', () => {
    useProgressStore.getState().grantBadges(['starter'])
    useProgressStore.getState().removeBadge('starter')

    expect(useProgressStore.getState().badges).not.toContain('starter')
    expect(useProgressStore.getState().recentlyBadgeIds).not.toContain('starter')
  })
  it('records check-ins once and awards streak achievements', () => {
    useProgressStore.getState().recordCheckin('2026-11-30')
    useProgressStore.getState().recordCheckin('2026-12-01')
    useProgressStore.getState().recordCheckin('2026-12-02')
    useProgressStore.getState().recordCheckin('2026-12-02')
    const state = useProgressStore.getState()

    expect(state.checkin).toEqual(['2026-11-30', '2026-12-01', '2026-12-02'])
    expect(state.badges).toContain('streak-3')
  })
  it('grants badges idempotently and queues a popup', () => {
    useProgressStore.getState().grantBadges(['starter'])
    useProgressStore.getState().grantBadges(['starter'])

    expect(useProgressStore.getState().badges).toEqual(['starter'])
    expect(useProgressStore.getState().recentlyBadgeIds).toEqual(['starter'])
  })
  it('recalculates the level when XP crosses a threshold', () => {
    useProgressStore.getState().masterNode('0.1-认识Java')
    useProgressStore.getState().masterNode('6.5-Git版本控制')
    const state = useProgressStore.getState()

    expect(state.xp).toBe(160)
    expect(state.level).toBe(2)
  })
  it('unlocks successors whose prerequisites are all mastered', () => {
    useProgressStore.getState().masterNode('0.1-认识Java')
    const state = useProgressStore.getState()

    expect(state.nodes['0.2-安装JDK与环境配置'].status).toBe('available')
    expect(state.nodes['0.3-IDE使用'].status).toBe('locked')
    expect(state.recentlyUnlockedNodeIds).toEqual(['0.2-安装JDK与环境配置'])
  })
  it('ignores unknown node ids', () => {
    const before = useProgressStore.getState()
    useProgressStore.getState().startNode('missing')
    useProgressStore.getState().masterNode('missing')
    const after = useProgressStore.getState()

    expect(after.xp).toBe(before.xp)
    expect(after.nodes).toEqual(before.nodes)
  })

  it('resets all progress', () => {
    useProgressStore.getState().startNode('0.1-认识Java')
    useProgressStore.getState().masterNode('0.1-认识Java')
    useProgressStore.getState().reset()
    const state = useProgressStore.getState()

    expect(state.xp).toBe(0)
    expect(state.badges).toEqual([])
    expect(state.checkin).toEqual([])
    expect(state.nodes['0.1-认识Java'].status).toBe('available')
  })

  it('notifies subscribers when the state changes', () => {
    const listener = vi.fn()
    const unsubscribe = useProgressStore.subscribe(listener)

    useProgressStore.getState().masterNode('0.1-认识Java')
    unsubscribe()

    expect(listener).toHaveBeenCalled()
  })

  it('builds fresh initial progress snapshots', () => {
    const first = createInitialProgress()
    const second = createInitialProgress()

    expect(first.nodes).not.toBe(second.nodes)
    expect(first).toMatchObject({ version: 1, xp: 0, level: 1 })
  })
})
