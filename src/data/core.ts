import type { SkillNode } from './types'

/**
 * 节点数据结构中不重复书写 branch、xp 和 content 外壳。
 * MVP XP 规则：基础 40 XP + 每预计学习 1 分钟获得 1 XP。
 */
type NodeSeed = Pick<
  SkillNode,
  'id' | 'level' | 'kind' | 'key' | 'title' | 'prerequisites' | 'tags' | 'estimatedMinutes'
> & {
  summary: string
  concepts?: string[]
  exampleCode?: string
  practice?: NonNullable<SkillNode['content']['practice']>
  tasks?: string[]
  resources?: NonNullable<SkillNode['content']['resources']>
}

function makeNode(seed: NodeSeed): SkillNode {
  const { summary, concepts, exampleCode, practice, tasks, resources, ...node } = seed

  return {
    ...node,
    branch: 'core',
    xp: 40 + node.estimatedMinutes,
    content: {
      summary,
      ...(concepts ? { concepts } : {}),
      ...(exampleCode ? { exampleCode } : {}),
      ...(practice ? { practice } : {}),
      ...(tasks ? { tasks } : {}),
      ...(resources ? { resources } : {}),
    },
  }
}

/**
 * Java 核心主干 57 节点。
 *
 * 4.2 表格实际标注了 6 个 🏁，但 4.1 与 4.2 的统计均要求 7 个里程碑。
 * 为同时保持 57 个节点和 7 个里程碑，L0 末尾节点 0.5 按里程碑处理。
 */
