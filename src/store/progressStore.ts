import { create } from 'zustand'
import { evaluateNewAchievements, getBadgeDefinition } from '../data/badges'
import { coreNodes } from '../data/core'
import type { ProgressState } from '../data/types'
import { levelFor } from '../logic/level'
import { isUnlocked } from '../logic/unlock'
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
  recentlyUnlockedNodeIds: string[]
  recentlyBadgeIds: string[]
  startNode: (nodeId: string) => void
  masterNode: (nodeId: string) => void
  importProgress: (progress: ProgressState) => void
  recordCheckin: (date: string) => void
  grantBadges: (badgeIds: string[]) => void
  removeBadge: (badgeId: string) => void
  clearRecentBadges: () => void
  reset: () => void
}

export function createProgressStore(storage: ProgressStorage | null = getBrowserStorage()) {
  const initialProgress = loadPersistedProgress(storage) ?? createInitialProgress()

  const store = create<ProgressStore>()((set) => ({
    ...initialProgress,
    recentlyUnlockedNodeIds: [],
    recentlyBadgeIds: [],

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
          recentlyUnlockedNodeIds: [],
          recentlyBadgeIds: [],
        }
      }),

    masterNode: (nodeId) =>
      set((state) => {
        const current = state.nodes[nodeId]
        const definition = coreNodeById.get(nodeId)
        if (!current || !definition || current.status === 'mastered') return state

        const timestamp = now()
        const directBadge = definition.badge
        const baseBadges =
          directBadge && !state.badges.includes(directBadge)
            ? [...state.badges, directBadge]
            : state.badges
        const nextXp = state.xp + definition.xp
        const nextLevel = levelFor(nextXp)
        const nodes = {
          ...state.nodes,
          [nodeId]: {
            ...current,
            status: 'mastered' as const,
            progress: 100,
            updatedAt: timestamp,
          },
        }
        const nextProgress: ProgressState = {
          version: state.version,
          nodes,
          xp: nextXp,
          level: nextLevel,
          badges: baseBadges,
          checkin: state.checkin,
        }
        const unlockedIds: string[] = []

        for (const candidate of coreNodes) {
          if (nodes[candidate.id]?.status !== 'locked') continue
          if (!isUnlocked(candidate, nextProgress)) continue

          nodes[candidate.id] = {
            ...nodes[candidate.id],
            status: 'available',
            updatedAt: timestamp,
          }
          unlockedIds.push(candidate.id)
        }

        const newAchievements = evaluateNewAchievements(nextProgress)
        const finalBadges = [
          ...baseBadges,
          ...newAchievements
            .map((badge) => badge.id)
            .filter((badgeId) => !baseBadges.includes(badgeId)),
        ]

        return {
          nodes,
          xp: nextXp,
          level: nextLevel,
          badges: finalBadges,
          recentlyUnlockedNodeIds: unlockedIds,
          recentlyBadgeIds: newAchievements.map((badge) => badge.id),
        }
      }),

    importProgress: (progress) =>
      set({
        ...toProgressState(progress),
        recentlyUnlockedNodeIds: [],
        recentlyBadgeIds: [],
      }),

    recordCheckin: (date) =>
      set((state) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || state.checkin.includes(date)) return state

        const checkin = [...state.checkin, date].sort()
        const nextProgress: ProgressState = {
          version: state.version,
          nodes: state.nodes,
          xp: state.xp,
          level: state.level,
          badges: state.badges,
          checkin,
        }
        const newAchievements = evaluateNewAchievements(nextProgress)
        const finalBadges = [
          ...state.badges,
          ...newAchievements
            .map((badge) => badge.id)
            .filter((badgeId) => !state.badges.includes(badgeId)),
        ]

        return {
          checkin,
          badges: finalBadges,
          recentlyBadgeIds: [
            ...new Set([
              ...state.recentlyBadgeIds,
              ...newAchievements.map((badge) => badge.id),
            ]),
          ],
        }
      }),

    grantBadges: (badgeIds) =>
      set((state) => {
        const newIds = [...new Set(badgeIds)].filter(
          (id) => Boolean(getBadgeDefinition(id)) && !state.badges.includes(id),
        )
        if (newIds.length === 0) return state

        return {
          badges: [...state.badges, ...newIds],
          recentlyBadgeIds: [...new Set([...state.recentlyBadgeIds, ...newIds])],
        }
      }),

    removeBadge: (badgeId) =>
      set((state) => ({
        badges: state.badges.filter((id) => id !== badgeId),
        recentlyBadgeIds: state.recentlyBadgeIds.filter((id) => id !== badgeId),
      })),

    clearRecentBadges: () => set({ recentlyBadgeIds: [] }),

    reset: () =>
      set({
        ...createInitialProgress(),
        recentlyUnlockedNodeIds: [],
        recentlyBadgeIds: [],
      }),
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
