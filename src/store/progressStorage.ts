import { coreNodes } from '../data/core'
import type { NodeProgress, NodeStatus, ProgressState } from '../data/types'
import { createInitialProgress, PROGRESS_VERSION } from './progressDefaults'

export const PROGRESS_STORAGE_KEY = 'java-skill-tree.progress'

export interface ProgressStorage {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
}

type JsonObject = Record<string, unknown>
type Migration = (state: JsonObject) => JsonObject

const VALID_STATUSES = new Set<NodeStatus>([
  'locked',
  'available',
  'in-progress',
  'mastered',
])

const migrations: Record<number, Migration> = {
  0: (state) => ({
    ...state,
    version: 1,
    nodes: isRecord(state.nodes) ? state.nodes : {},
    xp: typeof state.xp === 'number' ? state.xp : 0,
    level: typeof state.level === 'number' ? state.level : 1,
    badges: Array.isArray(state.badges) ? state.badges : [],
    checkin: Array.isArray(state.checkin) ? state.checkin : [],
  }),
}

function isRecord(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNodeStatus(value: unknown): value is NodeStatus {
  return typeof value === 'string' && VALID_STATUSES.has(value as NodeStatus)
}

function normalizeStringArray(value: unknown): string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string') ? value : []
}

function normalizeNodeProgress(value: unknown): NodeProgress | null {
  if (!isRecord(value) || !isNodeStatus(value.status)) return null

  const rawProgress = value.progress
  const progress =
    typeof rawProgress === 'number' && Number.isFinite(rawProgress)
      ? Math.min(100, Math.max(0, rawProgress))
      : undefined
  const updatedAt =
    typeof value.updatedAt === 'string' && value.updatedAt.length > 0
      ? value.updatedAt
      : new Date().toISOString()

  return progress === undefined
    ? { status: value.status, updatedAt }
    : { status: value.status, progress, updatedAt }
}

function normalizeProgress(raw: JsonObject): ProgressState | null {
  if (!isRecord(raw.nodes)) return null

  const fallback = createInitialProgress()
  const nodes = { ...fallback.nodes }

  for (const node of coreNodes) {
    const normalized = normalizeNodeProgress(raw.nodes[node.id])
    if (normalized) {
      nodes[node.id] = normalized
    }
  }

  const xp =
    typeof raw.xp === 'number' && Number.isFinite(raw.xp) && raw.xp >= 0 ? raw.xp : 0
  const level =
    typeof raw.level === 'number' && Number.isInteger(raw.level) && raw.level >= 1
      ? raw.level
      : 1

  return {
    version: PROGRESS_VERSION,
    nodes,
    xp,
    level,
    badges: normalizeStringArray(raw.badges),
    checkin: normalizeStringArray(raw.checkin),
  }
}

function migrateToCurrent(raw: JsonObject): JsonObject | null {
  const version = raw.version
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 0) {
    return null
  }
  if (version > PROGRESS_VERSION) return null

  let migrated = raw
  for (let fromVersion = version; fromVersion < PROGRESS_VERSION; fromVersion += 1) {
    const migration = migrations[fromVersion]
    if (!migration) return null
    migrated = migration(migrated)
  }

  return migrated
}

export function parsePersistedProgress(serialized: string): ProgressState | null {
  try {
    const parsed: unknown = JSON.parse(serialized)
    if (!isRecord(parsed)) return null

    const migrated = migrateToCurrent(parsed)
    return migrated ? normalizeProgress(migrated) : null
  } catch {
    return null
  }
}

/** 读取并校验本地进度；存储为空或数据不可用时返回 null。 */
export function loadPersistedProgress(
  storage: ProgressStorage | null | undefined,
): ProgressState | null {
  if (!storage) return null

  try {
    const serialized = storage.getItem(PROGRESS_STORAGE_KEY)
    if (serialized === null) return null

    const progress = parsePersistedProgress(serialized)
    if (!progress) {
      try {
        storage.removeItem(PROGRESS_STORAGE_KEY)
      } catch {
        // 存储不可写时仍允许应用以初始进度启动。
      }
    }

    return progress
  } catch {
    return null
  }
}

/** 写入进度；存储不可用时返回 false，但不向上抛错。 */
export function savePersistedProgress(
  storage: ProgressStorage | null | undefined,
  progress: ProgressState,
): boolean {
  if (!storage) return false

  try {
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress))
    return true
  } catch {
    return false
  }
}
