import { afterEach, describe, expect, it, vi } from 'vitest'
import { createInitialProgress } from './progressDefaults'
import { createProgressStore } from './progressStore'
import { PROGRESS_STORAGE_KEY, type ProgressStorage } from './progressStorage'
import {
  createProgressExportFileName,
  createProgressExportJson,
  downloadProgressJson,
  parseProgressImport,
  readProgressFile,
} from './progressTransfer'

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

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('progressTransfer', () => {
  it('exports readable JSON without store actions', () => {
    const store = createProgressStore(null)
    store.getState().masterNode('0.1-认识Java')

    const exported = createProgressExportJson(store.getState())
    const parsed = JSON.parse(exported) as Record<string, unknown>

    expect(parsed.version).toBe(1)
    expect(parsed.xp).toBe(60)
    expect(parsed.startNode).toBeUndefined()
    expect(parsed.reset).toBeUndefined()
    expect(exported.endsWith('\n')).toBe(true)
  })

  it('round-trips exported progress through import validation', () => {
    const progress = createInitialProgress()
    progress.nodes['0.1-认识Java'] = {
      status: 'mastered',
      progress: 100,
      updatedAt: '2026-11-29T10:00:00.000Z',
    }
    progress.xp = 60
    progress.badges = ['starter']
    progress.checkin = ['2026-11-29']

    const result = parseProgressImport(createProgressExportJson(progress))

    expect(result).toEqual({ ok: true, progress })
  })

  it('returns readable errors for empty, malformed, and future files', () => {
    expect(parseProgressImport('   ')).toEqual({ ok: false, error: '导入文件为空。' })
    expect(parseProgressImport('{bad-json')).toEqual({
      ok: false,
      error: '进度文件格式无效或版本不受支持。',
    })
    expect(
      parseProgressImport(
        JSON.stringify({ version: 999, nodes: {}, xp: 0, level: 1, badges: [], checkin: [] }),
      ),
    ).toEqual({ ok: false, error: '进度文件格式无效或版本不受支持。' })
  })

  it('reads a File-like object', async () => {
    const progress = createInitialProgress()
    const success = await readProgressFile({ text: async () => createProgressExportJson(progress) })
    const failure = await readProgressFile({
      text: async () => {
        throw new Error('read error')
      },
    })

    expect(success).toEqual({ ok: true, progress })
    expect(failure).toEqual({ ok: false, error: '无法读取导入文件。' })
  })

  it('creates a date-based export filename', () => {
    expect(createProgressExportFileName(new Date(2026, 10, 29))).toBe(
      'java-skill-tree-progress-2026-11-29.json',
    )
  })

  it('downloads JSON through a temporary object URL', () => {
    vi.useFakeTimers()
    const anchor = {
      href: '',
      download: '',
      style: { display: '' },
      click: vi.fn(),
      remove: vi.fn(),
    }
    const append = vi.fn()
    const createObjectURL = vi.fn(() => 'blob:progress')
    const revokeObjectURL = vi.fn()

    vi.stubGlobal('document', {
      createElement: vi.fn(() => anchor),
      body: { append },
    })
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })

    expect(downloadProgressJson(createInitialProgress(), 'backup.json')).toBe(true)
    expect(anchor.download).toBe('backup.json')
    expect(anchor.href).toBe('blob:progress')
    expect(append).toHaveBeenCalledWith(anchor)
    expect(anchor.click).toHaveBeenCalledOnce()
    expect(anchor.remove).toHaveBeenCalledOnce()

    vi.runAllTimers()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:progress')
  })
})

describe('progress import in store', () => {
  it('overwrites current state and persists the imported progress', () => {
    const storage = new MemoryStorage()
    const store = createProgressStore(storage)
    const imported = createInitialProgress()
    imported.nodes['0.1-认识Java'] = {
      status: 'mastered',
      progress: 100,
      updatedAt: '2026-11-29T10:00:00.000Z',
    }
    imported.xp = 60
    imported.level = 2
    imported.badges = ['starter']
    imported.checkin = ['2026-11-29']

    store.getState().importProgress(imported)

    const restored = createProgressStore(storage)
    expect(restored.getState()).toMatchObject({
      version: 1,
      xp: 60,
      level: 2,
      badges: ['starter'],
      checkin: ['2026-11-29'],
    })
    expect(restored.getState().nodes['0.1-认识Java'].status).toBe('mastered')
    expect(storage.getItem(PROGRESS_STORAGE_KEY)).not.toBeNull()
  })
})
