import { describe, expect, it } from 'vitest'
import { coreNodes } from './core'

const expectedIds = [
  '0.1-认识Java',
  '0.2-安装JDK与环境配置',
  '0.3-IDE使用',
  '0.4-第一个程序',
  '0.5-程序基本结构与注释',
  '1.1-变量与基本数据类型',
  '1.2-类型转换',
  '1.3-运算符与表达式',
  '1.4-条件判断',
  '1.5-循环',
  '1.6-数组',
  '1.7-方法初步',
  '1.8-命令行计算器',
  '2.1-类与对象',
  '2.2-封装与访问控制',
  '2.3-继承',
  '2.4-多态',
  '2.5-接口',
  '2.6-抽象类vs接口',
  '2.7-static与final',
  '2.8-内部类',
  '2.9-枚举',
  '2.10-异常处理',
  '2.11-控制台管理系统',
  '3.1-String与字符串处理',
  '3.2-包装类与自动装箱',
  '3.3-集合框架概览',
  '3.4-ArrayList与LinkedList',
  '3.5-HashMap与Set',
  '3.6-泛型',
  '3.7-迭代器与增强for',
  '3.8-日期与时间',
  '3.9-正则表达式',
  '3.10-词频统计',
  '4.1-File与路径',
  '4.2-字节流与字符流',
  '4.3-缓冲流',
  '4.4-对象序列化',
  '4.5-NIO基础',
  '4.6-文件处理器',
  '5.1-多线程基础',
  '5.2-线程同步与锁',
  '5.3-线程池与并发工具',
  '5.4-Lambda表达式',
  '5.5-StreamAPI',
  '5.6-Optional',
  '5.7-反射',
  '5.8-注解',
  '5.9-JVM内存与GC',
  '5.10-生产者消费者模型',
  '6.1-Maven与Gradle',
  '6.2-单元测试JUnit',
  '6.3-日志SLF4J',
  '6.4-调试技巧',
  '6.5-Git版本控制',
  '6.6-代码规范与重构',
  '6.7-完整小项目雏形',
]

const milestoneIds = [
  '0.5-程序基本结构与注释',
  '1.8-命令行计算器',
  '2.11-控制台管理系统',
  '3.10-词频统计',
  '4.6-文件处理器',
  '5.10-生产者消费者模型',
  '6.7-完整小项目雏形',
]

const sideQuestIds = ['2.8-内部类', '4.5-NIO基础', '5.7-反射', '5.8-注解']

describe('coreNodes', () => {
  it('contains the 57 documented nodes in source order', () => {
    expect(coreNodes.map((node) => node.id)).toEqual(expectedIds)
  })

  it('contains 7 milestones and 4 optional side quests', () => {
    expect(coreNodes.filter((node) => node.kind === 'milestone').map((node) => node.id)).toEqual(
      milestoneIds,
    )
    expect(coreNodes.filter((node) => node.kind === 'side').map((node) => node.id)).toEqual(
      sideQuestIds,
    )
  })

  it('marks exactly the documented key nodes', () => {
    expect(coreNodes.filter((node) => node.key).map((node) => node.id)).toEqual([
      '0.4-第一个程序',
      '1.1-变量与基本数据类型',
      '1.6-数组',
      '1.7-方法初步',
      '2.1-类与对象',
      '2.3-继承',
      '2.4-多态',
      '2.5-接口',
      '2.10-异常处理',
      '3.3-集合框架概览',
      '3.5-HashMap与Set',
      '5.1-多线程基础',
      '5.2-线程同步与锁',
      '5.4-Lambda表达式',
      '5.5-StreamAPI',
      '6.1-Maven与Gradle',
      '6.7-完整小项目雏形',
    ])
  })
  it('keeps the documented node count for each level', () => {
    const levelCounts = Array.from({ length: 7 }, (_, level) =>
      coreNodes.filter((node) => node.level === level).length,
    )

    expect(levelCounts).toEqual([5, 8, 11, 10, 6, 10, 7])
  })

  it('has unique ids and only existing prerequisites', () => {
    const ids = new Set(coreNodes.map((node) => node.id))

    expect(ids.size).toBe(57)
    for (const node of coreNodes) {
      for (const prerequisite of node.prerequisites) {
        expect(ids.has(prerequisite), `${node.id} -> ${prerequisite}`).toBe(true)
      }
    }
  })

  it('provides placeholder content and applies the XP rule to every node', () => {
    expect(coreNodes.every((node) => node.content.summary.trim().length > 0)).toBe(true)
    expect(coreNodes.every((node) => node.xp === 40 + node.estimatedMinutes)).toBe(true)
    expect(coreNodes.reduce((total, node) => total + node.estimatedMinutes, 0)).toBe(3485)
  })
})
