import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { coreNodes } from '../data/core'
import { NodeDetailDrawer } from './NodeDetailDrawer'

describe('NodeDetailDrawer', () => {
  it('renders node title, status, summary and metadata', () => {
    const node = coreNodes.find((candidate) => candidate.id === '0.1-认识Java')
    if (!node) throw new Error('Expected core node')

    const html = renderToStaticMarkup(
      <NodeDetailDrawer node={node} status="available" onClose={() => undefined} />,
    )

    expect(html).toContain('role="dialog"')
    expect(html).toContain('data-drawer-node-id="0.1-认识Java"')
    expect(html).toContain('认识 Java（JVM/JRE/JDK）')
    expect(html).toContain('可学')
    expect(html).toContain('理解 Java 运行机制与三者关系')
    expect(html).toContain('T4.1')
  })
})
