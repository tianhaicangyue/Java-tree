# Phase 2 知识点内容清单（Codex 填充依据）

> 用途：给每个节点圈定「必须讲清的知识点」，避免 AI 写偏或堆错重点。
> 配合：`docs/Phase2内容生产计划.md`（批次与顺序）+ `docs/Phase2-黄金模板-1.2类型转换.md`（风格样板）。
> 符号：`[done]` 已有完整内容；`[模板]` 黄金模板已覆盖；`🔑` 关键节点；`🏁` 里程碑；`◇` 可选支线。

---

## L0 启程

| 节点 | 必讲知识点 | 示例 / 练习 / 任务侧重 |
|------|-----------|----------------------|
| 0.1 认识Java [done] | — | — |
| 0.2 安装JDK与环境配置 | JDK 下载源与 LTS 版本(17)；`JAVA_HOME` 与 `PATH` 的作用；`java -version` 验证 | 无代码示例，用命令步骤表达；练习考 JAVA_HOME/PATH 区别；任务=实测安装并验证 |
| 0.3 IDE使用（IntelliJ IDEA） | 新建工程、包/目录结构、`main` 快捷生成、运行快捷键 | 示例=从建工程到运行 Hello World 的操作流；任务=建项目跑通 |
| 0.4 第一个程序 Hello World 🔑 | `main` 固定签名；`System.out.println`；分号/大小写敏感；`public class` 与文件名一致 | 示例=完整体；练习考 main 签名与 println 作用；任务=改文案、写两行输出 |
| 0.5 程序基本结构与注释 🏁 | 类→方法→语句三层结构；三种注释(`//`、`/* */`、`/** */`)；命名规范与缩进 | 示例=带三种注释的小程序；练习考注释类型/命名规范；任务=给代码补注释 |

## L1 语言基础

| 节点 | 必讲知识点 | 示例 / 练习 / 任务侧重 |
|------|-----------|----------------------|
| 1.1 变量与基本数据类型 🔑 [done] | — | — |
| 1.2 类型转换 [模板] | 隐式 vs 强制转换；整数除法截断；溢出；char/int 可互转、boolean 不参与 | 已由黄金模板覆盖，照搬即可 |
| 1.3 运算符与表达式 | 算术/比较/逻辑/赋值；`%` 取余；`&&` `||` 短路；`++`/`--` 前后置；优先级 | 示例=综合表达式；练习考取余、短路、前后置；任务=写表达式算结果 |
| 1.4 条件判断 if/else/switch | `if`/`else if`/`else`；嵌套与 else 归属；`switch`(整数/字符串)与 `break` 穿透 | 示例=if-else 与 switch 对比；练习考 else 归属、break；任务=成绩等级判断 |
| 1.5 循环 for/while/do-while | 三种循环写法；`break`/`continue`；`do-while` 至少一次；循环条件防死循环 | 示例=三种循环打印 1..5；练习考循环次数、break vs continue；任务=求和、乘法表 |
| 1.6 数组 🔑 | 声明/初始化/字面量；`length`；索引从 0；越界异常；普通 `for` 遍历(增强 for 留到 3.7) | 示例=创建+遍历+求和；练习考索引与 length；任务=求最大最小值 |
| 1.7 方法 🔑 | 定义/参数/返回/调用；`void`；基本类型参数传值；重载概念(轻讲) | 示例=定义 `add(int,int)`；练习考返回值与传值；任务=把重复代码抽成方法 |
| 1.8 命令行计算器 🏁 | 综合：`Scanner` 读输入(本里程碑允许引入此 API)、循环菜单、`switch`、方法拆分 | 示例=菜单框架 + Scanner 读数字；任务=分步实现四则运算计算器 |

## L2 面向对象（主干）

