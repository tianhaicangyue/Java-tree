import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'
import { useProgressStore } from './store/progressStore'

const routes = [
  { path: '/overview', pageId: 'overview' },
  { path: '/path', pageId: 'path' },
  { path: '/achievements', pageId: 'achievements' },
  { path: '/settings', pageId: 'settings' },
] as const

function renderAt(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

afterEach(() => {
  useProgressStore.getState().reset()
})

describe('App routes', () => {
  for (const route of routes) {
    it(`renders the ${route.pageId} page`, () => {
      expect(renderAt(route.path)).toContain(`data-page="${route.pageId}"`)
    })
  }

  it('maps stored progress to node status attributes', () => {
    const html = renderAt('/overview')

    expect(html).toMatch(/data-node-id="0\.1-认识Java"[^>]*data-status="available"/)
    expect(html).toMatch(/data-node-id="1\.1-变量与基本数据类型"[^>]*data-status="locked"/)
    expect(html).toMatch(/data-node-id="6\.5-Git版本控制"[^>]*data-status="available"/)
  })
  it('renders the progress HUD with store data', () => {
    const html = renderAt('/overview')

    expect(html).toContain('data-level="1"')
    expect(html).toContain('data-xp="0"')
    expect(html).toContain('data-skill-points="0"')
    expect(html).toContain('data-mastered="0"')
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('data-progress-percent="0"')
  })
})
