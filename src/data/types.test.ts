import { describe, expect, expectTypeOf, it } from 'vitest'
import type {
  Badge,
  NodeContent,
  NodeKind,
  NodeProgress,
  ProgressState,
  SkillNode,
} from './types'

const badge = {
  id: 'starter',
  title: '启程者',
  description: '完成新手引导。',
  icon: '🌟',
} satisfies Badge

const content = {
  summary: '理解变量的声明与使用。',
  concepts: ['变量类型', '变量作用域'],
  exampleCode: 'int score = 100;',
  practice: [
    {
      type: 'choice',
      question: 'int 属于哪种类型？',
      options: ['基本类型', '引用类型'],
      answer: 0,
      explain: 'int 是 Java 的基本数据类型。',
    },
  ],
  tasks: ['声明一个保存年龄的变量。'],
  resources: [{ title: 'Java 官方教程', url: 'https://dev.java/learn/' }],
} satisfies NodeContent

const node = {
  id: '1.1-变量',
  branch: 'core',
  level: 0,
  kind: 'core',
  title: '变量',
  prerequisites: [],
  tags: ['基础'],
  estimatedMinutes: 30,
  xp: 20,
  badge: badge.id,
  content,
} satisfies SkillNode

const nodeProgress = {
  status: 'available',
  progress: 0,
  updatedAt: '2026-11-29T09:00:00.000Z',
} satisfies NodeProgress

const progress = {
  version: 1,
  nodes: { [node.id]: nodeProgress },
  xp: 0,
  level: 1,
  badges: [badge.id],
  checkin: ['2026-11-29'],
} satisfies ProgressState

describe('data types', () => {
  it('supports a complete node and progress snapshot', () => {
    expect(node.prerequisites).toEqual([])
    expect(node.content.practice?.[0].type).toBe('choice')
    expect(progress.nodes[node.id].status).toBe('available')
    expect(progress.badges).toContain(badge.id)
  })

  it('keeps node kinds constrained to the documented union', () => {
    expectTypeOf<SkillNode['kind']>().toEqualTypeOf<NodeKind>()
  })
})