| 节点 | 必讲知识点 | 示例 / 练习 / 任务侧重 |
|------|-----------|----------------------|
| 2.1 类与对象 🔑 | 类定义；成员变量；构造器；`new` 创建对象；`this`；类 vs 对象 | 示例=定义 `Person` 并 `new`；练习考构造器/new/成员 vs 局部；任务=定义并使用自己的类 |
| 2.2 封装与访问控制 | `private`/默认/`protected`/`public`；getter/setter；封装的意义 | 示例=字段私有 + getter/setter；练习考 private 作用与访问级别；任务=给类加封装 |
| 2.3 继承 🔑 | `extends`；`super`；方法重写 `@Override`；单继承；`Object` 是所有类父类 | 示例=`Animal`/`Cat` 继承；练习考 super/重写/单继承；任务=设计继承关系 |
| 2.4 多态 🔑 | 向上转型；动态绑定；`instanceof`；父类引用指向子类对象 | 示例=父类引用调用子类重写方法；练习考动态绑定/向上转型/instanceof；任务=用多态重构 |
| 2.5 接口 🔑 | `interface`；`implements`；多实现；接口方法默认 `public abstract` | 示例=自定义接口 + 实现类；练习考接口 vs 类、多实现；任务=定义并实现接口 |
| 2.6 抽象类 vs 接口 | `abstract` 类/方法；二者区别(单继承多实现；抽象类有状态/构造器)；何时用 | 示例=同一场景两种方案对比；练习考取舍；任务=判断场景选型 |
| 2.7 static 与 final | `static` 变量/方法；类成员归属；`final` 常量/方法/类；常量命名(全大写) | 示例=static 计数器 + final 常量；练习考 static 归属与 final；任务=用 static 计数 |
| 2.8 内部类 ◇ | 成员/局部/匿名内部类；匿名类常见于 Comparator；`Outer.this` | 示例=匿名内部类实现 Comparator；练习考语法；任务=写一个匿名内部类 |
| 2.9 枚举 | `enum` 定义与字段；`values()`/`valueOf()`；在 `switch` 中使用 | 示例=枚举 + switch；练习考本质与常用方法；任务=用枚举表示状态 |
| 2.10 异常处理 🔑 | 异常体系(Throwable/Exception/RuntimeException)；`try-catch-finally`；`throws`/`throw`；自定义异常 | 示例=捕获除零/空指针；练习考 finally 与传播；任务=写 try-catch 处理输入 |
| 2.11 控制台学生/图书管理系统 🏁 | 综合 OOP：类设计 + **数组存储**(集合留到 L3) + `Scanner` 输入 + 菜单循环 + 封装 | 示例=菜单 + 数组 CRUD 骨架；任务=分步实现增删查 |

## L3 常用类与集合

| 节点 | 必讲知识点 | 示例 / 练习 / 任务侧重 |
|------|-----------|----------------------|
| 3.1 String 与字符串处理 | 不可变；字面量 vs `new`；常用 API(`equals/length/charAt/substring/indexOf/split/trim`)；`StringBuilder` 场景 | 示例=常用 API 演示；练习考 equals 不用 `==`、不可变、substring 下标；任务=字符串处理 |
| 3.2 包装类与自动装箱 | 8 个包装类；自动装箱/拆箱；`Integer.parseInt`；缓存(-128~127)；`==` vs `equals` | 示例=装箱拆箱 + parse；练习考装箱缓存/`==` 与 equals；任务=字符串转数字 |
| 3.3 集合框架概览 🔑 | 体系(Collection→List/Set/Queue；Map 独立)；List/Set/Map 三定位(有序可重复/无序不重复/键值)；选型 | 示例=三种集合存数据对比；练习考选型；任务=判断场景选集合 |
| 3.4 ArrayList 与 LinkedList | 动态数组与链表；`add/get/set/remove/size`；遍历；二者性能差异 | 示例=两种 List 操作对比；练习考方法与复杂度；任务=用 ArrayList 存列表 |
| 3.5 HashMap/HashSet/TreeMap 🔑 [done] | — | — |
| 3.6 泛型 | 泛型意义(类型安全)；泛型类/方法；`<String>` 写法；通配符 `?`(轻讲) | 示例=泛型集合 + 自定义泛型类；练习考作用与 raw type；任务=用泛型重构 |
| 3.7 迭代器与增强 for | `Iterator`(hasNext/next/remove)；增强 for 语法；遍历中删除的正确姿势；快速失败 | 示例=增强 for + Iterator；练习考增强 for 与遍历删除；任务=遍历集合 |
| 3.8 日期与时间 java.time | `LocalDate/Time/DateTime`；`now/of`；`parse/format`(DateTimeFormatter)；不可变性 | 示例=日期格式化；练习考不可变与 parse/format；任务=算两天差 |
| 3.9 正则表达式 | `Pattern`/`Matcher`；`matches/find`；元字符(`\d \w . * + ? [] {n} ^ $`)；`replaceAll/split` | 示例=校验手机号/邮箱；练习考正则含义；任务=写正则校验 |
| 3.10 词频统计 🏁 | 综合：`split` 切词 + `HashMap` 计数 + 遍历；可选排序 | 示例=统计一段文本词频；任务=分步实现 |

