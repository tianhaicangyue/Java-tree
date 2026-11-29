import { create } from 'zustand'
import { coreNodes } from '../data/core'
import type { ProgressState } from '../data/types'
import { createInitialProgress } from './progressDefaults'
import {
  loadPersistedProgress,
  savePersistedProgress,
  type ProgressStorage,
} from './progressStorage'

export { createInitialProgress, PROGRESS_VERSION } from './progressDefaults'

const coreNodeById = new Map(coreNodes.map((node) => [node.id, node]))

function now() {
  return new Date().toISOString()
}

function getBrowserStorage(): ProgressStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function toProgressState(state: ProgressState): ProgressState {
  return {
    version: state.version,
    nodes: state.nodes,
    xp: state.xp,
    level: state.level,
    badges: state.badges,
    checkin: state.checkin,
  }
}

export interface ProgressStore extends ProgressState {
  startNode: (nodeId: string) => void
  masterNode: (nodeId: string) => void
  importProgress: (progress: ProgressState) => void
  reset: () => void
}

export function createProgressStore(storage: ProgressStorage | null = getBrowserStorage()) {
  const initialProgress = loadPersistedProgress(storage) ?? createInitialProgress()

  const store = create<ProgressStore>()((set) => ({
    ...initialProgress,

    startNode: (nodeId) =>
      set((state) => {
        const current = state.nodes[nodeId]
        if (!current || current.status === 'mastered') return state

        return {
          nodes: {
            ...state.nodes,
            [nodeId]: {
              ...current,
              status: 'in-progress',
              updatedAt: now(),
            },
          },
        }
      }),

    masterNode: (nodeId) =>
      set((state) => {
        const current = state.nodes[nodeId]
        const definition = coreNodeById.get(nodeId)
        if (!current || !definition || current.status === 'mastered') return state

        const earnedBadge = definition.badge
        const badges =
          earnedBadge && !state.badges.includes(earnedBadge)
            ? [...state.badges, earnedBadge]
            : state.badges

        return {
          nodes: {
            ...state.nodes,
            [nodeId]: {
              ...current,
              status: 'mastered',
              progress: 100,
              updatedAt: now(),
            },
          },
          xp: state.xp + definition.xp,
          badges,
        }
      }),

    importProgress: (progress) => set(toProgressState(progress)),

    reset: () => set(createInitialProgress()),
  }))

  if (storage) {
    savePersistedProgress(storage, toProgressState(initialProgress))
    store.subscribe((state) => {
      savePersistedProgress(storage, toProgressState(state))
    })
  }

  return store
}

export const useProgressStore = createProgressStore()
