import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { coreNodes } from '../data/core'
import { NodeDetailDrawer, type PrerequisiteDetail } from './NodeDetailDrawer'

describe('NodeDetailDrawer', () => {
  it('renders the drawer framework, four tabs and prerequisite statuses', () => {
    const node = coreNodes.find((candidate) => candidate.id === '3.5-HashMap与Set')
    if (!node) throw new Error('Expected core node')

    const prerequisites: PrerequisiteDetail[] = [
      {
        node: coreNodes.find((candidate) => candidate.id === '3.3-集合框架概览')!,
        status: 'mastered',
      },
      {
        node: coreNodes.find((candidate) => candidate.id === '2.6-抽象类vs接口')!,
        status: 'locked',
      },
    ]

    const html = renderToStaticMarkup(
      <NodeDetailDrawer
        node={node}
        status="available"
        prerequisites={prerequisites}
        onMaster={() => undefined}
        onClose={() => undefined}
      />,
    )

    expect(html).toContain('role="dialog"')
    expect(html).toContain('data-drawer-node-id="3.5-HashMap与Set"')
    expect(html).toContain('HashMap / HashSet / TreeMap')
    expect((html.match(/role="tab"/g) ?? []).length).toBe(4)
    expect(html).toContain('>讲解<')
    expect(html).toContain('>示例<')
    expect(html).toContain('>练习<')
    expect(html).toContain('>资源<')
    expect(html).toContain('data-prerequisite-id="3.3-集合框架概览"')
    expect(html).toContain('已掌握')
    expect(html).toContain('锁定')
    expect(html).toContain('哈希原理、键值对、去重、排序')
    expect(html).toContain('data-concept-index="0"')
    expect(html).toContain('HashMap 基于哈希表存储键值对')
    expect(html).toContain('理解哈希冲突与扩容有助于选择集合')
    expect(html).not.toContain('概念要点列表将在 T4.2 接入')
    expect(html).toContain('我掌握了')
  })

  it('shows a content placeholder when concepts are not authored yet', () => {
    const base = coreNodes.find((candidate) => candidate.id === '0.1-认识Java')
    if (!base) throw new Error('Expected core node')
    const node = { ...base, content: { summary: base.content.summary } }

    const html = renderToStaticMarkup(
      <NodeDetailDrawer node={node} status="locked" prerequisites={[]} onMaster={() => undefined} onClose={() => undefined} />,
    )

    expect(html).toContain('该节点的概念要点正在整理中')
    expect(html).toContain('前置节点未完成')
  })

  it('shows the root-node empty prerequisite state', () => {
    const node = coreNodes.find((candidate) => candidate.id === '0.1-认识Java')
    if (!node) throw new Error('Expected core node')

    const html = renderToStaticMarkup(
      <NodeDetailDrawer
        node={node}
        status="available"
        prerequisites={[]}
        onMaster={() => undefined}
        onClose={() => undefined}
      />,
    )

    expect(html).toContain('无前置，可从起点直达。')
  })
})
