import { create } from 'zustand'
import { coreNodes } from '../data/core'
import type { NodeProgress, ProgressState, SkillNode } from '../data/types'

export const PROGRESS_VERSION = 1

const coreNodeById = new Map(coreNodes.map((node) => [node.id, node]))

function now() {
  return new Date().toISOString()
}

function initialNodeProgress(node: SkillNode): NodeProgress {
  return {
    status: node.prerequisites.length === 0 ? 'available' : 'locked',
    progress: 0,
    updatedAt: now(),
  }
}

/** 创建一份全新的进度快照；根节点默认可学，其余节点锁定。 */
export function createInitialProgress(): ProgressState {
  return {
    version: PROGRESS_VERSION,
    nodes: Object.fromEntries(
      coreNodes.map((node) => [node.id, initialNodeProgress(node)]),
    ),
    xp: 0,
    level: 1,
    badges: [],
    checkin: [],
  }
}

export interface ProgressStore extends ProgressState {
  startNode: (nodeId: string) => void
  masterNode: (nodeId: string) => void
  reset: () => void
}

export const useProgressStore = create<ProgressStore>()((set) => ({
  ...createInitialProgress(),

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

  reset: () => set(createInitialProgress()),
}))