export const coreNodes: SkillNode[] = [
  // L0 启程
  makeNode({
    id: '0.1-认识Java',
    level: 0,
    kind: 'core',
    title: '认识 Java（JVM/JRE/JDK）',
    prerequisites: [],
    tags: ['Java基础', 'JVM'],
    estimatedMinutes: 20,
    summary: '理解 Java 运行机制与三者关系',
    concepts: [
      'JDK 包含 JRE，JRE 包含 JVM',
      'Java 源码先编译成字节码',
      'JVM 负责执行字节码并屏蔽平台差异',
    ],
    exampleCode: `
public class HelloJava {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '以下哪一项负责执行 Java 字节码？',
        options: ['JDK', 'JRE', 'JVM', 'IDE'],
        answer: 2,
        explain: 'JVM 负责执行字节码；JRE 包含 JVM，JDK 又包含 JRE。',
      },
    ],
    tasks: [
      '在终端运行 java -version，确认能输出版本号',
      '用自己的话说明 JDK、JRE、JVM 的关系',
    ],
    resources: [
      { title: 'Dev.java · 官方入门', url: 'https://dev.java/learn/' },
      { title: 'Java SE 官方文档', url: 'https://docs.oracle.com/en/java/javase/' },
    ],
  }),
  makeNode({
    id: '0.2-安装JDK与环境配置',
    level: 0,
    kind: 'core',
    title: '安装 JDK 与环境配置',
    prerequisites: ['0.1-认识Java'],
    tags: ['环境配置', 'JDK'],
    estimatedMinutes: 30,
    summary: '下载安装 JDK、配置 JAVA_HOME 与 PATH',
  }),
  makeNode({
    id: '0.3-IDE使用',
    level: 0,
    kind: 'core',
    title: 'IDE 使用（IntelliJ IDEA）',
    prerequisites: ['0.2-安装JDK与环境配置'],
    tags: ['工具', 'IDEA'],
    estimatedMinutes: 40,
    summary: '建工程、目录结构、运行方式、常用快捷键',
  }),
  makeNode({
    id: '0.4-第一个程序',
    key: true,
    level: 0,
    kind: 'core',
    title: '第一个程序 Hello World',
    prerequisites: ['0.3-IDE使用'],
    tags: ['入门', 'HelloWorld'],
    estimatedMinutes: 30,
    summary: '编写并运行第一个 Java 程序',
  }),
  makeNode({
    id: '0.5-程序基本结构与注释',
    level: 0,
    kind: 'milestone',
    title: '程序基本结构与注释',
    prerequisites: ['0.4-第一个程序'],
    tags: ['语法', '规范'],
    estimatedMinutes: 25,
    summary: '类/主方法结构、注释与命名规范',
  }),

  // L1 语言基础
  makeNode({
    id: '1.1-变量与基本数据类型',
    key: true,
    level: 1,
    kind: 'core',
    title: '变量与基本数据类型',
    prerequisites: ['0.5-程序基本结构与注释'],
    tags: ['语法', '数据类型'],
    estimatedMinutes: 60,
    summary: '8 种基本类型、变量声明、作用域',
    concepts: [
      '8 种基本类型及取值范围',
      '变量声明、初始化与作用域',
      '基本类型与引用类型的差异',
    ],
    exampleCode: `
public class VariableDemo {
    public static void main(String[] args) {
        int age = 18;
        double score = 95.5;
        boolean passed = true;

        System.out.println(age);
        System.out.println(score);
        System.out.println(passed);
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '下列哪一个是 Java 的基本数据类型？',
        options: ['String', 'int', 'Integer', 'ArrayList'],
        answer: 1,
        explain: 'int 是基本类型；String、Integer、ArrayList 都是引用类型。',
      },
    ],
    tasks: [
      '声明 int、double、boolean 各一个变量并打印',
      '写一段类型转换代码，并说明结果为什么变化',
    ],
    resources: [
      { title: 'Dev.java · Language Basics', url: 'https://dev.java/learn/language-basics/' },
      { title: 'Java 语言规范', url: 'https://docs.oracle.com/javase/specs/' },
    ],
  }),
  makeNode({
    id: '1.2-类型转换',
    level: 1,
    kind: 'core',
    title: '类型转换',
    prerequisites: ['1.1-变量与基本数据类型'],
    tags: ['语法', '类型转换'],
    estimatedMinutes: 30,
    summary: '隐式/强制转换、精度丢失、溢出',
  }),
  makeNode({
    id: '1.3-运算符与表达式',
    level: 1,
    kind: 'core',
    title: '运算符与表达式',
    prerequisites: ['1.1-变量与基本数据类型'],
    tags: ['语法', '运算符'],
    estimatedMinutes: 50,
    summary: '算术/比较/逻辑/赋值、优先级与结合性',
  }),
  makeNode({
    id: '1.4-条件判断',
    level: 1,
    kind: 'core',
    title: '条件判断 if/else/switch',
    prerequisites: ['1.3-运算符与表达式'],
    tags: ['流程控制', '分支'],
    estimatedMinutes: 50,
    summary: '分支结构与选择逻辑',
  }),
  makeNode({
    id: '1.5-循环',
    level: 1,
    kind: 'core',
    title: '循环 for/while/do-while',
    prerequisites: ['1.4-条件判断'],
    tags: ['流程控制', '循环'],
    estimatedMinutes: 70,
    summary: '循环结构、break/continue',
  }),
  makeNode({
    id: '1.6-数组',
    key: true,
    level: 1,
    kind: 'core',
    title: '数组',
    prerequisites: ['1.5-循环'],
    tags: ['数据结构', '数组'],
    estimatedMinutes: 60,
    summary: '一维/多维、遍历、越界与空指针',
  }),
  makeNode({
    id: '1.7-方法初步',
    key: true,
    level: 1,
    kind: 'core',
    title: '方法（函数）初步',
    prerequisites: ['1.5-循环'],
    tags: ['方法', '函数'],
    estimatedMinutes: 60,
    summary: '方法定义/调用、参数传递、返回值',
  }),
  makeNode({
    id: '1.8-命令行计算器',
    level: 1,
    kind: 'milestone',
    title: '实战：命令行计算器',
    prerequisites: ['1.7-方法初步', '1.4-条件判断'],
    tags: ['实战', '流程控制'],
    estimatedMinutes: 90,
    summary: '综合运用运算、流程、方法',
  }),

  // L2 面向对象（主干）
  makeNode({
    id: '2.1-类与对象',
    key: true,
    level: 2,
    kind: 'core',
    title: '类与对象',
    prerequisites: ['1.7-方法初步'],
    tags: ['OOP', '类与对象'],
    estimatedMinutes: 80,
    summary: '类定义、new、成员变量/方法、构造器',
  }),
  makeNode({
    id: '2.2-封装与访问控制',
    level: 2,
    kind: 'core',
    title: '封装与访问控制',
    prerequisites: ['2.1-类与对象'],
    tags: ['OOP', '封装'],
    estimatedMinutes: 60,
    summary: '访问修饰符、getter/setter',
  }),
  makeNode({
    id: '2.3-继承',
    key: true,
    level: 2,
    kind: 'core',
    title: '继承',
    prerequisites: ['2.2-封装与访问控制'],
    tags: ['OOP', '继承'],
    estimatedMinutes: 70,
    summary: 'extends、super、方法重写',
  }),
  makeNode({
    id: '2.4-多态',
    key: true,
    level: 2,
    kind: 'core',
    title: '多态',
    prerequisites: ['2.2-封装与访问控制'],
    tags: ['OOP', '多态'],
    estimatedMinutes: 60,
    summary: '向上转型、动态绑定、instanceof',
  }),
  makeNode({
    id: '2.5-接口',
    key: true,
    level: 2,
    kind: 'core',
    title: '接口',
    prerequisites: ['2.3-继承'],
    tags: ['OOP', '接口'],
    estimatedMinutes: 60,
    summary: 'interface、implements、多实现、默认方法',
  }),
  makeNode({
    id: '2.6-抽象类vs接口',
    level: 2,
    kind: 'core',
    title: '抽象类 vs 接口',
    prerequisites: ['2.5-接口', '2.3-继承'],
    tags: ['OOP', '抽象类'],
    estimatedMinutes: 50,
    summary: 'abstract、二者对比与取舍',
  }),
  makeNode({
    id: '2.7-static与final',
    level: 2,
    kind: 'core',
    title: 'static 与 final',
    prerequisites: ['2.1-类与对象'],
    tags: ['OOP', '关键字'],
    estimatedMinutes: 45,
    summary: '静态成员、常量、静态方法',
  }),
  makeNode({
    id: '2.8-内部类',
    level: 2,
    kind: 'side',
    title: '内部类',
    prerequisites: ['2.3-继承', '2.1-类与对象'],
    tags: ['OOP', '内部类'],
    estimatedMinutes: 40,
    summary: '成员/局部/匿名内部类（可选支线）',
  }),
  makeNode({
    id: '2.9-枚举',
    level: 2,
    kind: 'core',
    title: '枚举',
    prerequisites: ['2.1-类与对象'],
    tags: ['OOP', '枚举'],
    estimatedMinutes: 30,
    summary: 'enum 定义、常用方法、switch 配合',
  }),
  makeNode({
    id: '2.10-异常处理',
    key: true,
    level: 2,
    kind: 'core',
    title: '异常处理',
    prerequisites: ['2.4-多态', '2.3-继承'],
    tags: ['异常', 'OOP'],
    estimatedMinutes: 70,
    summary: 'try/catch/finally、异常体系、自定义异常',
  }),
  makeNode({
    id: '2.11-控制台管理系统',
    level: 2,
    kind: 'milestone',
    title: '实战：控制台学生/图书管理系统',
    prerequisites: ['2.10-异常处理', '2.5-接口', '2.7-static与final'],
    tags: ['实战', 'OOP'],
    estimatedMinutes: 180,
    summary: '综合 OOP 设计（类设计到完整交互）',
  }),

  // L3 常用类与集合
  makeNode({
    id: '3.1-String与字符串处理',
    level: 3,
    kind: 'core',
    title: 'String 与字符串处理',
    prerequisites: ['2.1-类与对象'],
    tags: ['字符串', '常用类'],
    estimatedMinutes: 60,
    summary: '不可变性、常用 API、StringBuilder',
  }),
  makeNode({
    id: '3.2-包装类与自动装箱',
    level: 3,
    kind: 'core',
    title: '包装类与自动装箱',
    prerequisites: ['1.1-变量与基本数据类型', '2.1-类与对象'],
    tags: ['包装类', '常用类'],
    estimatedMinutes: 30,
    summary: 'Integer 等、装箱/拆箱、缓存',
  }),
  makeNode({
    id: '3.3-集合框架概览',
    key: true,
    level: 3,
    kind: 'core',
    title: '集合框架概览',
    prerequisites: ['2.1-类与对象'],
    tags: ['集合', '常用类'],
    estimatedMinutes: 40,
    summary: '集合体系、List/Set/Map 定位与选择',
  }),
  makeNode({
    id: '3.4-ArrayList与LinkedList',
    level: 3,
    kind: 'core',
    title: 'ArrayList 与 LinkedList',
    prerequisites: ['3.3-集合框架概览', '1.6-数组'],
    tags: ['集合', 'List'],
    estimatedMinutes: 60,
    summary: '底层结构、增删查改、二者差异',
  }),
  makeNode({
    id: '3.5-HashMap与Set',
    key: true,
    level: 3,
    kind: 'core',
    title: 'HashMap / HashSet / TreeMap',
    prerequisites: ['3.3-集合框架概览', '2.6-抽象类vs接口'],
    tags: ['集合', 'Map'],
    estimatedMinutes: 90,
    summary: '哈希原理、键值对、去重、排序',
    concepts: [
      'HashMap 基于哈希表存储键值对',
      'HashSet 通过 HashMap 的 key 实现去重',
      'TreeMap 会按 key 排序',
      '理解哈希冲突与扩容有助于选择集合',
    ],
    exampleCode: `
import java.util.HashMap;
import java.util.Map;

public class HashMapDemo {
    public static void main(String[] args) {
        Map<String, Integer> scores = new HashMap<>();
        scores.put("Java", 95);
        scores.put("Spring", 88);

        System.out.println(scores.get("Java"));
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'HashMap 的 key 具有什么特点？',
        options: ['必须保持插入顺序', '不能重复', '只能是 String', '不能为 null'],
        answer: 1,
        explain: 'HashMap 中同一个 key 只能对应一个值，后放入的同名 key 会覆盖旧值。',
      },
      {
        type: 'choice',
        question: '需要按 key 排序时，更合适的集合是？',
        options: ['HashMap', 'HashSet', 'TreeMap', 'ArrayList'],
        answer: 2,
        explain: 'TreeMap 会按照 key 的自然顺序或指定 Comparator 排序。',
      },
    ],
    tasks: [
      '使用 HashMap 保存 3 个学生成绩并遍历输出',
      '比较 HashSet 与 ArrayList 对重复元素的处理',
    ],
    resources: [
      {
        title: 'Java Collections Framework',
        url: 'https://dev.java/learn/collections/',
      },
      {
        title: 'HashMap API 文档',
        url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html',
      },
    ],
  }),
  makeNode({
    id: '3.6-泛型',
    level: 3,
    kind: 'core',
    title: '泛型',
    prerequisites: ['3.3-集合框架概览'],
    tags: ['泛型', '类型系统'],
    estimatedMinutes: 60,
    summary: '泛型类/方法、类型安全、通配符',
  }),
  makeNode({
    id: '3.7-迭代器与增强for',
    level: 3,
    kind: 'core',
    title: '迭代器与增强 for',
    prerequisites: ['3.4-ArrayList与LinkedList', '1.5-循环'],
    tags: ['集合', '迭代器'],
    estimatedMinutes: 35,
    summary: 'Iterator、for-each、快速失败',
  }),
  makeNode({
    id: '3.8-日期与时间',
    level: 3,
    kind: 'core',
    title: '日期与时间 java.time',
    prerequisites: ['2.1-类与对象'],
    tags: ['日期时间', '常用类'],
    estimatedMinutes: 40,
    summary: 'LocalDate/LocalDateTime/格式化',
  }),
  makeNode({
    id: '3.9-正则表达式',
    level: 3,
    kind: 'core',
    title: '正则表达式',
    prerequisites: ['3.1-String与字符串处理', '1.5-循环'],
    tags: ['正则', '文本处理'],
    estimatedMinutes: 50,
    summary: 'Pattern/Matcher、常用匹配规则',
  }),
  makeNode({
    id: '3.10-词频统计',
    level: 3,
    kind: 'milestone',
    title: '实战：词频统计小工具',
    prerequisites: ['3.5-HashMap与Set', '3.7-迭代器与增强for'],
    tags: ['实战', '集合'],
    estimatedMinutes: 90,
    summary: '结合集合与字符串处理（文本暂用硬编码，后续可接文件流）',
  }),

  // L4 IO 与文件
  makeNode({
    id: '4.1-File与路径',
    level: 4,
    kind: 'core',
    title: 'File 与路径',
    prerequisites: ['2.1-类与对象'],
    tags: ['IO', '文件'],
    estimatedMinutes: 40,
    summary: '文件/目录操作、路径拼接与判断',
  }),
  makeNode({
    id: '4.2-字节流与字符流',
    level: 4,
    kind: 'core',
    title: '字节流 / 字符流',
    prerequisites: ['4.1-File与路径'],
    tags: ['IO', '流'],
    estimatedMinutes: 70,
    summary: 'InputStream/Reader 读写',
  }),
  makeNode({
    id: '4.3-缓冲流',
    level: 4,
    kind: 'core',
    title: '缓冲流',
    prerequisites: ['4.2-字节流与字符流'],
    tags: ['IO', '缓冲流'],
    estimatedMinutes: 50,
    summary: 'BufferedReader/Writer 高效读写',
  }),
  makeNode({
    id: '4.4-对象序列化',
    level: 4,
    kind: 'core',
    title: '对象序列化',
    prerequisites: ['4.2-字节流与字符流', '2.1-类与对象'],
    tags: ['IO', '序列化'],
    estimatedMinutes: 45,
    summary: 'Serializable、ObjectStream',
  }),
  makeNode({
    id: '4.5-NIO基础',
    level: 4,
    kind: 'side',
    title: 'NIO 基础',
    prerequisites: ['4.2-字节流与字符流'],
    tags: ['IO', 'NIO'],
    estimatedMinutes: 60,
    summary: 'Buffer/Channel、Files 工具类（可选支线）',
  }),
  makeNode({
    id: '4.6-文件处理器',
    level: 4,
    kind: 'milestone',
    title: '实战：文件处理器',
    prerequisites: ['4.3-缓冲流', '4.4-对象序列化'],
    tags: ['实战', 'IO'],
    estimatedMinutes: 90,
    summary: '综合读写、批量统计、格式转换',
  }),

  // L5 并发与进阶
  makeNode({
    id: '5.1-多线程基础',
    key: true,
    level: 5,
    kind: 'core',
    title: '多线程基础 Thread/Runnable',
    prerequisites: ['2.10-异常处理', '2.5-接口'],
    tags: ['并发', '线程'],
    estimatedMinutes: 70,
    summary: '线程创建、生命周期、并发与并行',
  }),
  makeNode({
    id: '5.2-线程同步与锁',
    key: true,
    level: 5,
    kind: 'core',
    title: '线程同步与锁',
    prerequisites: ['5.1-多线程基础'],
    tags: ['并发', '锁'],
    estimatedMinutes: 90,
    summary: 'synchronized、锁、可见性/原子性',
  }),
  makeNode({
    id: '5.3-线程池与并发工具',
    level: 5,
    kind: 'core',
    title: '线程池与并发工具类',
    prerequisites: ['5.2-线程同步与锁'],
    tags: ['并发', '线程池'],
    estimatedMinutes: 60,
    summary: 'Executor、Callable/Future、并发集合',
  }),
  makeNode({
    id: '5.4-Lambda表达式',
    key: true,
    level: 5,
    kind: 'core',
    title: 'Lambda 表达式',
    prerequisites: ['2.5-接口', '2.4-多态'],
    tags: ['函数式', 'Lambda'],
    estimatedMinutes: 50,
    summary: '函数式接口、lambda 语法、方法引用',
  }),
  makeNode({
    id: '5.5-StreamAPI',
    key: true,
    level: 5,
    kind: 'core',
    title: 'Stream API',
    prerequisites: ['5.4-Lambda表达式', '3.6-泛型'],
    tags: ['函数式', 'Stream'],
    estimatedMinutes: 90,
    summary: '流式计算 map/filter/reduce、收集器',
  }),
  makeNode({
    id: '5.6-Optional',
    level: 5,
    kind: 'core',
    title: 'Optional',
    prerequisites: ['5.4-Lambda表达式', '2.1-类与对象'],
    tags: ['函数式', '空值安全'],
    estimatedMinutes: 35,
    summary: '空值安全处理、常用 API',
  }),
  makeNode({
    id: '5.7-反射',
    level: 5,
    kind: 'side',
    title: '反射',
    prerequisites: ['2.10-异常处理'],
    tags: ['进阶', '反射'],
    estimatedMinutes: 70,
    summary: 'Class、获取成员/方法、动态调用（可选支线）',
  }),
  makeNode({
    id: '5.8-注解',
    level: 5,
    kind: 'side',
    title: '注解',
    prerequisites: ['5.7-反射'],
    tags: ['进阶', '注解'],
    estimatedMinutes: 50,
    summary: '元注解、自定义注解、反射读取（可选支线）',
  }),
  makeNode({
    id: '5.9-JVM内存与GC',
    level: 5,
    kind: 'core',
    title: 'JVM 内存结构与 GC 概览',
    prerequisites: ['2.1-类与对象'],
    tags: ['JVM', 'GC'],
    estimatedMinutes: 45,
    summary: '堆/栈/方法区、对象生命周期、GC 认知',
  }),
  makeNode({
    id: '5.10-生产者消费者模型',
    level: 5,
    kind: 'milestone',
    title: '实战：生产者-消费者模型',
    prerequisites: ['5.2-线程同步与锁', '5.3-线程池与并发工具'],
    tags: ['实战', '并发'],
    estimatedMinutes: 120,
    summary: '并发容器 + 同步机制综合',
  }),

  // L6 工程实践
  makeNode({
    id: '6.1-Maven与Gradle',
    key: true,
    level: 6,
    kind: 'core',
    title: 'Maven / Gradle 构建',
    prerequisites: ['2.1-类与对象'],
    tags: ['工程化', '构建'],
    estimatedMinutes: 60,
    summary: '依赖管理、生命周期、打包',
  }),
  makeNode({
    id: '6.2-单元测试JUnit',
    level: 6,
    kind: 'core',
    title: '单元测试 JUnit',
    prerequisites: ['2.1-类与对象'],
    tags: ['工程化', '测试'],
    estimatedMinutes: 45,
    summary: '断言、常用注解、测试驱动',
  }),
  makeNode({
    id: '6.3-日志SLF4J',
    level: 6,
    kind: 'core',
    title: '日志 SLF4J/Logback',
    prerequisites: ['2.1-类与对象'],
    tags: ['工程化', '日志'],
    estimatedMinutes: 40,
    summary: '日志门面、级别、简单配置',
  }),
  makeNode({
    id: '6.4-调试技巧',
    level: 6,
    kind: 'core',
    title: '调试技巧',
    prerequisites: ['0.3-IDE使用'],
    tags: ['工具', '调试'],
    estimatedMinutes: 40,
    summary: '断点/监视/步进、IDEA 调试',
  }),
  makeNode({
    id: '6.5-Git版本控制',
    level: 6,
    kind: 'core',
    title: 'Git 版本控制',
    prerequisites: [],
    tags: ['工程化', 'Git'],
    estimatedMinutes: 60,
    summary: 'init/add/commit/branch、常用流程',
  }),
  makeNode({
    id: '6.6-代码规范与重构',
    level: 6,
    kind: 'core',
    title: '代码规范与重构',
    prerequisites: ['2.4-多态'],
    tags: ['工程化', '重构'],
    estimatedMinutes: 50,
    summary: '命名/结构、SOLID 意识、重构手法',
  }),
  makeNode({
    id: '6.7-完整小项目雏形',
    key: true,
    level: 6,
    kind: 'milestone',
    title: '实战：完整小项目雏形',
    prerequisites: [
      '6.1-Maven与Gradle',
      '6.2-单元测试JUnit',
      '6.3-日志SLF4J',
      '6.5-Git版本控制',
      '5.5-StreamAPI',
    ],
    tags: ['实战', '综合项目'],
    estimatedMinutes: 240,
    summary: '综合工程能力，串联全主干',
  }),
]
