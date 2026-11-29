interface PagePlaceholderProps {
  pageId: string
  eyebrow: string
  title: string
  description: string
  upcoming: string
}

export function PagePlaceholder({
  pageId,
  eyebrow,
  title,
  description,
  upcoming,
}: PagePlaceholderProps) {
  return (
    <section data-page={pageId} className="space-y-6">
      <header className="max-w-2xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300/75">
          {eyebrow}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">{description}</p>
      </header>

      <div className="grid min-h-80 place-items-center rounded-2xl border border-dashed border-cyan-300/20 bg-slate-950/45 p-6 text-center shadow-[inset_0_1px_0_rgb(255_255_255_/_0.03)]">
        <div>
          <span
            aria-hidden="true"
            className="mx-auto grid size-14 place-items-center rounded-2xl border border-cyan-300/20 bg-cyan-400/10 text-2xl"
          >
            🧩
          </span>
          <h2 className="mt-4 text-lg font-medium text-slate-100">页面骨架已就绪</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{upcoming}</p>
        </div>
      </div>
    </section>
  )
}
