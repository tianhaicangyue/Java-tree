import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from './App'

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

describe('App routes', () => {
  for (const route of routes) {
    it(`renders the ${route.pageId} page`, () => {
      expect(renderAt(route.path)).toContain(`data-page="${route.pageId}"`)
    })
  }
})
