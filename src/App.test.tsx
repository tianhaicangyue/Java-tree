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

  it('renders the progress HUD with store data', () => {
    const html = renderAt('/overview')

    expect(html).toContain('data-level="1"')
    expect(html).toContain('data-xp="0"')
    expect(html).toContain('data-mastered="0"')
  })
})
