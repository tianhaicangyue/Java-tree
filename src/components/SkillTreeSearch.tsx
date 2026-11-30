import { useId, useMemo, useState, type KeyboardEvent } from 'react'
import type { SkillNode } from '../data/types'
import { searchSkillNodes } from '../logic/searchSkillNodes'

interface SkillTreeSearchProps {
  nodes: readonly SkillNode[]
  onSelect: (node: SkillNode) => void
}

const MAX_RESULTS = 8

export function SkillTreeSearch({ nodes, onSelect }: SkillTreeSearchProps) {
  const listboxId = useId()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const results = useMemo(
    () => searchSkillNodes(nodes, query).slice(0, MAX_RESULTS),
    [nodes, query],
  )
  const showResults = open && query.trim().length > 0

  function selectNode(node: SkillNode) {
    onSelect(node)
    setQuery('')
    setOpen(false)
    setActiveIndex(0)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((index) => (results.length === 0 ? 0 : (index + 1) % results.length))
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((index) =>
        results.length === 0 ? 0 : (index - 1 + results.length) % results.length,
      )
      return
    }

    if (event.key === 'Enter' && results.length > 0) {
      event.preventDefault()
      selectNode(results[activeIndex] ?? results[0])
      return
    }

    if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div
      className="relative w-full lg:w-80"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false)
        }
      }}
    >
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          if (results.length > 0) selectNode(results[activeIndex] ?? results[0])
        }}
      >
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 focus-within:border-cyan-300/40 focus-within:ring-2 focus-within:ring-cyan-300/10">
          <span aria-hidden="true" className="text-sm text-cyan-300/70">
            ⌕
          </span>
          <input
            type="search"
            role="combobox"
            aria-label="搜索节点"
            aria-expanded={showResults}
            aria-controls={listboxId}
            aria-autocomplete="list"
            value={query}
            placeholder="搜索节点名或标签…"
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-600"
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
          />
          {query ? (
            <button
              type="button"
              aria-label="清空搜索"
              onClick={() => {
                setQuery('')
                setOpen(false)
                setActiveIndex(0)
              }}
              className="text-sm text-slate-500 hover:text-slate-200"
            >
              ×
            </button>
          ) : null}
        </div>
      </form>

      {showResults ? (
        <div
          id={listboxId}
          role="listbox"
          aria-label="节点搜索结果"
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-xl border border-cyan-300/20 bg-[#071426]/98 p-1 shadow-[0_20px_60px_rgb(0_0_0_/_0.55)] backdrop-blur"
        >
          {results.length > 0 ? (
            results.map((node, index) => (
              <button
                key={node.id}
                type="button"
                role="option"
                aria-selected={index === activeIndex}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => selectNode(node)}
                className={[
                  'block w-full rounded-lg px-3 py-2 text-left transition-colors',
                  index === activeIndex ? 'bg-cyan-400/12' : 'hover:bg-white/5',
                ].join(' ')}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-slate-100">{node.title}</span>
                  <span className="shrink-0 text-[10px] text-slate-500">L{node.level}</span>
                </span>
                <span className="mt-0.5 block truncate text-[10px] text-slate-500">
                  {node.id.split('-')[0]} · {node.tags.slice(0, 3).join(' / ')}
                </span>
              </button>
            ))
          ) : (
            <p className="px-3 py-4 text-center text-xs text-slate-500">未找到相关节点</p>
          )}
        </div>
      ) : null}
    </div>
  )
}
