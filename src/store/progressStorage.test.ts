import { describe, expect, it } from 'vitest'
import { createInitialProgress } from './progressDefaults'
import { createProgressStore } from './progressStore'
import {
  loadPersistedProgress,
  PROGRESS_STORAGE_KEY,
  parsePersistedProgress,
  savePersistedProgress,
  type ProgressStorage,
} from './progressStorage'

class MemoryStorage implements ProgressStorage {
  private readonly values = new Map<string, string>()

  getItem(key: string) {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string) {
    this.values.set(key, value)
  }

  removeItem(key: string) {
    this.values.delete(key)
  }
}

describe('progressStorage', () => {
  it('round-trips a valid progress snapshot', () => {
    const storage = new MemoryStorage()
    const progress = createInitialProgress()
    progress.nodes['0.1-认识Java'] = {
      status: 'mastered',
      progress: 100,
      updatedAt: '2026-11-29T10:00:00.000Z',
    }
    progress.xp = 60
    progress.badges = ['starter']
    progress.checkin = ['2026-11-29']

    expect(savePersistedProgress(storage, progress)).toBe(true)
    expect(loadPersistedProgress(storage)).toEqual(progress)
  })

  it('migrates version 0 data to the current version', () => {
    const storage = new MemoryStorage()
    storage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        version: 0,
        nodes: {
          '0.1-认识Java': {
            status: 'mastered',
            updatedAt: '2026-11-29T10:00:00.000Z',
          },
        },
        xp: 60,
        level: 1,
      }),
    )

    const progress = loadPersistedProgress(storage)

    expect(progress?.version).toBe(1)
    expect(progress?.nodes['0.1-认识Java'].status).toBe('mastered')
    expect(progress?.nodes['1.1-变量与基本数据类型'].status).toBe('locked')
    expect(progress?.badges).toEqual([])
    expect(progress?.checkin).toEqual([])
  })

  it('rejects malformed JSON and removes the corrupt value', () => {
    const storage = new MemoryStorage()
    storage.setItem(PROGRESS_STORAGE_KEY, '{not-json')

    expect(loadPersistedProgress(storage)).toBeNull()
    expect(storage.getItem(PROGRESS_STORAGE_KEY)).toBeNull()
  })

  it('rejects progress from a future schema version', () => {
    const storage = new MemoryStorage()
    storage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ version: 999, nodes: {}, xp: 0, level: 1, badges: [], checkin: [] }),
    )

    expect(loadPersistedProgress(storage)).toBeNull()
    expect(storage.getItem(PROGRESS_STORAGE_KEY)).toBeNull()
  })

  it('drops invalid node entries while keeping valid progress', () => {
    const storage = new MemoryStorage()
    storage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        nodes: {
          '0.1-认识Java': {
            status: 'mastered',
            progress: 100,
            updatedAt: '2026-11-29T10:00:00.000Z',
          },
          '1.1-变量与基本数据类型': {
            status: 'not-a-status',
            updatedAt: '2026-11-29T10:00:00.000Z',
          },
          unknown: {
            status: 'mastered',
            updatedAt: '2026-11-29T10:00:00.000Z',
          },
        },
        xp: 60,
        level: 1,
        badges: ['starter', 123],
        checkin: ['2026-11-29'],
      }),
    )

    const progress = loadPersistedProgress(storage)

    expect(progress?.nodes['0.1-认识Java'].status).toBe('mastered')
    expect(progress?.nodes['1.1-变量与基本数据类型'].status).toBe('locked')
    expect(progress?.nodes.unknown).toBeUndefined()
    expect(progress?.badges).toEqual([])
    expect(progress?.checkin).toEqual(['2026-11-29'])
  })

  it('returns null and false when storage is unavailable', () => {
    const failingStorage: ProgressStorage = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('quota exceeded')
      },
      removeItem: () => {
        throw new Error('blocked')
      },
    }

    expect(loadPersistedProgress(failingStorage)).toBeNull()
    expect(savePersistedProgress(failingStorage, createInitialProgress())).toBe(false)
  })

  it('returns null for non-object JSON', () => {
    expect(parsePersistedProgress('[]')).toBeNull()
    expect(parsePersistedProgress('null')).toBeNull()
  })
})

describe('persistent progress store', () => {
  it('restores progress in a fresh store instance', () => {
    const storage = new MemoryStorage()
    const first = createProgressStore(storage)
    first.getState().masterNode('0.1-认识Java')

    const restored = createProgressStore(storage)
    const state = restored.getState()

    expect(state.xp).toBe(60)
    expect(state.nodes['0.1-认识Java']).toMatchObject({
      status: 'mastered',
      progress: 100,
    })
  })

  it('falls back safely when stored data is corrupt', () => {
    const storage = new MemoryStorage()
    storage.setItem(PROGRESS_STORAGE_KEY, '{broken')

    const store = createProgressStore(storage)
    const state = store.getState()

    expect(state.xp).toBe(0)
    expect(state.nodes['0.1-认识Java'].status).toBe('available')
    expect(parsePersistedProgress(storage.getItem(PROGRESS_STORAGE_KEY) ?? '')).not.toBeNull()
  })

  it('persists reset as well as progress changes', () => {
    const storage = new MemoryStorage()
    const first = createProgressStore(storage)
    first.getState().masterNode('0.1-认识Java')
    first.getState().reset()

    const restored = createProgressStore(storage)
    expect(restored.getState().xp).toBe(0)
    expect(restored.getState().nodes['0.1-认识Java'].status).toBe('available')
  })
})
