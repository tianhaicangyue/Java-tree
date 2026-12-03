# Phase 2 黄金模板 · 1.2 类型转换

> 用途：2A 打样节点。**这是后续所有节点内容的「参照样板」**——风格、详略、写法都以本文件为准。
> 适用者：你（审阅）+ Codex（few-shot 参照）。
> 说明：下面的 `makeNode({...})` 是可完整复制的成品；元数据（id/prerequisites/tags 等）与 `src/data/core.ts` 现有条目保持一致，**只新增内容字段**。

---

## 一、完整成品（可直接复制粘贴进 core.ts）

```ts
makeNode({
  id: '1.2-类型转换',
  level: 1,
  kind: 'core',
  title: '类型转换',
  prerequisites: ['1.1-变量与基本数据类型'],
  tags: ['语法', '类型转换'],
  estimatedMinutes: 30,
  summary: '隐式/强制转换、精度丢失、溢出',
  concepts: [
    '隐式转换：小范围类型自动转为大范围（byte→short→int→long→float→double），不会丢数据',
    '强制转换：大范围转小范围要写 (目标类型)，可能精度丢失或溢出',
    '整数除法：两个 int 相除结果仍是 int，小数部分被截断（不是四舍五入）',
    'char 本质是整数可以和 int 互转；boolean 不参与数值转换',
  ],
  exampleCode: `
public class TypeCastDemo {
    public static void main(String[] args) {
        // 1. 隐式转换：int 自动变 double，不丢数据
        int intNum = 10;
        double doubleNum = intNum;          // 结果是 10.0
        System.out.println("int -> double: " + doubleNum);

        // 2. 强制转换：大范围转小范围，写 (目标类型)
        double big = 9.99;
        int small = (int) big;              // 截断小数 → 9
        System.out.println("double -> int: " + small);

        // 3. 整数除法：两个 int 相除，结果还是 int
        int a = 5, b = 2;
        System.out.println("5 / 2 = " + (a / b));   // 2，不是 2.5

        // 4. 溢出：超出范围会回绕
        byte maxByte = 127;
        byte overflow = (byte) (maxByte + 1);        // 溢出为 -128
        System.out.println("127 + 1 -> " + overflow);
    }
}
`.trim(),
  practice: [
    {
      type: 'choice',
      question: '`double d = 10;` 这行代码属于哪种转换？',
      options: ['强制转换', '隐式转换', '字符串转换', '会编译报错'],
      answer: 1,
      explain: 'int 类型的 10 自动转为 double，无需写 (double)，属于隐式转换。',
    },
    {
      type: 'choice',
      question: '表达式 `7 / 2` 的结果是？',
      options: ['3.5', '3', '4', '3.0'],
      answer: 1,
      explain: '两个 int 相除结果仍是 int，小数部分被截断，结果为 3。',
    },
    {
      type: 'choice',
      question: '下面哪个转换会丢失精度？',
      options: ['byte → int', 'int → long', 'double → int', 'int → double'],
      answer: 2,
      explain: 'double 转 int 是强制转换，小数被截断会丢精度；其余都是隐式转换，不丢数据。',
    },
  ],
  tasks: [
    '写一个程序，把 int 变量隐式转成 double 打印，观察多出的小数点',
    '写一个程序，把 double 强制转成 int，比较转换前后的值，说明小数去哪了',
    '分别计算 `1 / 3` 与 `1.0 / 3`，解释两个结果为何不同',
  ],
  resources: [
    { title: 'Baeldung · Type Casting in Java', url: 'https://www.baeldung.com/java-type-casting' },
    { title: 'GeeksforGeeks · Type conversion in Java', url: 'https://www.geeksforgeeks.org/type-conversion-java-examples/' },
  ],
})
```

---

## 二、写作配方（Codex 照此推广到其他节点）

这套写法为什么这么组织，推广到任何节点时照搬同一结构：

| 字段 | 配方 |
|------|------|
| `concepts` | 3~6 条；**每条只讲一个规则/结论**，大白话 + 括号示例；不写半成品代码 |
| `exampleCode` | 一个**完整类**（`public class` + `main`，Java 17）；用 `// 1. 2. 3.` 分块演示 2~4 个关键点；每块一句注释 + 一句 `println` 输出，20 行左右 |
| `practice` | 每题针对**一个易错/易混点**；4 个选项；`answer` 是 0 起下标、唯一正确；`explain` 一句话给理由 |
| `tasks` | **从「照抄改」到「自己写」递进**；每条都写清「做什么」；3 条以内 |
| `resources` | 1~3 条，官方/权威优先（Baeldung / GeeksforGeeks / 廖雪峰 / 官方文档） |

**通用红线**（每节点都遵守）：
- Java 版本统一 **17 LTS**
- 只用本节点 + 前置已学的语法，不引入未学 API
- 禁用过时/易错写法：`Vector`、`Hashtable`、raw type、`==` 比字符串、空 `catch`、滥用 `StringBuffer`
- 示例必须能 `javac` 编译通过

---

## 三、你的审阅清单（就看 4 点）

1. **零基础能不能看懂**：每个 concept 是否一句话说得清？
2. **示例能不能编译**：拿去 `javac TypeCastDemo.java` 能不能过？
3. **有没有"没学过的语法"**：示例里是否只用了变量 + println（没混入循环/方法/集合等后续内容）？
4. **练习答案对不对**：三道题答案下标是否与选项对应、解释是否成立？

---

## 四、审阅通过后，发给 Codex 的下一句

> 把 docs/Phase2-黄金模板-1.2类型转换.md 里的 1.2 内容写入 src/data/core.ts（保持元数据不变，只补内容），跑 pnpm build + pnpm test；通过后按同一标准继续 2B，为 L0+L1 剩余 10 个节点补全内容。