## L4 IO 与文件

| 节点 | 必讲知识点 | 示例 / 练习 / 任务侧重 |
|------|-----------|----------------------|
| 4.1 File 与路径 | `File` 的 `exists/isFile/isDirectory/listFiles`；绝对/相对路径；`Paths`/`Files`(轻讲) | 示例=遍历目录；练习考路径与 File API；任务=列目录 |
| 4.2 字节流 / 字符流 | 字节 vs 字符流；`FileInput/OutputStream`、`FileReader/Writer`；`try-with-resources` 关闭 | 示例=读一个文件写一个文件；练习考字节 vs 字符、关闭；任务=文件复制 |
| 4.3 缓冲流 | `BufferedReader/Writer`；`readLine`；缓冲加速原理 | 示例=按行读文件；练习考缓冲意义；任务=逐行读并处理 |
| 4.4 对象序列化 | `Serializable` 接口；`ObjectInput/OutputStream`；`serialVersionUID`；`transient` | 示例=存/取一个对象；练习考序列化条件与 transient；任务=序列化到文件 |
| 4.5 NIO 基础 ◇ | Buffer/Channel 概念；`Files.readAllLines/write/copy/move`；与旧 IO 对比 | 示例=Files 便捷方法；练习考 NIO 优势；任务=用 Files 读写 |
| 4.6 文件处理器 🏁 | 综合：读文件 → 处理(统计/转换) → 写文件，含缓冲流 + 异常 | 示例=过滤/统计处理骨架；任务=分步实现 |

## L5 并发与进阶

