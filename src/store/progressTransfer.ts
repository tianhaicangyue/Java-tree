import type { ProgressState } from '../data/types'
import { parsePersistedProgress } from './progressStorage'

export type ProgressImportResult =
  | { ok: true; progress: ProgressState }
  | { ok: false; error: string }

export interface ProgressFileLike {
  text: () => Promise<string>
}

function snapshotProgress(progress: ProgressState): ProgressState {
  return {
    version: progress.version,
    nodes: progress.nodes,
    xp: progress.xp,
    level: progress.level,
    badges: progress.badges,
    checkin: progress.checkin,
  }
}

/** 生成适合下载和备份的可读 JSON。 */
export function createProgressExportJson(progress: ProgressState): string {
  return `${JSON.stringify(snapshotProgress(progress), null, 2)}\n`
}

/** 生成带日期的进度备份文件名。 */
export function createProgressExportFileName(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `java-skill-tree-progress-${year}-${month}-${day}.json`
}

/** 校验导入文本；旧版本会先迁移，非法内容返回可展示的错误。 */
export function parseProgressImport(serialized: string): ProgressImportResult {
  if (serialized.trim().length === 0) {
    return { ok: false, error: '导入文件为空。' }
  }

  const progress = parsePersistedProgress(serialized)
  if (!progress) {
    return { ok: false, error: '进度文件格式无效或版本不受支持。' }
  }

  return { ok: true, progress }
}

/** 读取用户选择的 JSON 文件。 */
export async function readProgressFile(file: ProgressFileLike): Promise<ProgressImportResult> {
  try {
    return parseProgressImport(await file.text())
  } catch {
    return { ok: false, error: '无法读取导入文件。' }
  }
}

/** 在浏览器中下载进度 JSON；非浏览器环境或下载失败时返回 false。 */
export function downloadProgressJson(
  progress: ProgressState,
  fileName = createProgressExportFileName(),
): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return false

  try {
    const blob = new Blob([createProgressExportJson(progress)], {
      type: 'application/json;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')

    anchor.href = url
    anchor.download = fileName
    anchor.style.display = 'none'
    document.body.append(anchor)
    anchor.click()
    anchor.remove()
    setTimeout(() => URL.revokeObjectURL(url), 0)

    return true
  } catch {
    return false
  }
}
