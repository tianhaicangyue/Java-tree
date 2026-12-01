import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { ResourceLink } from '../data/types'
import { NodeResourcesTab } from './NodeResourcesTab'

const resources: ResourceLink[] = [
  { title: 'Java Collections Framework', url: 'https://dev.java/learn/collections/' },
  {
    title: 'HashMap API',
    url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html',
  },
]

describe('NodeResourcesTab', () => {
  it('renders external resource links safely in a new tab', () => {
    const html = renderToStaticMarkup(<NodeResourcesTab resources={resources} />)

    expect(html).toContain('data-resources-tab="true"')
    expect((html.match(/data-resource-index=/g) ?? []).length).toBe(2)
    expect(html).toContain('Java Collections Framework')
    expect(html).toContain('dev.java')
    expect(html).toContain('docs.oracle.com')
    expect(html).toContain('target="_blank"')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain('外链将在新标签页打开')
  })

  it('shows an empty state when resources are missing', () => {
    const html = renderToStaticMarkup(<NodeResourcesTab />)

    expect(html).toContain('该节点的学习资源正在整理中。')
  })
})