| 节点 | 必讲知识点 | 示例 / 练习 / 任务侧重 |
|------|-----------|----------------------|
| 5.1 多线程基础 🔑 | 进程 vs 线程；`Thread` 与 `Runnable`；`start()` vs `run()`；生命周期；`join` | 示例=两线程交替打印；练习考 start vs run、Runnable；任务=起两个线程 |
| 5.2 线程同步与锁 🔑 | 竞态条件；`synchronized` 方法/块；锁对象；可见性/原子性；`volatile`(轻讲) | 示例=共享计数器加锁；练习考 synchronized 作用与锁对象；任务=修复线程不安全 |
| 5.3 线程池与并发工具类 | `Executors`/`ExecutorService`；`submit`；`Callable` 与 `Future`；`shutdown` | 示例=线程池执行任务；练习考线程池好处与 Future；任务=用线程池跑任务 |
| 5.4 Lambda 🔑 | 函数式接口；lambda 语法；方法引用 `::`；内置函数式接口(轻讲) | 示例=用 lambda 替换匿名类；练习考前提与语法；任务=用 lambda 简化排序 |
| 5.5 Stream API 🔑 | 创建 Stream；中间操作(map/filter/sorted/distinct)；终结操作(forEach/collect/count/reduce)；惰性 | 示例=链式处理集合；练习考中间 vs 终结与惰性；任务=用 stream 过滤统计 |
| 5.6 Optional | 空指针问题；`ofNullable/of`；`isPresent/ifPresent/orElse/orElseGet` | 示例=安全取值；练习考 orElse vs orElseGet；任务=用 Optional 防空指针 |
| 5.7 反射 ◇ | `Class` 对象；获取构造/字段/方法；动态调用；可访问性 | 示例=反射读一个类的结构；练习考 Class 获取方式；任务=反射调用方法 |
| 5.8 注解 ◇ | 内置注解(`@Override/@Deprecated`)；元注解(`@Target/@Retention`)；自定义注解；反射读取 | 示例=自定义注解 + 反射读取；练习考 @Target/@Retention；任务=自定义注解 |
| 5.9 JVM 内存结构与 GC 概览 | 堆/栈/方法区(元空间)分工；对象在堆、引用在栈；GC 基本概念；OOM | 示例=用文字图展示对象分配；练习考堆栈分工；任务=画一张内存示意图 |
| 5.10 生产者-消费者 🏁 | 综合：共享队列 + 线程协调(`wait/notify` 或 `BlockingQueue`) | 示例=BlockingQueue 骨架；任务=分步实现 |

## L6 工程实践

| 节点 | 必讲知识点 | 示例 / 练习 / 任务侧重 |
|------|-----------|----------------------|
| 6.1 Maven / Gradle 构建 🔑 | 构建工具意义；依赖管理；坐标(groupId/artifactId/version)；生命周期(clean/compile/test/package) | 示例=建 Maven 工程 + 加依赖；练习考坐标与生命周期；任务=加依赖并打包 |
| 6.2 单元测试 JUnit | 测试意义；`@Test`；断言(assertEquals/assertTrue)；`@BeforeEach`；命名规范 | 示例=给方法写测试；练习考断言与意义；任务=为工具方法写测试 |
| 6.3 日志 SLF4J/Logback | 门面 vs 实现；级别(TRACE/DEBUG/INFO/WARN/ERROR)；占位符 `{}`；用日志替换 println | 示例=打印各级日志；练习考级别过滤；任务=给代码加日志 |
| 6.4 调试技巧 | 断点、单步(Step Over/Into/Out)、监视变量、表达式求值、条件断点 | 示例=在 bug 代码上演示断点；练习考调试流程；任务=用断点找 bug |
| 6.5 Git 版本控制 | `init/add/commit/status/log/diff`；分支/合并；远程 push/pull；`.gitignore` | 示例=命令序列；练习考 add vs commit 与分支；任务=建仓库提交并开分支 |
| 6.6 代码规范与重构 | 命名规范；SOLID 简述；DRY；坏味道(长方法/魔数/重复)；提取方法/重命名 | 示例=重构一段坏代码；练习考 SOLID；任务=重构一段代码 |
| 6.7 完整小项目雏形 🏁🔑 | 综合工程：需求→类设计→分层→测试→打包，串起 Maven/JUnit/日志 | 示例=项目骨架(readme + 目录 + 一个模块)；任务=分步实现 |

---

## 给 Codex 的使用说明

1. 填某个节点时，先看**该节点的「必讲知识点」**：`concepts` 要覆盖这些点、`exampleCode` 演示其中 2~4 个关键点、`practice` 考易错点、`tasks` 围绕它们出动手任务。
2. **风格与格式**严格照 `docs/Phase2-黄金模板-1.2类型转换.md`。
3. 两个关键坑（已在表中特别标注）：
   - `1.8` 里程碑需引入 `Scanner` 读输入（里程碑允许引入一个必要的新 API，需在 concepts 中说明）
   - `2.11` 里程碑用**数组**存储，不能跳用集合（ArrayList 到 3.4 才学）
4. 每完成一批执行 `pnpm build` + `pnpm test`，并更新 `docs/progress.md`。