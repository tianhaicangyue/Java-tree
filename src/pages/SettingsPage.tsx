import { useRef, useState, type ChangeEvent } from 'react'
import { downloadProgressJson, readProgressFile } from '../store/progressTransfer'
import { useProgressStore } from '../store/progressStore'

type Notice = { type: 'success' | 'error'; message: string } | null

export function SettingsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [notice, setNotice] = useState<Notice>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  function handleExport() {
    const success = downloadProgressJson(useProgressStore.getState())
    setNotice(
      success
        ? { type: 'success', message: '进度文件已开始下载。' }
        : { type: 'error', message: '导出失败，请检查浏览器下载设置。' },
    )
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const result = await readProgressFile(file)
    if (!result.ok) {
      setNotice({ type: 'error', message: result.error })
    } else {
      useProgressStore.getState().importProgress(result.progress)
      setNotice({
        type: 'success',
        message: `导入成功：${file.name}，已恢复 ${Object.keys(result.progress.nodes).length} 个节点进度。`,
      })
    }

    event.target.value = ''
  }

  function handleReset() {
    useProgressStore.getState().reset()
    setConfirmReset(false)
    setNotice({ type: 'success', message: '全部学习进度已重置。' })
  }

  function handleReplayOnboarding() {
    useProgressStore.getState().removeBadge('starter')
    window.location.assign('/overview')
  }

  return (
    <div data-page="settings" className="mx-auto max-w-4xl space-y-6">
      <header>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300/75">
          Settings
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">设置</h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          学习进度保存在当前浏览器中。你可以导出备份、恢复进度或重新开始。
        </p>
      </header>

      {notice ? (
        <div
          role="status"
          aria-live="polite"
          className={[
            'rounded-xl border px-4 py-3 text-sm',
            notice.type === 'success'
              ? 'border-teal-300/25 bg-teal-400/8 text-teal-100'
              : 'border-rose-300/25 bg-rose-400/8 text-rose-100',
          ].join(' ')}
        >
          {notice.message}
        </div>
      ) : null}

      <section className="rounded-2xl border border-cyan-300/15 bg-[#07101f] p-5 shadow-[0_20px_60px_rgb(0_0_0_/_0.3)]">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-400/8 text-lg">
            💾
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-100">进度备份</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              导出为 JSON 文件，或从之前导出的文件恢复进度。导入会覆盖当前进度。
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="rounded-xl border border-cyan-300/25 bg-cyan-400/10 px-4 py-2.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-400/16"
          >
            📤 导出学习进度
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:border-white/20 hover:bg-white/[0.06]"
          >
            📥 导入学习进度
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImport}
            className="hidden"
            aria-label="选择进度 JSON 文件"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-white/8 bg-[#07101f] p-5 shadow-[0_20px_60px_rgb(0_0_0_/_0.3)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/8 bg-white/[0.03] text-lg">
              🧭
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-100">新手引导</h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                重新播放 6 步新手引导，不会清空已有学习进度。
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReplayOnboarding}
            className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:border-white/20 hover:bg-white/[0.06]"
          >
            重新播放引导
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-rose-300/15 bg-[#160b0f] p-5 shadow-[0_20px_60px_rgb(0_0_0_/_0.3)]">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-rose-300/20 bg-rose-400/8 text-lg">
            ⚠️
          </span>
          <div>
            <h2 className="text-sm font-semibold text-rose-100">危险操作</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              清空全部节点、技能点、徽章与打卡记录。此操作不可撤销。
            </p>
          </div>
        </div>

        <div className="mt-4">
          {confirmReset ? (
            <div className="rounded-xl border border-rose-300/25 bg-rose-400/6 p-4">
              <p className="text-sm font-medium text-rose-100">确认要清空全部进度吗？</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-lg border border-rose-300/35 bg-rose-400/15 px-3 py-2 text-xs font-semibold text-rose-100 hover:bg-rose-400/22"
                >
                  确认重置
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400 hover:bg-white/5 hover:text-white"
                >
                  取消
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="rounded-xl border border-rose-300/25 bg-rose-400/8 px-4 py-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-400/14"
            >
              重置全部进度
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
