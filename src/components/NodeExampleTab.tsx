import { useEffect, useRef, useState } from 'react'
import { highlightJavaCode } from '../logic/highlightJava'

interface NodeExampleTabProps {
  code?: string
}

async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // 继续尝试兼容回退。
    }
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.append(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    textarea.remove()
    return copied
  } catch {
    return false
  }
}

export function NodeExampleTab({ code }: NodeExampleTabProps) {
  const [highlightState, setHighlightState] = useState<{ code: string; html: string | null }>({
    code: '',
    html: null,
  })
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)
  const resetTimer = useRef<number | null>(null)

  const highlightedHtml = highlightState.code === code ? highlightState.html : null

  useEffect(() => {
    if (!code) return

    let cancelled = false

    void highlightJavaCode(code)
      .then((html) => {
        if (!cancelled) setHighlightState({ code, html })
      })
      .catch(() => {
        if (!cancelled) setHighlightState({ code, html: null })
      })

    return () => {
      cancelled = true
    }
  }, [code])

  useEffect(
    () => () => {
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current)
    },
    [],
  )

  if (!code) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-4 text-sm leading-6 text-slate-500">
        该节点的示例代码正在整理中。
      </div>
    )
  }

  async function handleCopy() {
    if (!code) return

    const success = await copyText(code)
    setCopied(success)
    setCopyFailed(!success)

    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => {
      setCopied(false)
      setCopyFailed(false)
    }, 1800)
  }

  return (
    <section data-example-tab="true">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            Java 示例
          </h3>
          <p className="mt-1 text-[10px] text-slate-600">只读示例 · 不提供在线运行</p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className="rounded-lg border border-cyan-300/25 bg-cyan-400/8 px-3 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-400/15"
        >
          {copied ? '✓ 已复制' : copyFailed ? '复制失败' : '复制示例'}
        </button>
      </div>

      <div
        data-highlighted={Boolean(highlightedHtml)}
        className="java-code-highlight mt-4 overflow-x-auto rounded-xl border border-white/8 bg-[#030712]"
      >
        {highlightedHtml ? (
          <div dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
        ) : (
          <pre className="m-0 overflow-x-auto p-4 text-xs leading-6 text-slate-300">
            <code>{code}</code>
          </pre>
        )}
      </div>
    </section>
  )
}
