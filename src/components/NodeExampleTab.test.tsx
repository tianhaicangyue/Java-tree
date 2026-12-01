import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { NodeExampleTab } from './NodeExampleTab'

describe('NodeExampleTab', () => {
  it('renders read-only Java code and a copy button before highlighting finishes', () => {
    const code = 'public class Demo {\n    public static void main(String[] args) {}\n}'
    const html = renderToStaticMarkup(<NodeExampleTab code={code} />)

    expect(html).toContain('data-example-tab="true"')
    expect(html).toContain('只读示例')
    expect(html).toContain('不提供在线运行')
    expect(html).toContain('复制示例')
    expect(html).toContain('public class Demo')
    expect(html).toContain('data-highlighted="false"')
  })

  it('shows an empty state when no example exists', () => {
    const html = renderToStaticMarkup(<NodeExampleTab />)

    expect(html).toContain('该节点的示例代码正在整理中。')
  })
})
