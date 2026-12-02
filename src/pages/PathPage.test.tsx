import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { PathPage } from './PathPage'

describe('PathPage', () => {
  it('renders every core node grouped into seven levels', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/path']}>
        <PathPage />
      </MemoryRouter>,
    )

    expect(html).toContain('data-page="path"')
    expect(html).toContain('Java 核心主干')
    expect((html.match(/data-path-node-id=/g) ?? []).length).toBe(57)
    expect((html.match(/data-path-level=/g) ?? []).length).toBe(7)
    expect(html).toContain('认识 Java（JVM/JRE/JDK）')
    expect(html).toContain('完整小项目雏形')
    expect(html).toContain('可学')
    expect(html).toContain('锁定')
    expect(html).toContain('点击任意节点可返回技能树并自动定位')
  })
})
