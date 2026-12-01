import type { ResourceLink } from '../data/types'

interface NodeResourcesTabProps {
  resources?: ResourceLink[]
}

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

export function NodeResourcesTab({ resources = [] }: NodeResourcesTabProps) {
  if (resources.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-4 text-sm leading-6 text-slate-500">
        该节点的学习资源正在整理中。
      </div>
    )
  }

  return (
    <section data-resources-tab="true">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            学习资源
          </h3>
          <p className="mt-1 text-[10px] text-slate-600">外链将在新标签页打开</p>
        </div>
        <span className="text-[10px] text-slate-600">{resources.length} 项</span>
      </div>

      <ul className="mt-4 space-y-2">
        {resources.map((resource, index) => (
          <li key={`${resource.url}-${index}`} data-resource-index={index}>
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 rounded-xl border border-white/8 bg-white/[0.025] px-4 py-3 transition-colors hover:border-cyan-300/25 hover:bg-cyan-400/[0.05]"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-slate-200 group-hover:text-cyan-100">
                  {resource.title}
                </span>
                <span className="mt-0.5 block truncate text-[10px] text-slate-500">
                  {hostnameOf(resource.url)}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 text-sm text-slate-500 group-hover:text-cyan-300"
              >
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
