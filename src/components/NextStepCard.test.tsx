import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { coreNodes } from '../data/core'
import { NextStepCard } from './NextStepCard'

describe('NextStepCard', () => {
  it('renders the main recommendation and candidate list', () => {
    const recommendations = coreNodes.slice(0, 4)
    const html = renderToStaticMarkup(
      <NextStepCard recommendations={recommendations} onSelect={() => undefined} />,
    )

    expect(html).toContain('data-next-step-card="true"')
    expect(html).toContain(`data-recommendation-node-id="${recommendations[0].id}"`)
    expect(html).toContain(recommendations[0].title)
    expect(html).toContain('去学它')
    expect(html).toContain('备选路径')
    expect(html).toContain(recommendations[1].title)
    expect(html).toContain(recommendations[3].title)
    expect(html).not.toContain(recommendations[4]?.title ?? '__none__')
  })

  it('renders an empty state when no candidate exists', () => {
    const html = renderToStaticMarkup(<NextStepCard recommendations={[]} onSelect={() => undefined} />)

    expect(html).toContain('data-next-step-card="empty"')
    expect(html).toContain('当前可学节点已全部完成')
  })
})
