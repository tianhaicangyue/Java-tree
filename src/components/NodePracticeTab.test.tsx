import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { ChoicePractice } from '../data/types'
import { NodePracticeTab } from './NodePracticeTab'

const practice: ChoicePractice[] = [
  {
    type: 'choice',
    question: 'HashMap 的 key 具有什么特点？',
    options: ['必须有序', '不能重复', '只能是 String', '不能为 null'],
    answer: 1,
    explain: 'HashMap 中同一个 key 只能对应一个值。',
  },
]

describe('NodePracticeTab', () => {
  it('renders choice options and text tasks', () => {
    const html = renderToStaticMarkup(
      <NodePracticeTab practice={practice} tasks={['完成一个 HashMap 小练习']} />,
    )

    expect(html).toContain('data-practice-tab="true"')
    expect(html).toContain('HashMap 的 key 具有什么特点？')
    expect((html.match(/data-option-index=/g) ?? []).length).toBe(4)
    expect(html).toContain('完成一个 HashMap 小练习')
    expect(html).toContain('不提供在线运行代码')
    expect(html).not.toContain('回答正确')
  })

  it('shows an empty state when practice and tasks are missing', () => {
    const html = renderToStaticMarkup(<NodePracticeTab />)

    expect(html).toContain('该节点的练习内容正在整理中。')
  })
})
