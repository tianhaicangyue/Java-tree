import { coreNodes } from '../data/core'
import type { NodeProgress, ProgressState, SkillNode } from '../data/types'

export const PROGRESS_VERSION = 1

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
