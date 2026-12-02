export const MIN_LEVEL = 1
export const BASE_LEVEL_XP = 100
export const LEVEL_XP_STEP = 50

export interface LevelProgress {
  level: number
  floorXp: number
  nextLevelXp: number
  xpIntoLevel: number
  xpForNextLevel: number
  percent: number
}

/** 升到指定等级所需的累计 XP。 */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0

  const steps = Math.floor(level) - 1
  return BASE_LEVEL_XP * steps + (LEVEL_XP_STEP * steps * (steps - 1)) / 2
}

/** 根据累计 XP 计算等级；非法或负数 XP 回落为 Lv.1。 */
export function levelFor(xp: number): number {
  if (!Number.isFinite(xp) || xp < 0) return MIN_LEVEL

  let level = MIN_LEVEL
  while (xp >= xpForLevel(level + 1)) {
    level += 1
  }
  return level
}

/** 返回当前等级、本级已获得 XP，以及距离下一级的进度。 */
export function levelProgress(xp: number): LevelProgress {
  const safeXp = Number.isFinite(xp) && xp >= 0 ? xp : 0
  const level = levelFor(safeXp)
  const floorXp = xpForLevel(level)
  const nextLevelXp = xpForLevel(level + 1)
  const xpIntoLevel = safeXp - floorXp
  const xpForNextLevel = nextLevelXp - floorXp

  return {
    level,
    floorXp,
    nextLevelXp,
    xpIntoLevel,
    xpForNextLevel,
    percent:
      xpForNextLevel <= 0
        ? 100
        : Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100)),
  }
}
