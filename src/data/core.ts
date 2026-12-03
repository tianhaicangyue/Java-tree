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
        // Java 源码先编译成字节码，再由 JVM 执行
        System.out.println("Hello, Java!");

        // JDK = JRE + 开发工具；JRE = JVM + 类库
        System.out.println("JDK 包含 JRE，JRE 包含 JVM");

        // 同一份字节码可以在不同平台的 JVM 上运行
        System.out.println("一次编写，到处运行");

        // 这就是 Java 跨平台的基本原理
        System.out.println("JVM 屏蔽了操作系统差异");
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
      {
        type: 'choice',
        question: 'Java 源码编译后生成什么？',
        options: ['机器码', '字节码', 'HTML 文件', '数据库表'],
        answer: 1,
        explain: 'javac 把 .java 源码编译成 .class 字节码，再由 JVM 执行。',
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
    concepts: [
      '选择 JDK 17 LTS：长期支持版更稳定，入门阶段不要追最新预览版',
      'JAVA_HOME 指向 JDK 的安装根目录，很多工具靠它找到 JDK',
      'PATH 让终端能直接找到 java 和 javac 命令，改完要重新打开终端',
      '验证环境：java -version 看运行环境，javac -version 看编译器',
    ],
    exampleCode: `
public class EnvironmentCheck {
    public static void main(String[] args) {
        // 安装并配置完成后，先在终端确认两个命令都有版本输出：
        //   java -version
        //   javac -version
        //
        // 再在文件所在目录编译并运行本类：
        //   javac EnvironmentCheck.java
        //   java EnvironmentCheck
        //
        // 两个版本号都能看到，且本类能运行，就说明环境配置成功。
        System.out.println("JDK 环境验证通过！");
        System.out.println("接下来可以开始写 Java 程序了。");
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'JAVA_HOME 环境变量应该指向哪里？',
        options: ['任意一个文件夹', 'JDK 的安装根目录', '项目的 src 目录', '浏览器安装目录'],
        answer: 1,
        explain: 'JAVA_HOME 指向 JDK 根目录，工具会从这里寻找 java、javac 等程序。',
      },
      {
        type: 'choice',
        question: '终端提示“找不到 javac 命令”，最可能的原因是？',
        options: ['JDK 版本太高', 'PATH 没有包含 JDK 的 bin 目录', '代码缺少分号', '显示器分辨率太低'],
        answer: 1,
        explain: 'PATH 决定终端去哪些目录找命令，没配置 JDK 的 bin 目录就会找不到 javac。',
      },
      {
        type: 'choice',
        question: '学习阶段推荐安装哪个版本的 JDK？',
        options: ['JDK 8', 'JDK 17 LTS', '最新预览版', '任意版本都一样'],
        answer: 1,
        explain: 'JDK 17 是长期支持版，稳定且资料丰富，适合入门和本项目。',
      },
    ],
    tasks: [
      '从 Oracle 或 Adoptium 下载并安装 JDK 17，记录安装路径',
      '配置 JAVA_HOME，并把 %JAVA_HOME%\\bin 加入 PATH，重开终端',
      '依次运行 java -version 和 javac -version，记下两个版本号',
    ],
    resources: [
      { title: 'Oracle · JDK 17 下载', url: 'https://www.oracle.com/java/technologies/downloads/#java17' },
      { title: 'Dev.java · 安装 JDK', url: 'https://dev.java/learn/getting-started/' },
    ],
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
    concepts: [
      'New Project 时选择 JDK 17，IDEA 会自动创建 src 源码目录',
      'Java 源文件放在 src 下，按包名建子目录，包名要与目录对应',
      '输入 psvm 回车生成 main 方法，输入 sout 回车生成 println',
      '运行快捷键 Windows 是 Shift+F10、macOS 是 Control+R，调试快捷键是 Shift+F9',
    ],
    exampleCode: `
public class HelloIde {
    public static void main(String[] args) {
        // 1. File -> New -> Project，选择 JDK 17 并创建工程
        // 2. 在 src 下新建包 demo，再在包里新建类 HelloIde
        // 3. 输入 psvm 回车生成 main，输入 sout 回车生成打印语句
        System.out.println("Hello, IDEA!");

        // 4. 点击绿色三角或按 Shift+F10 运行
        // 5. 底部 Run 窗口出现 Hello, IDEA! 就说明跑通了
        // 6. 修改文字后再次运行，观察输出变化
        // 7. 保存文件用 Ctrl+S，IDEA 会自动编译检查
        // 8. 出问题时先看 Run 窗口的第一条红色报错
        System.out.println("工程创建成功，可以开始写代码了。");
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'IntelliJ IDEA 工程中，Java 源文件通常放在哪个目录？',
        options: ['src', 'bin', 'out', 'lib'],
        answer: 0,
        explain: 'src 是源码目录；out 是编译输出目录，lib 通常放第三方 jar 包。',
      },
      {
        type: 'choice',
        question: '在 IDEA 中输入哪个缩写回车可以生成 main 方法？',
        options: ['sout', 'psvm', 'mainm', 'sysout'],
        answer: 1,
        explain: 'psvm 是 public static void main 的缩写；sout 生成的是 System.out.println。',
      },
      {
        type: 'choice',
        question: 'Windows 下运行当前程序的常用快捷键是？',
        options: ['Shift+F10', 'Ctrl+S', 'Alt+F4', 'Ctrl+Z'],
        answer: 0,
        explain: 'Shift+F10 运行当前程序，Shift+F9 是调试运行。',
      },
    ],
    tasks: [
      '新建一个 JDK 17 工程，在 src 下创建包 demo 和类 HelloIde',
      '用 psvm / sout 快捷键写出并运行 HelloIde，确认 Run 窗口有输出',
      '修改输出文字后再次运行，并用 Ctrl+S 保存观察 IDEA 的提示',
    ],
    resources: [
      { title: 'IntelliJ IDEA · 官方入门', url: 'https://www.jetbrains.com/help/idea/getting-started.html' },
      { title: 'IntelliJ IDEA · 创建第一个 Java 应用', url: 'https://www.jetbrains.com/help/idea/creating-and-running-your-first-java-application.html' },
    ],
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
    concepts: [
      'main 方法是程序入口，固定写法是 public static void main(String[] args)',
      'System.out.println 输出一行文字并换行，print 输出后不换行',
      '每条语句以英文分号结尾，大括号必须成对出现',
      'Java 区分大小写，System 和 system 是两个不同的名字',
      'public class 的类名必须与文件名一致，例如 HelloWorld.java',
    ],
    exampleCode: `
public class HelloWorld {
    public static void main(String[] args) {
        // 程序从 main 方法开始执行
        System.out.println("Hello, World!");
        System.out.println("我开始学 Java 了！");

        // print 不换行，两次 print 会拼在同一行
        System.out.print("Java ");
        System.out.println("is fun!");

        // 下面几行都是注释，不会被输出
        // 试着把问候语改成自己的名字
        // 改完记得保存并重新运行
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '下面哪个 main 方法签名是正确的？',
        options: [
          'public void main(String[] args)',
          'public static void main(String[] args)',
          'public static main(String args)',
          'static public void main()',
        ],
        answer: 1,
        explain: 'main 必须是 public static void，参数是 String[] args。',
      },
      {
        type: 'choice',
        question: '文件里写的是 `public class Hello`，文件名应该是什么？',
        options: ['hello.java', 'Hello.java', 'Main.java', '任意名字都可以'],
        answer: 1,
        explain: 'public 类名必须与文件名完全一致，包括大小写，所以是 Hello.java。',
      },
      {
        type: 'choice',
        question: 'System.out.println("Hi") 与 System.out.print("Hi") 的区别是？',
        options: ['没有区别', 'println 输出后换行，print 不换行', 'print 不能输出字符串', 'println 只能输出数字'],
        answer: 1,
        explain: 'println 会在输出末尾换行，print 不会。',
      },
    ],
    tasks: [
      '把示例中的问候语改成自己的名字并运行，确认输出正确',
      '增加一行输出，打印你学习 Java 的目标',
      '故意删掉一个分号运行一次，读懂报错后再补回来',
    ],
    resources: [
      { title: 'Dev.java · Hello World', url: 'https://dev.java/learn/getting-started/' },
      { title: 'Oracle · Java 入门教程', url: 'https://docs.oracle.com/javase/tutorial/getStarted/' },
    ],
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
    concepts: [
      'Java 程序三层结构：类（外壳）→ 方法（行为）→ 语句（一条条指令）',
      '单行注释用 //，多行注释用 /* */，文档注释用 /** */',
      '注释不会被编译执行，用来解释代码或标记待办事项',
      '命名规范：类名用大驼峰（ProfileCard），变量和方法用小驼峰（userName）',
      '缩进统一用 4 个空格，大括号成对书写，代码才容易读',
    ],
    exampleCode: `
/**
 * 文档注释：说明这个类是做什么的。
 * ProfileCard 用来练习类、main 方法和三种注释。
 */
public class ProfileCard {
    public static void main(String[] args) {
        // 单行注释：输出名片标题
        System.out.println("===== 个人名片 =====");

        /*
         * 多行注释：下面连续输出两行信息。
         * 注释只是给人看的，不会影响运行结果。
         */
        System.out.println("姓名：小明");
        System.out.println("目标：学会 Java");

        // TODO：以后在这里补充更多个人信息
        System.out.println("状态：学习中");
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '哪种写法是文档注释？',
        options: ['// 说明', '/* 说明 */', '/** 说明 */', '# 说明'],
        answer: 2,
        explain: '文档注释以 /** 开头、*/ 结尾，可以被工具提取成 API 文档。',
      },
      {
        type: 'choice',
        question: '按照 Java 命名规范，类名 `studentScore` 应该改成？',
        options: ['StudentScore', 'student_score', 'STUDENTSCORE', 'student-score'],
        answer: 0,
        explain: '类名使用大驼峰命名法，每个单词首字母大写。',
      },
      {
        type: 'choice',
        question: '把一行代码注释掉后，会发生什么？',
        options: ['程序运行变快', '该行不再参与编译执行', '程序一定报错', '注释会被打印出来'],
        answer: 1,
        explain: '注释只供人阅读，编译器会忽略它，所以该行不会执行。',
      },
    ],
    tasks: [
      '新建 ProfileCard 类，用单行、多行、文档三种注释分别标注标题、说明和待办',
      '运行程序输出至少 3 行信息，检查类名与文件名一致、缩进为 4 个空格',
      '故意删掉一个右大括号运行一次，读懂报错位置后再补回来',
    ],
    resources: [
      { title: 'Oracle · 代码约定', url: 'https://www.oracle.com/java/technologies/javase/codeconventions-contents.html' },
      { title: 'Dev.java · Java 基础语法', url: 'https://dev.java/learn/language-basics/' },
    ],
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
        // 整数用 int，小数用 double，真假用 boolean
        int age = 18;
        double score = 95.5;
        boolean passed = true;

        // 变量先声明再使用，名字要有意义
        System.out.println("年龄：" + age);
        System.out.println("分数：" + score);
        System.out.println("是否通过：" + passed);

        // char 存单个字符，String 存一串字符
        char level = 'A';
        System.out.println("等级：" + level);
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
      {
        type: 'choice',
        question: '`char` 类型最适合存放什么？',
        options: ['一个字符', '一串文字', '一个小数', '真假值'],
        answer: 0,
        explain: 'char 表示单个字符，例如 \'A\'；一串文字用 String。',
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
    concepts: [
      '算术运算符 + - * / %：% 是取余，例如 7 % 2 的结果是 1',
      '比较运算符 == != > < >= <= 的结果一定是 boolean',
      '逻辑运算符 && || !：&& 两边都为真才为真，|| 只要一边为真就为真',
      '短路：&& 左边为 false 时右边不执行，|| 左边为 true 时右边不执行',
      '++ 在前先加再用，++ 在后先用再加；赋值可用 += -= *= /= 简写',
      '优先级：括号 > 单目 > 算术 > 比较 > 逻辑 > 赋值，拿不准就加括号',
    ],
    exampleCode: `
public class OperatorDemo {
    public static void main(String[] args) {
        // 1. 算术运算符：+ - * / %，% 是取余
        int a = 7;
        int b = 2;
        System.out.println("a + b = " + (a + b));
        System.out.println("a % b = " + (a % b));   // 余数是 1

        // 2. 比较运算符：结果是 boolean
        boolean bigger = a > b;
        System.out.println("a > b 吗？" + bigger);

        // 3. 逻辑运算符 + 短路：左边为 false，右边不会执行
        int count = 0;
        boolean result = (a > 10) && (++count > 0);
        System.out.println("result = " + result + "，count = " + count);

        // 4. 自增：x++ 先取值再加，++x 先加再取值
        int x = 1;
        System.out.println("x++ = " + (x++));   // 输出 1，之后 x 变 2
        System.out.println("++x = " + (++x));   // 先变 3，再输出 3
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '表达式 `10 % 3` 的结果是？',
        options: ['0', '1', '3', '3.33'],
        answer: 1,
        explain: '10 除以 3 商 3 余 1，% 取的是余数。',
      },
      {
        type: 'choice',
        question: '执行 `boolean r = false && (++x > 0);` 后，x 会怎样？',
        options: ['加 1', '不变', '变成 0', '编译报错'],
        answer: 1,
        explain: '&& 左边已经是 false，发生短路，右边表达式不会执行，所以 x 不变。',
      },
      {
        type: 'choice',
        question: '`int i = 5; int j = i++;` 执行后 j 的值是？',
        options: ['4', '5', '6', '编译报错'],
        answer: 1,
        explain: 'i++ 是后置自增，先把 5 赋给 j，再让 i 变成 6。',
      },
    ],
    tasks: [
      '写程序计算 `17 % 5`、`(3 + 4) * 2` 和 `3 + 4 * 2`，比较后两个结果',
      '写一个表达式判断“年龄大于 18 且分数大于等于 60”，打印 boolean 结果',
      '把 `a = a + 5` 改写成 `a += 5`，运行确认结果一致',
    ],
    resources: [
      { title: 'Dev.java · 运算符', url: 'https://dev.java/learn/language-basics/operators/' },
      { title: 'Baeldung · Java Operators', url: 'https://www.baeldung.com/java-operators' },
    ],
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
    concepts: [
      'if 的条件必须是 boolean；条件为 true 才执行大括号里的代码',
      'else if 从上往下判断，命中一个分支后后面的分支不再执行',
      'else 是可选的，表示以上条件都不满足时的兜底分支',
      '悬空 else 会与它上面最近的、还没有匹配的 if 配对，建议始终写大括号',
      'switch 适合判断有限的固定值，支持 int、char、String、枚举',
      '每个 case 后要写 break，否则会继续执行下一个 case（穿透）',
    ],
    exampleCode: `
public class ConditionDemo {
    public static void main(String[] args) {
        int score = 86;

        // 1. if / else if / else：从上往下判断，命中一个就结束
        if (score >= 90) {
            System.out.println("等级：优秀");
        } else if (score >= 60) {
            System.out.println("等级：及格");
        } else {
            System.out.println("等级：不及格");
        }

        // 2. switch 判断固定值，break 防止穿透
        int day = 3;
        switch (day) {
            case 1:
                System.out.println("星期一");
                break;
            case 3:
                System.out.println("星期三");
                break;
            default:
                System.out.println("其他日子");
        }

        // 3. switch 也可以判断字符串
        String level = "A";
        switch (level) {
            case "A":
                System.out.println("表现很棒");
                break;
            default:
                System.out.println("继续加油");
        }
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'score 为 75 时，下面代码输出什么？`if (score >= 90) { ... } else if (score >= 60) { System.out.println("及格"); } else { ... }`',
        options: ['优秀', '及格', '不及格', '什么都不输出'],
        answer: 1,
        explain: '75 不满足 >= 90，但满足 >= 60，所以命中第二个分支输出“及格”。',
      },
      {
        type: 'choice',
        question: 'switch 的某个 case 后忘记写 break，会发生什么？',
        options: ['编译报错', '自动跳出 switch', '继续执行后面的 case', '重新执行当前 case'],
        answer: 2,
        explain: '没有 break 会发生 case 穿透，继续执行下一个 case 的代码。',
      },
      {
        type: 'choice',
        question: '下面哪个场景更适合用 switch 而不是 if-else？',
        options: ['判断分数是否在 60 到 100 之间', '根据 1~7 的整数输出星期几', '判断年龄是否大于 18', '判断两个数谁更大'],
        answer: 1,
        explain: 'switch 适合有限的固定值匹配；范围判断更适合 if-else。',
      },
    ],
    tasks: [
      '输入一个分数变量，用 if/else if/else 输出优秀、及格或不及格',
      '用 switch 根据 1~7 的整数输出星期几，并测试 1、7 和 9',
      '写一个嵌套 if：先判断是否成年，再判断是否满 60 岁，输出对应称呼',
    ],
    resources: [
      { title: 'Dev.java · 控制流语句', url: 'https://dev.java/learn/language-basics/control-flow/' },
      { title: 'Oracle · if 与 switch 教程', url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/flow.html' },
    ],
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
    concepts: [
      'for (初始化; 条件; 更新) 适合已知循环次数的场景',
      'while 先判断条件再执行，条件一开始就是 false 时一次都不执行',
      'do-while 先执行一次再判断，所以循环体至少执行一次',
      'break 立刻结束整个循环，continue 只跳过本次、继续下一次',
      '循环变量要在循环里更新，条件最终要能变成 false，否则会死循环',
    ],
    exampleCode: `
public class LoopDemo {
    public static void main(String[] args) {
        // 1. for：适合已知次数
        for (int i = 1; i <= 5; i++) {
            System.out.print(i + " ");
        }
        System.out.println();

        // 2. while：先判断，再执行
        int n = 1;
        while (n <= 5) {
            System.out.print(n + " ");
            n++;
        }
        System.out.println();

        // 3. do-while：先执行一次，再判断条件
        int m = 10;
        do {
            System.out.println("do-while 至少执行一次，m = " + m);
            m++;
        } while (m <= 5);

        // 4. continue 跳过 3，break 在 5 处结束整个循环
        for (int i = 1; i <= 5; i++) {
            if (i == 3) {
                continue;
            }
            if (i == 5) {
                break;
            }
            System.out.print(i + " ");
        }
        System.out.println();
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '`int i = 10; do { System.out.println(i); } while (i < 5);` 会输出几次？',
        options: ['0 次', '1 次', '5 次', '死循环'],
        answer: 1,
        explain: 'do-while 先执行循环体再判断条件，所以即使条件不成立也会执行一次。',
      },
      {
        type: 'choice',
        question: '循环中执行到 continue 时，会发生什么？',
        options: ['结束整个循环', '跳过本次剩余代码，进入下一次循环', '重新从第一次开始', '程序退出'],
        answer: 1,
        explain: 'continue 只跳过当前这一轮，break 才会结束整个循环。',
      },
      {
        type: 'choice',
        question: '`for (int i = 0; i < 3; i++)` 的循环体会执行几次？',
        options: ['2 次', '3 次', '4 次', '无限次'],
        answer: 1,
        explain: 'i 依次取 0、1、2，共 3 次。',
      },
    ],
    tasks: [
      '用 for 循环计算 1 到 100 的和并打印结果',
      '用嵌套循环打印 9x9 乘法表，外层控制行、内层控制列',
      '用 while 配合 break 找出第一个能被 7 整除的三位数',
    ],
    resources: [
      { title: 'Dev.java · 控制流语句', url: 'https://dev.java/learn/language-basics/control-flow/' },
      { title: 'Baeldung · Java 循环', url: 'https://www.baeldung.com/java-loops' },
    ],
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
    concepts: [
      '数组存放同一类型的多个值，创建后长度固定，不能直接变长',
      '`new int[5]` 会创建 5 个元素并默认填 0；也可以用 `{1, 2, 3}` 字面量初始化',
      '`length` 是数组的属性，不是方法；最后一个下标是 length - 1',
      '下标从 0 开始，访问不存在的下标会抛出 ArrayIndexOutOfBoundsException',
      '用普通 for 配合 length 遍历数组，是求和、找最大值等操作的基础',
      '二维数组是“数组的数组”，用 `int[][]` 表示；数组变量为 null 时访问元素会空指针',
    ],
    exampleCode: `
public class ArrayDemo {
    public static void main(String[] args) {
        // 1. 创建长度为 5 的数组，再逐个赋值
        int[] scores = new int[5];
        scores[0] = 90;
        scores[1] = 85;
        scores[2] = 78;
        scores[3] = 92;
        scores[4] = 88;

        // 2. length 是属性，下标范围是 0 ~ length - 1
        System.out.println("数组长度：" + scores.length);

        // 3. 普通 for 遍历并求和
        int sum = 0;
        for (int i = 0; i < scores.length; i++) {
            sum += scores[i];
        }
        System.out.println("总分：" + sum);

        // 4. 字面量初始化，并找出最大值
        int[] nums = {3, 9, 2, 7, 5};
        int max = nums[0];
        for (int i = 1; i < nums.length; i++) {
            if (nums[i] > max) {
                max = nums[i];
            }
        }
        System.out.println("最大值：" + max);

        // 5. 访问 scores[5] 会越界，实际写代码时不要这样做
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '数组 `int[] a = new int[4];` 的最后一个合法下标是？',
        options: ['4', '3', '5', 'length'],
        answer: 1,
        explain: '下标从 0 开始，长度 4 的数组合法下标是 0、1、2、3。',
      },
      {
        type: 'choice',
        question: '`int[] a = new int[3];` 创建后，a[0] 的值是？',
        options: ['null', '0', '随机数', '编译报错'],
        answer: 1,
        explain: 'int 数组元素默认值是 0；引用类型数组的默认值才是 null。',
      },
      {
        type: 'choice',
        question: '获取数组长度应该怎么写？',
        options: ['a.length()', 'a.length', 'a.size', 'a.count()'],
        answer: 1,
        explain: '数组用 length 属性，没有括号；集合才常用 size()。',
      },
    ],
    tasks: [
      '创建一个存放 5 个整数的数组，用 for 循环求出最大值和最小值',
      '求数组所有元素的平均值，并用 println 输出',
      '把数组元素倒序输出，例如 {1,2,3} 输出 3 2 1',
    ],
    resources: [
      { title: 'Dev.java · 数组', url: 'https://dev.java/learn/language-basics/arrays/' },
      { title: 'Oracle · 数组教程', url: 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/arrays.html' },
    ],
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
    concepts: [
      '方法把一段可复用的逻辑包起来，定义格式是“返回类型 方法名(参数列表) { ... }”',
      'return 把结果交回调用处；返回类型写 void 表示不返回结果',
      '调用方法写“方法名(实参)”，有返回值时可以接收或直接打印',
      '基本类型参数是传值：方法拿到的是副本，方法内修改不影响外面的变量',
      '方法重载：方法名相同但参数列表不同，编译器按实参类型选择调用哪个',
      '把重复代码抽成方法，可以少写代码、方便修改和测试',
    ],
    exampleCode: `
public class MethodDemo {
    public static void main(String[] args) {
        // 1. 调用有返回值的方法
        int sum = add(3, 5);
        System.out.println("3 + 5 = " + sum);

        // 2. 调用 void 方法：只做事，不返回值
        printLine(10);

        // 3. 基本类型按值传递：方法内改的是副本
        int number = 100;
        change(number);
        System.out.println("main 中的 number：" + number); // 仍是 100

        // 4. 重载：同名方法，参数类型不同
        System.out.println("小数相加：" + add(1.5, 2.5));
    }

    public static int add(int a, int b) {
        return a + b;
    }

    public static void printLine(int length) {
        for (int i = 0; i < length; i++) {
            System.out.print("-");
        }
        System.out.println();
    }

    public static double add(double a, double b) {
        return a + b;
    }

    public static void change(int value) {
        value = 0; // 只改方法内的副本
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '一个声明为 `void` 的方法，下面哪种 return 写法是正确的？',
        options: ['return 0;', 'return value;', 'return;', '不能写 return'],
        answer: 2,
        explain: 'void 方法不返回结果，可以写 return; 提前结束，但不能 return 一个值。',
      },
      {
        type: 'choice',
        question: '`int x = 5; change(x);` 中 change 把参数改成 0，main 里的 x 会变成？',
        options: ['0', '5', '编译报错', '随机值'],
        answer: 1,
        explain: '基本类型参数按值传递，方法改的是副本，外面的 x 仍是 5。',
      },
      {
        type: 'choice',
        question: '下面哪一组方法可以构成重载？',
        options: [
          'int add(int a, int b) 与 double add(double a, double b)',
          'int add(int a, int b) 与 int add(int x, int y)',
          'void add(int a) 与 void add(int a)',
          'int add(int a) 与 double add(int a)',
        ],
        answer: 0,
        explain: '重载要求方法名相同、参数列表不同；只有返回值不同或参数名不同都不算。',
      },
    ],
    tasks: [
      '把一段重复的 println 输出抽成 void 方法，在 main 中调用两次',
      '写 `isEven(int n)` 方法，返回 n 是否为偶数，并测试 4 和 7',
      '写两个同名方法求最大值，分别接收两个 int 和三个 int',
    ],
    resources: [
      { title: 'Dev.java · 方法', url: 'https://dev.java/learn/language-basics/methods/' },
      { title: 'Baeldung · Java Methods', url: 'https://www.baeldung.com/java-methods' },
    ],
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
    concepts: [
      '本项目要做出一个能循环输入、选择四则运算并输出结果的命令行计算器',
      '用 Scanner 读取键盘输入：先 import java.util.Scanner，再 new Scanner(System.in)',
      '用 while 循环显示菜单，输入 0 时把 running 设为 false 退出',
      '用 switch 根据用户选择分发到加法、减法、乘法或除法',
      '把每种运算拆成独立方法，main 只负责读输入、选菜单和打印结果',
      '除法前必须判断除数是否为 0，避免出现无意义的结果',
    ],
    exampleCode: `
import java.util.Scanner;

public class Calculator {
    public static void main(String[] args) {
        // 里程碑允许引入 Scanner：从键盘读取用户输入
        Scanner scanner = new Scanner(System.in);
        boolean running = true;
        while (running) {
            System.out.println("1.加法 2.减法 3.乘法 4.除法 0.退出");
            System.out.print("请选择：");
            int choice = scanner.nextInt();
            if (choice == 0) {
                running = false;
                continue;
            }
            System.out.print("第一个数：");
            double a = scanner.nextDouble();
            System.out.print("第二个数：");
            double b = scanner.nextDouble();
            switch (choice) {
                case 1:
                    System.out.println("结果：" + add(a, b));
                    break;
                case 4:
                    if (b == 0) {
                        System.out.println("除数不能为 0");
                    } else {
                        System.out.println("结果：" + divide(a, b));
                    }
                    break;
                default:
                    System.out.println("该功能待你补全");
            }
        }
        scanner.close();
        System.out.println("计算器已退出");
    }
    public static double add(double a, double b) { return a + b; }
    public static double divide(double a, double b) { return a / b; }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '要从键盘读取输入，Scanner 应该怎样创建？',
        options: ['new Scanner()', 'new Scanner(System.in)', 'new Scanner(System.out)', 'Scanner.create()'],
        answer: 1,
        explain: 'System.in 代表标准输入，Scanner 需要用它来读取键盘内容。',
      },
      {
        type: 'choice',
        question: '计算 a / b 之前，最应该先检查什么？',
        options: ['a 是否为 0', 'b 是否为 0', 'a 是否大于 b', '结果是否为整数'],
        answer: 1,
        explain: '除数为 0 时除法没有意义，必须先判断 b 是否为 0。',
      },
      {
        type: 'choice',
        question: '把加法、减法分别写成方法，最主要的好处是？',
        options: ['程序一定更快', '避免代码重复，逻辑更清楚、更好改', '可以不用 main 方法', '不用写分号'],
        answer: 1,
        explain: '方法把每种运算独立出来，main 只做调度，结构更清晰也更好维护。',
      },
    ],
    tasks: [
      '运行示例骨架，测试加法和除法，并验证除数为 0 时的提示',
      '补全减法与乘法的 case 及对应方法，四种运算各测试一次',
      '增加无效选项提示，并让计算器支持连续计算多次后输入 0 退出',
    ],
    resources: [
      { title: 'Oracle · Scanner API', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Scanner.html' },
      { title: 'Dev.java · 控制流语句', url: 'https://dev.java/learn/language-basics/control-flow/' },
    ],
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
    concepts: [
      '类是模板（图纸），对象是用 new 创建出来的具体实例',
      '成员变量属于对象，每个对象各有一份；局部变量只在方法内有效',
      '构造器名字与类名相同、没有返回类型，new 时自动调用，用来初始化对象',
      'this 代表当前对象，常用在构造器或 setter 中区分成员变量和参数',
      '用“对象.成员”访问字段和调用方法；同一个类可以创建多个互不干扰的对象',
    ],
    exampleCode: `
public class PersonDemo {
    public static void main(String[] args) {
        Person p1 = new Person("小明", 18);
        Person p2 = new Person("小红", 20);
        p1.introduce();
        p2.introduce();

        // 修改 p1 的年龄，不会影响 p2
        p1.age = 19;
        System.out.println(p1.name + " 明年 " + p1.age + " 岁");
    }
}

class Person {
    String name;
    int age;

    Person(String name, int age) {
        this.name = name;
        this.age = age;
    }

    void introduce() {
        System.out.println("我叫" + name + "，今年" + age + "岁");
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '执行 `Person p = new Person("小明", 18);` 时，下面哪件事会发生？',
        options: ['只声明变量，不创建对象', '创建对象并调用对应构造器', '自动调用 main 方法', '把 Person 类变成对象'],
        answer: 1,
        explain: 'new 会创建对象，并调用参数匹配的构造器完成初始化。',
      },
      {
        type: 'choice',
        question: '下面哪个是合法的构造器写法？',
        options: ['public void Person() {}', 'public Person() {}', 'public static Person() {}', 'public int Person() {}'],
        answer: 1,
        explain: '构造器名必须与类名相同，且不能写返回类型。',
      },
      {
        type: 'choice',
        question: '成员变量与局部变量最主要的区别是？',
        options: ['成员变量属于对象，局部变量只在方法内有效', '成员变量不能赋值', '局部变量必须用 new 创建', '两者完全一样'],
        answer: 0,
        explain: '成员变量随对象存在，局部变量只在方法执行期间存在。',
      },
    ],
    tasks: [
      '定义 Book 类，包含 title、price 两个字段和构造器，创建两本书并打印信息',
      '给 Book 增加一个返回字符串的方法，例如 `String info()`，在 main 中调用',
      '用自己的话说明“类”和“对象”的区别，并举一个生活中的例子',
    ],
    resources: [
      { title: 'Dev.java · 类与对象', url: 'https://dev.java/learn/classes-objects/' },
      { title: 'Baeldung · Java Classes and Objects', url: 'https://www.baeldung.com/java-classes-objects' },
    ],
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
    concepts: [
      '封装：把字段藏起来，只通过方法读写，避免外部随意改坏数据',
      'private 只在当前类可见；默认（不写）在同包可见；protected 子类和同包可见；public 处处可见',
      'getter 负责读取字段，setter 负责写入字段，命名通常是 getXxx / setXxx',
      'setter 里可以校验数据，例如年龄不能为负数、余额不能透支',
      '字段私有 + 必要的方法公开，是最常见的封装写法',
    ],
    exampleCode: `
public class EncapsulationDemo {
    public static void main(String[] args) {
        BankAccount account = new BankAccount("小明", 100);
        account.deposit(50);
        account.withdraw(30);
        System.out.println(account.getOwner() + " 余额：" + account.getBalance());

        // 取款金额超过余额，会被方法拒绝
        account.withdraw(1000);
    }
}

class BankAccount {
    private String owner;
    private double balance;

    BankAccount(String owner, double balance) {
        this.owner = owner;
        this.balance = balance;
    }

    public String getOwner() { return owner; }
    public double getBalance() { return balance; }

    public void deposit(double amount) {
        if (amount > 0) {
            balance += amount;
        }
    }

    public void withdraw(double amount) {
        if (amount > 0 && amount <= balance) {
            balance -= amount;
        } else {
            System.out.println("余额不足或金额无效");
        }
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '字段声明为 `private` 后，哪个说法正确？',
        options: ['任何类都能直接访问', '只有当前类内部能直接访问', '子类一定能直接访问', '只能在 main 方法中访问'],
        answer: 1,
        explain: 'private 的可见范围只有当前类，外部要通过 public 方法访问。',
      },
      {
        type: 'choice',
        question: '下面哪个访问修饰符的可见范围最小？',
        options: ['public', 'protected', '默认（不写）', 'private'],
        answer: 3,
        explain: 'private 只对当前类可见，是范围最小的访问级别。',
      },
      {
        type: 'choice',
        question: '在 setAge 方法里判断 `age < 0` 就拒绝赋值，主要体现了封装的什么好处？',
        options: ['让代码更长', '保护数据不被设置成非法值', '让字段自动变成 public', '让程序不需要构造器'],
        answer: 1,
        explain: '封装把校验放进 setter，外部就无法绕过规则随意改数据。',
      },
    ],
    tasks: [
      '定义 User 类，把 age 设为 private，提供 getAge 和 setAge',
      '在 setAge 中限制年龄只能在 0~150，非法值不修改并打印提示',
      '在 main 中尝试直接写 `user.age = -1`，观察编译错误后再改用 setAge',
    ],
    resources: [
      { title: 'Oracle · 访问控制', url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html' },
      { title: 'Baeldung · Encapsulation in Java', url: 'https://www.baeldung.com/java-encapsulation' },
    ],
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
    concepts: [
      '继承用 extends 表示“是一个（is-a）”关系，子类自动拥有父类可访问的成员',
      'super 用来调用父类构造器或父类方法；子类构造器必须先完成父类初始化',
      '方法重写：子类写一个与父类同名、同参数的方法，并用 @Override 检查',
      'Java 类只能单继承，但可以多层继承；Object 是所有类的最终父类',
      '构造器不会被子类继承，private 成员子类也不能直接访问',
    ],
    exampleCode: `
public class InheritanceDemo {
    public static void main(String[] args) {
        Cat cat = new Cat("咪咪");
        cat.eat();
        cat.speak();
        System.out.println("名字：" + cat.getName());
    }
}

class Animal {
    private String name;

    Animal(String name) {
        this.name = name;
    }

    public String getName() { return name; }

    public void eat() {
        System.out.println(name + " 在吃东西");
    }

    public void speak() {
        System.out.println("动物叫声");
    }
}

class Cat extends Animal {
    Cat(String name) {
        super(name); // 调用父类构造器
    }

    @Override
    public void speak() {
        System.out.println(getName() + " 喵喵叫");
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'Java 中表示继承的关键字是？',
        options: ['implements', 'extends', 'inherits', 'super'],
        answer: 1,
        explain: '类继承类用 extends；implements 用于实现接口。',
      },
      {
        type: 'choice',
        question: '子类构造器里的 `super(name);` 作用是什么？',
        options: ['创建子类对象', '调用父类构造器', '调用子类自己的方法', '删除父类字段'],
        answer: 1,
        explain: 'super(...) 调用父类对应参数的构造器，完成父类部分的初始化。',
      },
      {
        type: 'choice',
        question: '关于 Java 类继承，下面哪个说法正确？',
        options: ['一个类可以继承多个父类', '一个类只能有一个直接父类', '子类不能重写父类方法', '所有类都不继承 Object'],
        answer: 1,
        explain: 'Java 类只支持单继承；不过一个类可以实现多个接口。',
      },
    ],
    tasks: [
      '定义 Vehicle 父类和 Car 子类，让 Car 继承 Vehicle 的 brand 字段和方法',
      '在 Car 中重写 run 方法，并用 @Override 标注',
      '在子类构造器中用 super(...) 调用父类构造器，运行并观察输出',
    ],
    resources: [
      { title: 'Dev.java · 继承', url: 'https://dev.java/learn/inheritance/' },
      { title: 'Oracle · 继承教程', url: 'https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html' },
    ],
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
    concepts: [
      '多态：同一个父类引用，运行时根据实际对象类型调用不同的重写方法',
      '向上转型：`Animal a = new Dog()` 是自动完成的，父类引用可以指向子类对象',
      '动态绑定：调用重写方法时，看的是实际对象类型，而不是变量声明类型',
      'instanceof 用来判断对象实际是什么类型，向下转型前应先检查',
      '向下转型要写 `(Dog) a`；类型不匹配会抛出 ClassCastException',
      '多态让代码面向父类编程，新增子类时不必大改原有调用代码',
    ],
    exampleCode: `
public class PolymorphismDemo {
    public static void main(String[] args) {
        // 父类数组存放不同子类对象（向上转型）
        Animal[] animals = { new Dog("旺财"), new Cat("咪咪") };

        for (int i = 0; i < animals.length; i++) {
            animals[i].speak(); // 动态绑定：看实际对象类型

            // 只有 Dog 才有 fetch 方法，先判断再向下转型
            if (animals[i] instanceof Dog) {
                Dog dog = (Dog) animals[i];
                dog.fetch();
            }
        }
    }
}

class Animal {
    private String name;
    Animal(String name) { this.name = name; }
    public String getName() { return name; }
    public void speak() { System.out.println("动物叫声"); }
}

class Dog extends Animal {
    Dog(String name) { super(name); }
    @Override public void speak() { System.out.println(getName() + " 汪汪叫"); }
    public void fetch() { System.out.println(getName() + " 去捡球"); }
}

class Cat extends Animal {
    Cat(String name) { super(name); }
    @Override public void speak() { System.out.println(getName() + " 喵喵叫"); }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '`Animal a = new Dog("旺财"); a.speak();` 执行的是哪个 speak？',
        options: ['Animal 的 speak', 'Dog 重写后的 speak', '两个都会执行', '编译报错'],
        answer: 1,
        explain: '动态绑定看实际对象类型，a 实际指向 Dog，所以调用 Dog 重写的 speak。',
      },
      {
        type: 'choice',
        question: '把子类对象赋给父类引用 `Animal a = new Dog();` 需要强制转换吗？',
        options: ['需要写 (Animal)', '不需要，向上转型自动完成', '需要写 (Dog)', '必须用 new Animal()'],
        answer: 1,
        explain: '子类转父类是向上转型，编译器会自动完成。',
      },
      {
        type: 'choice',
        question: '向下转型前先写 `if (a instanceof Dog)` 的主要目的是？',
        options: ['让程序变慢', '确认实际类型，避免 ClassCastException', '自动创建 Dog 对象', '把 Dog 变成 Animal'],
        answer: 1,
        explain: 'instanceof 先判断实际类型，确认后再 (Dog) 转型才安全。',
      },
    ],
    tasks: [
      '定义 Shape 父类和 Circle、Rectangle 子类，都重写 area 方法',
      '用 Shape[] 数组存放不同图形，循环调用 area 打印面积',
      '在循环中用 instanceof 判断 Circle，向下转型后调用 Circle 特有方法',
    ],
    resources: [
      { title: 'Dev.java · 多态', url: 'https://dev.java/learn/polymorphism/' },
      { title: 'Baeldung · Polymorphism in Java', url: 'https://www.baeldung.com/java-polymorphism' },
    ],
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
    concepts: [
      '接口用 interface 定义，描述“能做什么”，是一种能力契约',
      '类用 implements 实现接口，必须重写接口里的抽象方法',
      '一个类可以实现多个接口，弥补 Java 类只能单继承的限制',
      '接口方法默认是 public abstract；接口常量默认是 public static final',
      'default 方法可以带方法体，实现类不重写也能直接使用',
      '接口不能 new，也没有普通实例字段和构造器',
    ],
    exampleCode: `
public class InterfaceDemo {
    public static void main(String[] args) {
        Flyable[] flyers = { new Bird(), new Plane() };
        for (int i = 0; i < flyers.length; i++) {
            flyers[i].fly();
            flyers[i].land(); // 使用接口的默认方法
        }
    }
}

interface Flyable {
    void fly();

    default void land() {
        System.out.println("安全降落");
    }
}

class Bird implements Flyable {
    @Override
    public void fly() {
        System.out.println("小鸟扇动翅膀飞行");
    }
}

class Plane implements Flyable {
    @Override
    public void fly() {
        System.out.println("飞机靠发动机飞行");
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '接口中写成 `void fly();` 的方法，默认具有什么修饰？',
        options: ['private static', 'public abstract', 'protected final', '默认包访问'],
        answer: 1,
        explain: '接口抽象方法默认是 public abstract，可以省略不写。',
      },
      {
        type: 'choice',
        question: '一个 Java 类可以实现几个接口？',
        options: ['只能一个', '最多两个', '可以多个', '不能实现接口'],
        answer: 2,
        explain: '类只能继承一个父类，但可以实现多个接口。',
      },
      {
        type: 'choice',
        question: '下面哪个东西接口不能拥有？',
        options: ['抽象方法', '默认方法', 'public static final 常量', '普通实例字段和构造器'],
        answer: 3,
        explain: '接口没有普通实例字段和构造器，只能定义常量、方法和默认方法。',
      },
    ],
    tasks: [
      '定义 Swimmable 接口和 swim 方法，让 Duck、Fish 两个类分别实现',
      '给 Swimmable 加一个 default 方法，让实现类直接调用',
      '写一个类同时实现两个接口，在 main 中通过接口引用调用方法',
    ],
    resources: [
      { title: 'Dev.java · 接口', url: 'https://dev.java/learn/interfaces/' },
      { title: 'Oracle · 接口教程', url: 'https://docs.oracle.com/javase/tutorial/java/IandI/createinterface.html' },
    ],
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
    concepts: [
      '抽象类用 abstract 修饰，不能 new；可以同时有抽象方法和普通方法',
      '抽象方法只有声明没有方法体，子类必须重写（除非子类也是抽象类）',
      '抽象类可以有字段和构造器，适合存放子类共享的状态和代码',
      '抽象类只能单继承；接口可以多实现',
      '接口更适合描述“能做什么”的能力；抽象类更适合描述“是什么”的共享基础',
      '二者都能实现多态，选择时看是否需要共享字段/构造器/公共代码',
    ],
    exampleCode: `
public class AbstractVsInterfaceDemo {
    public static void main(String[] args) {
        Shape[] shapes = { new Circle(2), new Rectangle(3, 4) };
        for (int i = 0; i < shapes.length; i++) {
            System.out.println(shapes[i].describe() + "，面积：" + shapes[i].area());
        }
    }
}

interface Describable {
    String describe();
}

abstract class Shape implements Describable {
    private String name;

    Shape(String name) { this.name = name; }
    public String describe() { return name; }
    public abstract double area();
}

class Circle extends Shape {
    private double radius;

    Circle(double radius) { super("圆"); this.radius = radius; }
    @Override public double area() { return 3.14 * radius * radius; }
}

class Rectangle extends Shape {
    private double width;
    private double height;

    Rectangle(double width, double height) {
        super("长方形");
        this.width = width;
        this.height = height;
    }

    @Override public double area() { return width * height; }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '关于抽象类，下面哪个说法正确？',
        options: ['可以直接 new 抽象类', '抽象类不能有普通方法', '抽象类不能实例化，但可以有构造器', '抽象类只能有抽象方法'],
        answer: 2,
        explain: '抽象类不能直接创建对象，但可以有构造器供子类调用。',
      },
      {
        type: 'choice',
        question: '一个类可以怎样组合继承和接口？',
        options: ['继承多个类、实现一个接口', '继承一个类、实现多个接口', '继承多个类、实现多个接口', '只能继承类，不能实现接口'],
        answer: 1,
        explain: 'Java 类单继承、接口多实现，所以是“继承一个类、实现多个接口”。',
      },
      {
        type: 'choice',
        question: '两个完全无关的类都需要“可打印”能力，优先选哪种设计？',
        options: ['让它们继承同一个抽象类', '定义一个 Printable 接口让它们实现', '复制两份打印代码', '把所有字段改成 public'],
        answer: 1,
        explain: '能力契约适合用接口表达，不要求两个类有共同的父类。',
      },
    ],
    tasks: [
      '设计抽象类 Employee（含 name 字段和构造器）和抽象方法 salary',
      '定义 Payable 接口，让某个员工类同时继承 Employee 并实现 Payable',
      '列举两个场景，分别说明为什么选抽象类或接口',
    ],
    resources: [
      { title: 'Oracle · 抽象类与方法', url: 'https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html' },
      { title: 'Baeldung · Abstract Class vs Interface', url: 'https://www.baeldung.com/java-abstract-class-vs-interface' },
    ],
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
    concepts: [
      'static 成员属于类，不属于某个对象，所有对象共享同一份',
      '静态字段用“类名.字段”访问；静态方法用“类名.方法()”调用',
      '静态方法里没有 this，不能直接访问实例字段和实例方法',
      'final 变量赋值一次后不能再改；final 方法不能被子类重写；final 类不能被继承',
      '常量通常写成 public static final，命名用全大写加下划线，例如 MAX_SIZE',
      '实例字段每个对象各一份，静态字段全类只有一份',
    ],
    exampleCode: `
public class StaticFinalDemo {
    public static void main(String[] args) {
        Counter c1 = new Counter();
        Counter c2 = new Counter();
        c1.increment();
        c2.increment();
        c2.increment();

        // static 字段属于类，所有对象共享
        System.out.println("创建对象数：" + Counter.created);
        System.out.println("总计数：" + Counter.total);
        System.out.println("最大数量：" + Counter.MAX_COUNT);

        // 实例字段各对象独立
        System.out.println("c1.count = " + c1.getCount());
        System.out.println("c2.count = " + c2.getCount());
    }
}

class Counter {
    public static final int MAX_COUNT = 100;
    public static int created = 0;
    public static int total = 0;

    private int count = 0;

    Counter() {
        created++;
    }

    public void increment() {
        count++;
        total++;
    }

    public int getCount() { return count; }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '两个对象访问同一个 static 字段时，它们看到的是？',
        options: ['各自独立的一份', '同一份共享数据', '编译错误', '随机值'],
        answer: 1,
        explain: 'static 字段属于类，所有对象共享同一份数据。',
      },
      {
        type: 'choice',
        question: '静态方法中可以直接使用 `this` 吗？',
        options: ['可以', '不可以，静态方法没有当前对象', '只在 main 中可以', '只要加 final 就可以'],
        answer: 1,
        explain: '静态方法属于类，不依赖对象，因此没有 this，也不能直接访问实例字段。',
      },
      {
        type: 'choice',
        question: '`final int MAX = 10; MAX = 20;` 会怎样？',
        options: ['正常改成 20', '编译报错，final 变量不能再次赋值', '运行时警告', '自动变成 static'],
        answer: 1,
        explain: 'final 变量只能赋值一次，第二次赋值会在编译时报错。',
      },
    ],
    tasks: [
      '写一个类，用 static 字段统计一共创建了多少个对象',
      '定义 public static final 常量并计算它的使用次数',
      '写一个 static 工具方法，例如 `max(int a, int b)`，用类名直接调用',
    ],
    resources: [
      { title: 'Oracle · static 关键字', url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/classvars.html' },
      { title: 'Baeldung · Static and Final in Java', url: 'https://www.baeldung.com/java-static' },
    ],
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
    concepts: [
      '成员内部类定义在另一个类内部，可以直接访问外部类的成员',
      '创建成员内部类对象要先有外部类对象，语法是 `outer.new Inner()`',
      '局部内部类定义在方法内部，只在那个方法里可见',
      '匿名内部类没有名字，适合只使用一次的接口实现，例如 Comparator、Runnable',
      'Outer.this 用来在内部类中明确指向外部类对象',
      '内部类适合封装只服务于外部类的小逻辑；不要为了炫技滥用',
    ],
    exampleCode: `
public class InnerClassDemo {
    public static void main(String[] args) {
        Outer outer = new Outer(10);
        Outer.Inner inner = outer.new Inner();
        inner.show();

        Greeting greeting = new Greeting() {
            @Override
            public void sayHello() {
                System.out.println("匿名内部类打招呼");
            }
        };
        greeting.sayHello();
    }
}

class Outer {
    private int value;

    Outer(int value) {
        this.value = value;
    }

    class Inner {
        void show() {
            System.out.println("外部 value = " + value);
            System.out.println("Outer.this.value = " + Outer.this.value);
        }
    }
}

interface Greeting {
    void sayHello();
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '已有 `Outer outer = new Outer();`，创建成员内部类对象的写法是？',
        options: ['new Outer.Inner()', 'outer.new Inner()', 'new Inner(outer)', 'Outer.new Inner()'],
        answer: 1,
        explain: '成员内部类依赖外部类实例，语法是 外部对象.new 内部类()。',
      },
      {
        type: 'choice',
        question: '匿名内部类最适合什么场景？',
        options: ['需要多个构造器', '只使用一次的接口实现', '需要被大量复用', '需要定义静态常量'],
        answer: 1,
        explain: '匿名内部类没有名字，适合一次性实现接口或抽象类。',
      },
      {
        type: 'choice',
        question: '在内部类中明确引用外部类对象，应该写？',
        options: ['this', 'super', 'Outer.this', 'Outer.super'],
        answer: 2,
        explain: 'Outer.this 表示外部类当前实例，this 表示内部类自己。',
      },
    ],
    tasks: [
      '写一个成员内部类，访问外部类的私有字段并打印',
      '在方法中定义局部内部类，调用它的方法',
      '用匿名内部类实现 Runnable，启动一个线程',
    ],
    resources: [
      { title: 'Oracle · 内部类', url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/nested.html' },
      { title: 'Baeldung · Inner Classes', url: 'https://www.baeldung.com/java-nested-classes' },
    ],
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
    concepts: [
      'enum 用来表示一组固定的常量，例如订单状态、星期、方向',
      '枚举本质上是特殊的类，可以带字段、构造器和方法',
      '枚举构造器默认且必须私有，外部不能 new 枚举对象',
      'values() 返回所有常量数组，valueOf("名字") 按名字取常量',
      'switch 可以直接判断枚举，case 后只写常量名，不写枚举类名',
      '用枚举代替魔法数字或字符串，类型更安全、可读性更好',
    ],
    exampleCode: `
public class EnumDemo {
    public static void main(String[] args) {
        OrderStatus status = OrderStatus.PAID;

        switch (status) {
            case CREATED:
                System.out.println("订单已创建");
                break;
            case PAID:
                System.out.println("订单已支付，准备发货");
                break;
            case SHIPPED:
                System.out.println("订单已发货");
                break;
        }

        System.out.println("状态码：" + status.getCode());
        OrderStatus[] all = OrderStatus.values();
        for (int i = 0; i < all.length; i++) {
            System.out.println(all[i] + " - " + all[i].getLabel());
        }
    }
}

enum OrderStatus {
    CREATED(1, "已创建"),
    PAID(2, "已支付"),
    SHIPPED(3, "已发货");

    private final int code;
    private final String label;

    OrderStatus(int code, String label) {
        this.code = code;
        this.label = label;
    }

    public int getCode() { return code; }
    public String getLabel() { return label; }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '`OrderStatus.values().length` 的结果是？',
        options: ['0', '1', '3', '编译报错'],
        answer: 2,
        explain: 'OrderStatus 定义了 CREATED、PAID、SHIPPED 三个常量，所以长度是 3。',
      },
      {
        type: 'choice',
        question: '枚举的构造器可以写成 public 吗？',
        options: ['可以，方便外部 new', '不可以，枚举构造器只能是 private', '只能写成 protected', '只能写成 static'],
        answer: 1,
        explain: '枚举常量在枚举内部创建，构造器只能是 private（省略也默认 private）。',
      },
      {
        type: 'choice',
        question: 'switch 判断枚举时，case 的正确写法是？',
        options: ['case OrderStatus.PAID:', 'case PAID:', 'case "PAID":', 'case 2:'],
        answer: 1,
        explain: 'switch 的 case 直接写枚举常量名，不能带枚举类名前缀。',
      },
    ],
    tasks: [
      '定义 Season 枚举，包含 SPRING、SUMMER、AUTUMN、WINTER 和中文标签',
      '用 switch 根据 Season 输出对应的活动，例如春天踏青',
      '用 valueOf 把字符串 "SUMMER" 转成枚举，并打印它的标签',
    ],
    resources: [
      { title: 'Dev.java · 枚举', url: 'https://dev.java/learn/classes-objects/enums/' },
      { title: 'Oracle · 枚举类型', url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/enum.html' },
    ],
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
    concepts: [
      '异常体系：Throwable 下分 Exception 和 Error，日常处理的主要是 Exception',
      'RuntimeException 是运行时异常（非受检），如除零、空指针、数组越界',
      '受检异常必须处理：用 try-catch 捕获，或在方法上用 throws 声明',
      'try 包住可能出错的代码，catch 捕获并处理，finally 通常都会执行',
      'throw 抛出一个异常对象，throws 写在方法签名上声明可能抛出的异常',
      '自定义异常通常继承 Exception 或 RuntimeException，并调用父类构造器',
    ],
    exampleCode: `
public class ExceptionDemo {
    public static void main(String[] args) {
        try {
            int result = divide(10, 0);
            System.out.println(result);
        } catch (ArithmeticException e) {
            System.out.println("捕获算术异常：" + e.getMessage());
        } finally {
            System.out.println("finally 一定会执行");
        }

        try {
            checkAge(-1);
        } catch (InvalidAgeException e) {
            System.out.println("捕获自定义异常：" + e.getMessage());
        }
    }

    public static int divide(int a, int b) {
        return a / b;
    }

    public static void checkAge(int age) throws InvalidAgeException {
        if (age < 0) {
            throw new InvalidAgeException("年龄不能为负数");
        }
        System.out.println("年龄合法：" + age);
    }
}

class InvalidAgeException extends Exception {
    InvalidAgeException(String message) {
        super(message);
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'try 块正常执行完后，finally 块会怎样？',
        options: ['一定不执行', '通常会执行', '只有出错才执行', '由 catch 决定'],
        answer: 1,
        explain: 'finally 通常都会执行，常用于释放资源或收尾。',
      },
      {
        type: 'choice',
        question: '`10 / 0` 抛出的 ArithmeticException 属于哪类异常？',
        options: ['受检异常', '运行时异常（非受检）', 'Error', '自定义异常'],
        answer: 1,
        explain: 'ArithmeticException 继承 RuntimeException，属于非受检的运行时异常。',
      },
      {
        type: 'choice',
        question: '自定义异常类通常应该继承谁？',
        options: ['Object', 'Exception 或 RuntimeException', 'Thread', 'Scanner'],
        answer: 1,
        explain: '自定义异常继承 Exception（受检）或 RuntimeException（非受检）。',
      },
    ],
    tasks: [
      '写 try-catch 捕获数组越界，打印异常类型和提示信息',
      '定义 InvalidScoreException，分数小于 0 或大于 100 时抛出',
      '在方法上用 throws 声明受检异常，并在 main 中捕获处理',
    ],
    resources: [
      { title: 'Oracle · 异常教程', url: 'https://docs.oracle.com/javase/tutorial/essential/exceptions/' },
      { title: 'Baeldung · Java Exceptions', url: 'https://www.baeldung.com/java-exceptions' },
    ],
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
    concepts: [
      '项目目标：做一个菜单驱动的学生管理系统，支持新增、列表、查找、删除和退出',
      '先设计 Student 类：私有字段 + 构造器 + getter/setter，体现封装',
      '用 Student[] 数组保存数据，用 count 记录实际人数；数组容量和实际数量要分开',
      '用 Scanner 读取菜单和字段，用 while + if/switch 控制菜单循环',
      '删除元素时把后面的元素依次左移，再把 count 减 1',
      '处理人数已满、找不到、无效选项等边界情况，程序才完整',
    ],
    exampleCode: `
import java.util.Scanner;

class Student {
    private String name;
    private int age;

    Student(String name, int age) {
        this.name = name;
        this.age = age;
    }

    public String getName() { return name; }
    public int getAge() { return age; }
}

public class StudentManagerApp {
    private static final int MAX_SIZE = 10;
    private static Student[] students = new Student[MAX_SIZE];
    private static int count = 0;

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        while (true) {
            System.out.println("1.新增 2.列表 0.退出");
            System.out.print("请选择：");
            int choice = scanner.nextInt();
            if (choice == 0) {
                break;
            } else if (choice == 1) {
                addStudent(scanner);
            } else if (choice == 2) {
                listStudents();
            } else {
                System.out.println("无效选项");
            }
        }
        scanner.close();
    }

    private static void addStudent(Scanner scanner) {
        if (count >= MAX_SIZE) {
            System.out.println("人数已满");
            return;
        }
        System.out.print("姓名：");
        String name = scanner.next();
        System.out.print("年龄：");
        int age = scanner.nextInt();
        students[count] = new Student(name, age);
        count++;
    }

    private static void listStudents() {
        for (int i = 0; i < count; i++) {
            System.out.println((i + 1) + ". " + students[i].getName() + " " + students[i].getAge());
        }
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '数组长度是 10、实际只有 3 个学生时，遍历应该用哪个条件？',
        options: ['i < students.length', 'i < count', 'i <= count', 'i < MAX_SIZE + 1'],
        answer: 1,
        explain: '数组长度是容量，count 才是实际人数；遍历到 count 为止。',
      },
      {
        type: 'choice',
        question: '删除下标 1 的学生后，数组通常要怎么处理？',
        options: ['直接 count--，不用移动', '把后面的元素依次左移，再 count--', '把整个数组清空', '把数组长度改成 9'],
        answer: 1,
        explain: '数组长度固定，删除中间元素要把后面的元素左移，再减少实际数量。',
      },
      {
        type: 'choice',
        question: 'Student 的字段设为 private，主要目的是？',
        options: ['让字段不能被读取', '通过方法控制读写，保护数据', '让对象不能被创建', '让数组自动扩容'],
        answer: 1,
        explain: 'private + getter/setter 是封装，能在方法里做校验和保护数据。',
      },
    ],
    tasks: [
      '运行骨架，新增 2 个学生并查看列表，确认数组与 count 配合正确',
      '增加“按姓名查找”功能，找到后输出年龄，找不到给出提示',
      '增加“按姓名删除”功能：找到后左移元素并 count--，测试删除中间和最后一个',
    ],
    resources: [
      { title: 'Dev.java · 数组', url: 'https://dev.java/learn/language-basics/arrays/' },
      { title: 'Oracle · Scanner API', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Scanner.html' },
    ],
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
    concepts: [
      'String 是不可变对象：trim、substring 等操作都会返回新字符串，原字符串不变',
      '比较内容要用 equals，不要用 ==；== 比较的是两个引用是否指向同一个对象',
      '常用 API：length、charAt、substring、indexOf、trim、split',
      'substring(begin, end) 包含 begin，不包含 end，下标从 0 开始',
      'StringBuilder 是可变的，适合循环里频繁拼接字符串，最后 toString 转回 String',
      '字符串字面量会复用常量池对象，所以 `"Java" == "Java"` 可能为 true，但不要依赖它比内容',
    ],
    exampleCode: `
public class StringDemo {
    public static void main(String[] args) {
        String text = "  Hello, Java!  ";
        System.out.println("长度：" + text.length());
        System.out.println("去空格：" + text.trim());
        System.out.println("下标 2：" + text.charAt(2));
        System.out.println("子串：" + text.substring(2, 7));
        System.out.println("Java 位置：" + text.indexOf("Java"));

        String csv = "苹果,香蕉,橘子";
        String[] fruits = csv.split(",");
        for (int i = 0; i < fruits.length; i++) {
            System.out.println(fruits[i]);
        }

        StringBuilder sb = new StringBuilder();
        sb.append("Hello");
        sb.append(", ");
        sb.append("Java");
        System.out.println(sb.toString());

        String a = "Java";
        String b = new String("Java");
        System.out.println("a == b: " + (a == b));
        System.out.println("a.equals(b): " + a.equals(b));
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '判断两个字符串内容是否相同，应该用哪个方法？',
        options: ['==', 'equals', 'length', 'charAt'],
        answer: 1,
        explain: '== 比较引用地址，equals 才比较字符串内容。',
      },
      {
        type: 'choice',
        question: '`"Java".substring(1, 4)` 的结果是？',
        options: ['Jav', 'ava', 'Java', 'av'],
        answer: 1,
        explain: 'substring(1, 4) 取下标 1、2、3，不包含 4，所以是 ava。',
      },
      {
        type: 'choice',
        question: '`String s = "java"; s.toUpperCase();` 执行后 s 的值是？',
        options: ['JAVA', 'java', 'Java', '编译报错'],
        answer: 1,
        explain: 'String 不可变，toUpperCase 返回新字符串，原 s 仍是 java。',
      },
    ],
    tasks: [
      '统计一个字符串里某个字符出现的次数，例如 “banana” 里有几个 a',
      '用 split 把 “Java,SQL,Linux” 切成数组并逐行打印',
      '用 StringBuilder 拼接 1 到 5 的数字，输出 “12345”',
    ],
    resources: [
      { title: 'Dev.java · String', url: 'https://dev.java/learn/string/' },
      { title: 'Oracle · String API', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html' },
    ],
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
    concepts: [
      '8 种基本类型都有对应包装类：Byte、Short、Integer、Long、Float、Double、Character、Boolean',
      '自动装箱：基本类型自动变成包装类对象；自动拆箱：包装类自动变回基本类型',
      'Integer.parseInt("123") 可以把字符串转成 int，转换失败会抛 NumberFormatException',
      'Integer 对 -128~127 的对象有缓存，这个范围内 `==` 可能为 true，范围外通常为 false',
      '比较包装类的值要用 equals，不要用 ==',
      '包装类可以是 null，拆箱时如果是 null 会抛 NullPointerException',
    ],
    exampleCode: `
public class WrapperDemo {
    public static void main(String[] args) {
        Integer a = 100; // 自动装箱
        int b = a;       // 自动拆箱
        System.out.println("a + b = " + (a + b));

        int parsed = Integer.parseInt("123");
        System.out.println("parseInt: " + (parsed + 1));

        Integer x = 127;
        Integer y = 127;
        Integer m = 128;
        Integer n = 128;
        System.out.println("127 == 127: " + (x == y));
        System.out.println("128 == 128: " + (m == n));
        System.out.println("128 equals: " + m.equals(n));

        Integer empty = null;
        // int value = empty; // 这里会抛 NullPointerException
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '`Integer.parseInt("42")` 的返回值类型是？',
        options: ['Integer', 'int', 'String', 'double'],
        answer: 1,
        explain: 'parseInt 返回基本类型 int，不是包装类 Integer。',
      },
      {
        type: 'choice',
        question: '`Integer a = 127; Integer b = 127; a == b;` 的结果通常是？',
        options: ['false', 'true', '编译报错', '运行时异常'],
        answer: 1,
        explain: '127 在 Integer 缓存范围内，a 和 b 通常指向同一个缓存对象，所以 == 为 true。',
      },
      {
        type: 'choice',
        question: '比较两个 Integer 的值，推荐使用？',
        options: ['==', 'equals', '>', 'compareTo 字符串'],
        answer: 1,
        explain: '== 比较对象地址，equals 比较包装类里的值。',
      },
    ],
    tasks: [
      '把字符串 "2026" 用 Integer.parseInt 转成 int，再加 1 打印',
      '测试 100、127、128、200 的 Integer == 结果，记录哪些是 true',
      '声明一个 Integer 变量并赋值为 null，说明直接拆箱会发生什么',
    ],
    resources: [
      { title: 'Oracle · 自动装箱', url: 'https://docs.oracle.com/javase/tutorial/java/data/autoboxing.html' },
      { title: 'Baeldung · Java Wrapper Classes', url: 'https://www.baeldung.com/java-wrapper-classes' },
    ],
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
    concepts: [
      '集合用来存放一组对象，长度可以动态变化，比数组更灵活',
      'Collection 是单列集合根接口，下面主要有 List、Set、Queue',
      'List：有序、可重复，按索引访问；Set：不重复，通常不保证顺序',
      'Map 是独立的键值对集合，用 key 查找 value，key 不能重复',
      '常见实现：ArrayList、LinkedList、HashSet、HashMap、TreeMap',
      '尖括号里的类型表示集合元素类型，例如 `List<String>` 只能放字符串，3.6 会详细讲泛型',
    ],
    exampleCode: `
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class CollectionOverviewDemo {
    public static void main(String[] args) {
        List<String> list = new ArrayList<>();
        list.add("Java");
        list.add("Java");
        System.out.println("List（可重复、有序）：" + list);

        Set<String> set = new HashSet<>();
        set.add("Java");
        set.add("Java");
        System.out.println("Set（去重）：" + set);

        Map<String, Integer> map = new HashMap<>();
        map.put("Java", 95);
        map.put("SQL", 88);
        System.out.println("Map（键值对）：" + map);
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '需要保存一组不允许重复的元素，优先选哪个接口？',
        options: ['List', 'Set', 'Map', '数组'],
        answer: 1,
        explain: 'Set 的核心特点就是不重复。',
      },
      {
        type: 'choice',
        question: '需要按名字查找对应的分数，更适合用？',
        options: ['List', 'Set', 'Map', 'Queue'],
        answer: 2,
        explain: 'Map 用 key 查找 value，名字作为 key、分数作为 value 正好合适。',
      },
      {
        type: 'choice',
        question: 'List 与 Set 的主要区别是？',
        options: ['List 不能存对象', 'List 有序可重复，Set 不重复', 'Set 只能用数字', '两者完全一样'],
        answer: 1,
        explain: 'List 保持顺序且允许重复，Set 不允许重复。',
      },
    ],
    tasks: [
      '用 List 保存 3 个喜欢的科目，允许重复，打印结果',
      '用 Set 保存同样的科目，观察重复项是否被去掉',
      '用 Map 保存 3 个科目和分数，根据科目名取分数',
    ],
    resources: [
      { title: 'Dev.java · 集合', url: 'https://dev.java/learn/collections/' },
      { title: 'Oracle · Collections 教程', url: 'https://docs.oracle.com/javase/tutorial/collections/' },
    ],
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
    concepts: [
      'ArrayList 底层是动态数组，按下标 get 很快，中间插入/删除要移动元素',
      'LinkedList 底层是双向链表，头尾增删快，按下标访问要一个个走',
      'List 常用方法：add、get、set、remove、size、contains',
      'remove(int index) 按下标删除，remove(Object) 按内容删除，注意区分',
      'List 允许重复元素，并保持插入顺序',
      '多数场景优先 ArrayList；频繁在头部增删时再考虑 LinkedList',
    ],
    exampleCode: `
import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;

public class ListDemo {
    public static void main(String[] args) {
        List<String> array = new ArrayList<>();
        array.add("A");
        array.add("B");
        array.add("C");
        array.set(1, "B2");
        array.remove(0);
        System.out.println("ArrayList: " + array);
        System.out.println("size: " + array.size());
        System.out.println("get(0): " + array.get(0));

        LinkedList<String> linked = new LinkedList<>();
        linked.addFirst("头");
        linked.addLast("尾");
        System.out.println("LinkedList: " + linked);
        System.out.println("第一个: " + linked.getFirst());
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'ArrayList 按下标 get 的性能通常是？',
        options: ['O(1)，很快', 'O(n)，很慢', '必须排序后才能取', '不能按下标取'],
        answer: 0,
        explain: 'ArrayList 底层是数组，知道下标可以直接定位。',
      },
      {
        type: 'choice',
        question: '`list.remove(1);` 对 List 来说通常表示？',
        options: ['删除内容为 1 的元素', '删除下标为 1 的元素', '删除全部元素', '把下标 1 改成 null'],
        answer: 1,
        explain: '参数是 int 时按下标删除；按内容删除需要传对象。',
      },
      {
        type: 'choice',
        question: '需要频繁在列表头部插入元素，更适合？',
        options: ['ArrayList', 'LinkedList', 'HashSet', 'HashMap'],
        answer: 1,
        explain: 'LinkedList 头尾插入不需要移动大量元素，更适合这种场景。',
      },
    ],
    tasks: [
      '用 ArrayList 保存 3 个学生姓名，修改第二个并删除第一个',
      '用 LinkedList 在头部和尾部分别添加一个元素，打印结果',
      '说明 ArrayList 和 LinkedList 各自适合什么场景',
    ],
    resources: [
      { title: 'Dev.java · List', url: 'https://dev.java/learn/collections/' },
      { title: 'Baeldung · ArrayList vs LinkedList', url: 'https://www.baeldung.com/java-arraylist-vs-linkedlist' },
    ],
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
        scores.put("SQL", 90);

        // 同名 key 会覆盖旧值
        scores.put("Java", 100);

        System.out.println("Java 成绩：" + scores.get("Java"));
        System.out.println("是否包含 SQL：" + scores.containsKey("SQL"));
        System.out.println("所有 key：" + scores.keySet());
        System.out.println("键值对数量：" + scores.size());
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
    concepts: [
      '泛型让类型成为参数：`List<String>` 明确告诉编译器只能放字符串',
      '泛型最大的好处是编译期类型检查，取出元素时也不用强制转换',
      '泛型类：在类名后写 `<T>`，类里的字段和方法就可以使用 T',
      '泛型方法：在返回值前写 `<T>`，例如 `<T> T first(T[] items)`',
      '不要使用 raw type（不写尖括号的 List），它会丢失类型检查',
      '通配符 `?` 表示未知类型，`? extends Number` 表示 Number 或其子类，先了解即可',
    ],
    exampleCode: `
import java.util.ArrayList;
import java.util.List;

public class GenericDemo {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        names.add("小明");
        names.add("小红");
        // names.add(123); // 编译期就会报错

        Box<Integer> box = new Box<>();
        box.set(100);
        System.out.println("盒子里的值：" + box.get());

        System.out.println("较大值：" + max(3, 9));
    }

    public static <T extends Comparable<T>> T max(T a, T b) {
        return a.compareTo(b) >= 0 ? a : b;
    }
}

class Box<T> {
    private T value;

    public void set(T value) { this.value = value; }
    public T get() { return value; }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '`List<String> list = new ArrayList<>(); list.add(123);` 会怎样？',
        options: ['正常运行', '编译期报错，类型不匹配', '运行时才报错', '自动把 123 转成字符串'],
        answer: 1,
        explain: '泛型在编译期检查，List 声明为 String 后不能添加 Integer。',
      },
      {
        type: 'choice',
        question: '使用泛型最主要的收益是？',
        options: ['让程序一定更快', '编译期类型安全，减少强制转换', '让集合自动排序', '让变量不用声明'],
        answer: 1,
        explain: '泛型把类型错误提前到编译期，并省去取出元素时的强制转换。',
      },
      {
        type: 'choice',
        question: '下面哪种写法是 raw type（应避免）？',
        options: ['List<String> list', 'List<Integer> list', 'List list', 'List<Double> list'],
        answer: 2,
        explain: '不写尖括号的 List 就是 raw type，会失去泛型类型检查。',
      },
    ],
    tasks: [
      '写一个泛型类 Box<T>，支持 set 和 get，分别装 String 和 Integer',
      '写一个泛型方法 `first(T[] items)`，返回数组第一个元素',
      '把一个 raw type 的 List 改写成 `List<String>`，观察编译器提示',
    ],
    resources: [
      { title: 'Dev.java · 泛型', url: 'https://dev.java/learn/generics/' },
      { title: 'Oracle · 泛型教程', url: 'https://docs.oracle.com/javase/tutorial/java/generics/' },
    ],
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
    concepts: [
      '增强 for（for-each）语法：`for (类型 变量 : 集合)`，逐个取出元素',
      'Iterator 用 hasNext() 判断还有没有元素，用 next() 取出下一个',
      '遍历集合时不能直接用集合的 remove 删除元素，否则可能抛 ConcurrentModificationException',
      '需要在遍历中删除时，用 iterator.remove() 或 removeIf',
      '增强 for 适合只读遍历；需要下标时用普通 for',
      '快速失败：集合结构被意外修改时，迭代器会尽快报错，避免读到混乱数据',
    ],
    exampleCode: `
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

public class IteratorDemo {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        names.add("小明");
        names.add("小红");
        names.add("小刚");

        for (String name : names) {
            System.out.println(name);
        }

        Iterator<String> iterator = names.iterator();
        while (iterator.hasNext()) {
            String name = iterator.next();
            if (name.equals("小红")) {
                iterator.remove(); // 遍历中删除要用迭代器
            }
        }
        System.out.println("删除后：" + names);
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '增强 for 遍历集合时，直接调用 `list.remove(...)` 可能发生什么？',
        options: ['没有任何影响', '抛出 ConcurrentModificationException', '自动排序', '集合变成数组'],
        answer: 1,
        explain: '遍历中直接改集合结构会触发快速失败，应使用 iterator.remove。',
      },
      {
        type: 'choice',
        question: 'Iterator 中判断是否还有元素的方法是？',
        options: ['next()', 'hasNext()', 'remove()', 'size()'],
        answer: 1,
        explain: 'hasNext() 返回 boolean，next() 才取出元素。',
      },
      {
        type: 'choice',
        question: '遍历中安全删除当前元素的写法是？',
        options: ['list.remove(name)', 'iterator.remove()', 'list.clear()', 'break'],
        answer: 1,
        explain: 'iterator.remove() 会同步迭代器状态，是遍历中删除的正确方式。',
      },
    ],
    tasks: [
      '用增强 for 遍历一个 List，打印所有元素',
      '用 Iterator 删除集合中满足条件的元素，例如删除长度小于 2 的名字',
      '把同一个遍历分别用普通 for、增强 for、Iterator 写一遍，比较差异',
    ],
    resources: [
      { title: 'Dev.java · 集合遍历', url: 'https://dev.java/learn/collections/' },
      { title: 'Oracle · Iterator API', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Iterator.html' },
    ],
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
    concepts: [
      'java.time 提供 LocalDate（日期）、LocalTime（时间）、LocalDateTime（日期+时间）',
      'now() 取当前时间，of(...) 创建指定时间，parse(...) 解析字符串',
      'DateTimeFormatter 负责格式化和解析，例如 ofPattern("yyyy-MM-dd")',
      '这些时间对象是不可变的，plusDays、minusDays 会返回新对象',
      'ChronoUnit.DAYS.between(a, b) 可以计算两个日期相差多少天',
      'java.time 比旧的 Date/Calendar 更清晰，也更适合新项目',
    ],
    exampleCode: `
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

public class DateTimeDemo {
    public static void main(String[] args) {
        LocalDate today = LocalDate.now();
        LocalDate birthday = LocalDate.of(2000, 1, 1);

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy年MM月dd日");
        System.out.println("今天：" + today.format(formatter));
        System.out.println("生日：" + birthday.format(formatter));

        LocalDate nextWeek = today.plusDays(7);
        System.out.println("七天后：" + nextWeek);

        long days = ChronoUnit.DAYS.between(birthday, today);
        System.out.println("出生天数：" + days);

        LocalDate parsed = LocalDate.parse("2026-12-03");
        System.out.println("解析结果：" + parsed);
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '`LocalDate d = LocalDate.of(2026, 1, 1); d.plusDays(1);` 后 d 的值是？',
        options: ['2026-01-02', '仍是 2026-01-01', '编译报错', 'null'],
        answer: 1,
        explain: 'LocalDate 不可变，plusDays 返回新对象，原变量 d 不变。',
      },
      {
        type: 'choice',
        question: '把日期格式化成 “2026-12-03” 这种形式，主要用哪个类？',
        options: ['DateTimeFormatter', 'Scanner', 'StringBuilder', 'HashMap'],
        answer: 0,
        explain: 'DateTimeFormatter 负责日期时间的格式化和解析。',
      },
      {
        type: 'choice',
        question: '计算两个 LocalDate 相差多少天，适合用？',
        options: ['ChronoUnit.DAYS.between', 'String.length', 'Map.get', 'File.exists'],
        answer: 0,
        explain: 'ChronoUnit.DAYS.between 可以直接计算两个日期之间的天数。',
      },
    ],
    tasks: [
      '创建两个 LocalDate，计算它们相差多少天',
      '用 DateTimeFormatter 把当前日期格式化成 “yyyy年MM月dd日”',
      '把字符串 "2026-12-03" 解析成 LocalDate，再加 30 天输出',
    ],
    resources: [
      { title: 'Dev.java · 日期与时间', url: 'https://dev.java/learn/date-time/' },
      { title: 'Oracle · java.time 教程', url: 'https://docs.oracle.com/javase/tutorial/datetime/' },
    ],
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
    concepts: [
      '正则表达式用一串规则描述文本模式，常用于校验、查找、替换和切分',
      'String 自带 matches、replaceAll、split 可以直接使用正则',
      'Pattern 编译正则，Matcher 负责 find、group 等匹配操作，适合重复使用',
      '常用元字符：\\d 数字、\\w 字母数字下划线、. 任意字符、* 零次或多次、+ 一次或多次、? 零次或一次',
      '方括号 [] 表示可选字符，{n} 表示恰好 n 次，^ 和 $ 表示开头和结尾',
      'Java 字符串里反斜杠要写两个，例如数字写成 "\\\\d"',
    ],
    exampleCode: `
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class RegexDemo {
    public static void main(String[] args) {
        String phone = "13812345678";
        System.out.println("手机号合法：" + phone.matches("1[3-9]\\\\d{9}"));

        String email = "test@example.com";
        System.out.println("邮箱合法：" + email.matches("\\\\w+@\\\\w+\\\\.\\\\w+"));

        String text = "订单号 A123，订单号 B456";
        Pattern pattern = Pattern.compile("[A-Z]\\\\d{3}");
        Matcher matcher = pattern.matcher(text);
        while (matcher.find()) {
            System.out.println("找到：" + matcher.group());
        }

        System.out.println("替换后：" + text.replaceAll("[A-Z]\\\\d{3}", "***"));
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '正则 `\\d` 表示匹配什么？',
        options: ['一个字母', '一个数字', '一个空格', '任意多个字符'],
        answer: 1,
        explain: '\\d 表示一个数字字符 0~9。',
      },
      {
        type: 'choice',
        question: '`String.matches` 与 `Matcher.find` 的主要区别是？',
        options: ['没有区别', 'matches 要求整个字符串匹配，find 只要找到一段即可', 'find 只能匹配数字', 'matches 只能匹配一次'],
        answer: 1,
        explain: 'matches 检查整个字符串，find 在字符串中查找符合规则的子串。',
      },
      {
        type: 'choice',
        question: '量词 `+` 表示前面的内容出现几次？',
        options: ['零次', '一次或多次', '恰好两次', '任意负数次'],
        answer: 1,
        explain: '+ 表示一次或多次；* 才是零次或多次。',
      },
    ],
    tasks: [
      '写正则校验 11 位手机号，并用 matches 测试合法与非法号码',
      '用 Pattern/Matcher 从一段文字中提取所有数字',
      '用 replaceAll 把文本中的手机号替换成 ***',
    ],
    resources: [
      { title: 'Dev.java · 正则表达式', url: 'https://dev.java/learn/regex/' },
      { title: 'Oracle · Pattern API', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/regex/Pattern.html' },
    ],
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
    concepts: [
      '项目目标：统计一段文本里每个单词出现的次数',
      '第一步用 split 把文本切成单词数组',
      '用 HashMap 保存“单词 → 次数”，key 是单词，value 是计数',
      'getOrDefault(word, 0) + 1 可以简化“没有就从 0 开始”的计数逻辑',
      '用 entrySet 配合增强 for 遍历 Map，打印每个单词和次数',
      '可以先统一转小写、去掉标点，再统计，结果会更准确',
    ],
    exampleCode: `
import java.util.HashMap;
import java.util.Map;

public class WordCountDemo {
    public static void main(String[] args) {
        String text = "java is fun java is powerful";
        String[] words = text.split(" ");
        Map<String, Integer> counts = new HashMap<>();

        for (int i = 0; i < words.length; i++) {
            String word = words[i];
            counts.put(word, counts.getOrDefault(word, 0) + 1);
        }

        for (Map.Entry<String, Integer> entry : counts.entrySet()) {
            System.out.println(entry.getKey() + "：" + entry.getValue());
        }
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '`map.getOrDefault(word, 0)` 的作用是？',
        options: ['删除 word', 'word 不存在时返回 0', '把 word 变成 0', '返回所有 key'],
        answer: 1,
        explain: 'key 不存在时返回默认值 0，适合做计数。',
      },
      {
        type: 'choice',
        question: '统计词频时，Map 的 key 和 value 分别应该放什么？',
        options: ['key 放次数，value 放单词', 'key 放单词，value 放次数', '都放单词', '都放次数'],
        answer: 1,
        explain: '用单词作为 key 查次数，value 保存出现次数。',
      },
      {
        type: 'choice',
        question: '遍历 HashMap 的键值对，常用哪个方法？',
        options: ['keySet 只能拿 key', 'entrySet', 'length', 'indexOf'],
        answer: 1,
        explain: 'entrySet 返回键值对集合，可以同时拿到 key 和 value。',
      },
    ],
    tasks: [
      '用示例文本统计词频，确认 java 和 is 各出现几次',
      '把文本统一转成小写后再统计，观察结果变化',
      '找出出现次数最多的单词（不需要排序，遍历时记录最大值即可）',
    ],
    resources: [
      { title: 'Dev.java · Map', url: 'https://dev.java/learn/collections/' },
      { title: 'Oracle · HashMap API', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/HashMap.html' },
    ],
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
    concepts: [
      'File 表示一个文件或目录的路径，创建 File 对象本身不会创建真实文件',
      'exists() 判断是否存在，isFile() 判断是不是文件，isDirectory() 判断是不是目录',
      'listFiles() 返回目录下的 File 数组；不是目录或没有权限时可能返回 null',
      '绝对路径从盘符或根目录开始；相对路径从当前工作目录开始',
      'new File(dir, "name") 可以安全拼接路径，避免手写分隔符',
      'Paths.get 和 Files.exists 是更现代的工具，后续 NIO 会继续接触',
    ],
    exampleCode: `
import java.io.File;

public class FileDemo {
    public static void main(String[] args) {
        File dir = new File(".");
        System.out.println("绝对路径：" + dir.getAbsolutePath());
        System.out.println("是目录：" + dir.isDirectory());

        File[] files = dir.listFiles();
        if (files != null) {
            for (int i = 0; i < files.length; i++) {
                if (files[i].isDirectory()) {
                    System.out.println("目录：" + files[i].getName());
                } else {
                    System.out.println("文件：" + files[i].getName());
                }
            }
        }

        File target = new File(dir, "demo.txt");
        System.out.println("demo.txt 是否存在：" + target.exists());
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '`new File("demo.txt")` 执行后会立即发生什么？',
        options: ['在磁盘创建 demo.txt', '只创建路径对象，不创建文件', '删除 demo.txt', '读取 demo.txt 内容'],
        answer: 1,
        explain: 'File 只是路径抽象，创建对象不会自动创建真实文件。',
      },
      {
        type: 'choice',
        question: 'listFiles() 在什么情况下可能返回 null？',
        options: ['目录为空时', '路径不是目录或没有访问权限时', '文件存在时', '永远不返回 null'],
        answer: 1,
        explain: '不是目录或没有权限时可能返回 null，所以使用前要判断。',
      },
      {
        type: 'choice',
        question: '判断一个 File 对象是不是目录，用哪个方法？',
        options: ['isFile()', 'isDirectory()', 'exists()', 'getName()'],
        answer: 1,
        explain: 'isDirectory() 返回它是否为目录。',
      },
    ],
    tasks: [
      '用 File 打印当前目录的绝对路径，并列出其中的文件名',
      '判断某个路径是否存在、是文件还是目录',
      '用 new File(dir, "test.txt") 拼接路径，打印完整路径',
    ],
    resources: [
      { title: 'Oracle · File API', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/io/File.html' },
      { title: 'Baeldung · Java File', url: 'https://www.baeldung.com/java-io-file' },
    ],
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
    concepts: [
      '字节流以 byte 为单位，适合图片、音频等二进制文件',
      '字符流以字符为单位，适合文本文件，会自动处理字符编码',
      '字节流代表：FileInputStream / FileOutputStream；字符流代表：FileReader / FileWriter',
      'read() 读到文件末尾会返回 -1，循环要以此作为结束条件',
      'try-with-resources 会在代码块结束后自动关闭流，避免忘记 close',
      '文本读写优先用字符流；复制二进制文件要用字节流',
    ],
    exampleCode: `
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;

public class StreamDemo {
    public static void main(String[] args) {
        try (FileWriter writer = new FileWriter("note.txt")) {
            writer.write("Hello, IO!");
            writer.write(System.lineSeparator());
            writer.write("第二行");
        } catch (IOException e) {
            System.out.println("写入失败：" + e.getMessage());
        }

        try (FileReader reader = new FileReader("note.txt")) {
            int ch;
            while ((ch = reader.read()) != -1) {
                System.out.print((char) ch);
            }
        } catch (IOException e) {
            System.out.println("读取失败：" + e.getMessage());
        }
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '读取普通文本文件，优先使用哪类流？',
        options: ['字节流', '字符流', '对象流', '缓冲字节流'],
        answer: 1,
        explain: '字符流按字符处理文本，能更好地处理编码问题。',
      },
      {
        type: 'choice',
        question: 'try-with-resources 的主要作用是？',
        options: ['自动关闭资源', '自动创建文件', '自动捕获所有异常', '让文件变大'],
        answer: 0,
        explain: 'try-with-resources 会在结束时自动调用 close，避免资源泄漏。',
      },
      {
        type: 'choice',
        question: 'FileInputStream.read() 读到文件末尾时返回？',
        options: ['0', '-1', 'null', '抛出异常'],
        answer: 1,
        explain: 'read() 返回 -1 表示已经读到末尾。',
      },
    ],
    tasks: [
      '用 FileWriter 写两行文字，再用 FileReader 逐字符读出来',
      '用 FileInputStream/FileOutputStream 复制一张图片或任意二进制文件',
      '说明字节流和字符流分别适合什么场景',
    ],
    resources: [
      { title: 'Oracle · 字节流', url: 'https://docs.oracle.com/javase/tutorial/essential/io/bytestreams.html' },
      { title: 'Oracle · 字符流', url: 'https://docs.oracle.com/javase/tutorial/essential/io/charstreams.html' },
    ],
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
    concepts: [
      '缓冲流在内存里准备一块缓冲区，减少频繁访问磁盘的次数',
      'BufferedReader 的 readLine() 一次读一行，读到末尾返回 null',
      'BufferedWriter 的 newLine() 写入当前系统的换行符',
      '缓冲流要包装在 FileReader/FileWriter 外面使用',
      '写完数据要 close 或 flush，否则缓冲区里的内容可能还没落盘',
      '按行处理文本时，缓冲流比逐字符读取更方便、通常也更快',
    ],
    exampleCode: `
import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;

public class BufferedDemo {
    public static void main(String[] args) {
        try (BufferedWriter writer = new BufferedWriter(new FileWriter("lines.txt"))) {
            writer.write("第一行");
            writer.newLine();
            writer.write("第二行");
        } catch (IOException e) {
            System.out.println("写入失败：" + e.getMessage());
        }

        try (BufferedReader reader = new BufferedReader(new FileReader("lines.txt"))) {
            String line;
            int lineNumber = 1;
            while ((line = reader.readLine()) != null) {
                System.out.println(lineNumber + ": " + line);
                lineNumber++;
            }
        } catch (IOException e) {
            System.out.println("读取失败：" + e.getMessage());
        }
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'BufferedReader.readLine() 读到文件末尾时返回？',
        options: ['空字符串', 'null', '-1', '0'],
        answer: 1,
        explain: 'readLine 读到末尾返回 null，所以循环条件写 `!= null`。',
      },
      {
        type: 'choice',
        question: '使用缓冲流的主要目的是？',
        options: ['减少磁盘访问次数，提高读写效率', '自动加密文件', '自动排序内容', '把文件变成数据库'],
        answer: 0,
        explain: '缓冲区把多次小读写合并成较少的大读写，减少磁盘 IO。',
      },
      {
        type: 'choice',
        question: 'BufferedWriter 写入后，为什么通常要 close 或 flush？',
        options: ['否则文件会消失', '让缓冲区内容真正写出', '否则不能编译', '为了改变编码'],
        answer: 1,
        explain: 'close/flush 会把缓冲区里的数据刷到目标文件。',
      },
    ],
    tasks: [
      '用 BufferedWriter 写 3 行文字，再用 BufferedReader 逐行读出来',
      '读取一个文本文件并统计总行数',
      '逐行读取文件，把包含某个关键字的行写入新文件',
    ],
    resources: [
      { title: 'Oracle · 缓冲流', url: 'https://docs.oracle.com/javase/tutorial/essential/io/buffers.html' },
      { title: 'Baeldung · BufferedReader', url: 'https://www.baeldung.com/java-buffered-reader' },
    ],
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
    concepts: [
      '序列化：把对象转成字节保存到文件或网络；反序列化：把字节恢复成对象',
      '类必须实现 Serializable 接口，它只是一个标记接口，没有抽象方法',
      'ObjectOutputStream.writeObject 写对象，ObjectInputStream.readObject 读对象',
      'serialVersionUID 用来标识类的版本，类结构变化时避免反序列化失败',
      'transient 修饰的字段不会被序列化；static 字段属于类，也不会被序列化',
      '反序列化可能抛 IOException 或 ClassNotFoundException，必须处理',
    ],
    exampleCode: `
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.ObjectInputStream;
import java.io.ObjectOutputStream;
import java.io.Serializable;

public class SerializationDemo {
    public static void main(String[] args) {
        Student student = new Student("小明", 18, "123456");
        try (ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream("student.dat"))) {
            out.writeObject(student);
        } catch (IOException e) {
            System.out.println("保存失败：" + e.getMessage());
        }

        try (ObjectInputStream in = new ObjectInputStream(new FileInputStream("student.dat"))) {
            Student loaded = (Student) in.readObject();
            System.out.println(loaded.getName() + " " + loaded.getAge());
        } catch (IOException | ClassNotFoundException e) {
            System.out.println("读取失败：" + e.getMessage());
        }
    }
}

class Student implements Serializable {
    private static final long serialVersionUID = 1L;
    private String name;
    private int age;
    private transient String password;

    Student(String name, int age, String password) {
        this.name = name;
        this.age = age;
        this.password = password;
    }

    public String getName() { return name; }
    public int getAge() { return age; }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '一个类要被序列化，通常必须实现哪个接口？',
        options: ['Serializable', 'Comparable', 'Runnable', 'Iterator'],
        answer: 0,
        explain: 'Serializable 是标记接口，实现后对象才能被对象流序列化。',
      },
      {
        type: 'choice',
        question: '字段被 transient 修饰后，序列化时会怎样？',
        options: ['正常保存', '不会被保存', '自动变成 0', '编译报错'],
        answer: 1,
        explain: 'transient 字段不参与序列化，适合密码等敏感或临时数据。',
      },
      {
        type: 'choice',
        question: 'static 字段会被对象序列化保存吗？',
        options: ['会', '不会，它属于类', '只有 private 的会', '只有 final 的会'],
        answer: 1,
        explain: 'static 字段属于类而不是对象，不随对象一起序列化。',
      },
    ],
    tasks: [
      '定义一个实现 Serializable 的类，写入文件再读回来',
      '给密码字段加 transient，验证读回后该字段为 null',
      '给类加 serialVersionUID，并说明它的作用',
    ],
    resources: [
      { title: 'Oracle · 对象序列化', url: 'https://docs.oracle.com/javase/tutorial/essential/io/objectstreams.html' },
      { title: 'Baeldung · Java Serialization', url: 'https://www.baeldung.com/java-serialization' },
    ],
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
    concepts: [
      'NIO 是 New IO，核心概念是 Buffer（缓冲区）和 Channel（通道）',
      '传统 IO 面向流，NIO 面向缓冲区，可以更灵活地读写数据',
      'Files 工具类提供 readAllLines、write、copy、move 等便捷方法',
      'Path 表示路径，Paths.get 创建；比 File 更现代',
      '文本读写建议显式指定 StandardCharsets.UTF_8',
      'Files 方法通常会抛 IOException，需要用 try-catch 或 throws 处理',
    ],
    exampleCode: `
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;

public class NioDemo {
    public static void main(String[] args) {
        Path path = Paths.get("nio-note.txt");
        try {
            Files.write(path, List.of("第一行", "第二行"), StandardCharsets.UTF_8);
            List<String> lines = Files.readAllLines(path, StandardCharsets.UTF_8);
            for (String line : lines) {
                System.out.println(line);
            }
            Files.copy(path, Paths.get("nio-copy.txt"), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            System.out.println("NIO 操作失败：" + e.getMessage());
        }
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '`Files.readAllLines(path)` 返回什么？',
        options: ['String', 'List<String>', 'byte[]', 'File'],
        answer: 1,
        explain: 'readAllLines 按行读取文本，返回 List<String>。',
      },
      {
        type: 'choice',
        question: 'NIO 相比传统 IO 的一个特点是？',
        options: ['只能读不能写', '基于 Buffer 和 Channel，更灵活', '不需要关闭文件', '只能处理图片'],
        answer: 1,
        explain: 'NIO 以 Buffer/Channel 为核心，支持更灵活的 IO 操作。',
      },
      {
        type: 'choice',
        question: '复制文件的 Files 方法是？',
        options: ['Files.copy', 'Files.read', 'Files.delete', 'Files.list'],
        answer: 0,
        explain: 'Files.copy 可以复制文件，并可指定覆盖等选项。',
      },
    ],
    tasks: [
      '用 Files.write 写两行文本，再用 Files.readAllLines 读出来',
      '用 Files.copy 复制文件，再用 Files.move 改名',
      '比较 Files 工具类与 FileReader/FileWriter 的代码量',
    ],
    resources: [
      { title: 'Oracle · NIO.2 Files', url: 'https://docs.oracle.com/javase/tutorial/essential/io/file.html' },
      { title: 'Baeldung · Java NIO', url: 'https://www.baeldung.com/java-nio-2-file-api' },
    ],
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
    concepts: [
      '项目目标：读取一个文本文件，处理后把结果写到另一个文件',
      '用 BufferedReader 按行读取，readLine 返回 null 表示读完',
      '跳过空白行，统计非空行数和单词数',
      '用 BufferedWriter 把处理后的内容写入 output.txt',
      '把读写放在同一个 try-with-resources 中，异常统一用 catch 处理',
      '处理流程拆成“读取 → 处理 → 写出”，后续可以替换成统计、过滤或格式转换',
    ],
    exampleCode: `
import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;

public class FileProcessor {
    public static void main(String[] args) {
        String input = "input.txt";
        String output = "output.txt";
        int lineCount = 0;
        int wordCount = 0;

        try (BufferedReader reader = new BufferedReader(new FileReader(input));
             BufferedWriter writer = new BufferedWriter(new FileWriter(output))) {
            String line;
            while ((line = reader.readLine()) != null) {
                if (line.trim().isEmpty()) {
                    continue;
                }
                lineCount++;
                wordCount += line.trim().split("\\\\s+").length;
                writer.write(line.toUpperCase());
                writer.newLine();
            }
        } catch (IOException e) {
            System.out.println("处理失败：" + e.getMessage());
            return;
        }

        System.out.println("非空行数：" + lineCount);
        System.out.println("单词数：" + wordCount);
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'BufferedReader.readLine() 返回 null 表示？',
        options: ['读到空行', '文件已经读完', '文件不存在', '发生异常'],
        answer: 1,
        explain: 'null 表示没有下一行，空行会返回空字符串。',
      },
      {
        type: 'choice',
        question: 'try-with-resources 中同时打开 reader 和 writer，结束时？',
        options: ['只关闭 reader', '只关闭 writer', '两个都会自动关闭', '必须手动关闭'],
        answer: 2,
        explain: 'try-with-resources 会按相反顺序自动关闭声明的所有资源。',
      },
      {
        type: 'choice',
        question: '文件处理器的典型流程是？',
        options: ['写出 → 读取 → 删除', '读取 → 处理 → 写出', '排序 → 删除 → 读取', '打包 → 解压 → 读取'],
        answer: 1,
        explain: '先读入原始数据，处理后再写出结果。',
      },
    ],
    tasks: [
      '创建 input.txt，写几行中英文内容，运行骨架生成 output.txt',
      '修改处理逻辑：只保留包含关键字的行，再写出',
      '统计文件的行数、单词数和字符数，并打印汇总',
    ],
    resources: [
      { title: 'Oracle · 缓冲字符流', url: 'https://docs.oracle.com/javase/tutorial/essential/io/buffers.html' },
      { title: 'Baeldung · Java File I/O', url: 'https://www.baeldung.com/java-io' },
    ],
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
    concepts: [
      '进程是运行中的程序，线程是进程里的执行单元；同一进程的线程共享内存',
      '创建线程常用两种方式：继承 Thread，或实现 Runnable 后交给 Thread',
      'start() 才会开启新线程；直接调用 run() 只是普通方法调用，仍在当前线程执行',
      '线程生命周期：新建、可运行、阻塞/等待、终止，具体调度由 JVM 和操作系统决定',
      'join() 让当前线程等待目标线程结束，常用于汇总多个线程的结果',
      '多线程执行顺序不确定，不能假设线程 A 一定比线程 B 先完成',
    ],
    exampleCode: `
public class ThreadDemo {
    public static void main(String[] args) throws InterruptedException {
        Thread t1 = new Thread(new Printer("A"));
        Thread t2 = new Thread(new Printer("B"));

        t1.start(); // 开启新线程
        t2.start();
        t1.join();  // 等 t1 结束
        t2.join();  // 等 t2 结束

        System.out.println("主线程结束");
    }
}

class Printer implements Runnable {
    private String name;

    Printer(String name) {
        this.name = name;
    }

    @Override
    public void run() {
        for (int i = 1; i <= 3; i++) {
            System.out.println(name + " " + i);
            try {
                Thread.sleep(100);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
        }
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '调用 `thread.run()` 而不是 `thread.start()`，会怎样？',
        options: ['开启一个新线程', '在当前线程里当普通方法执行', '直接结束程序', '编译报错'],
        answer: 1,
        explain: '只有 start() 会创建新线程，run() 只是普通方法调用。',
      },
      {
        type: 'choice',
        question: '实现 Runnable 接口时，必须重写哪个方法？',
        options: ['start', 'run', 'join', 'main'],
        answer: 1,
        explain: 'Runnable 只有一个抽象方法 run，线程启动后会执行它。',
      },
      {
        type: 'choice',
        question: '`t.join()` 的作用是？',
        options: ['让 t 暂停', '让当前线程等待 t 结束', '删除线程 t', '把 t 变成主线程'],
        answer: 1,
        explain: 'join 让调用它的线程等待目标线程执行完毕。',
      },
    ],
    tasks: [
      '创建两个线程，分别打印 1~5，观察输出顺序是否固定',
      '把同一个任务先调用 run() 再调用 start()，比较执行结果',
      '用 join 等两个线程结束后，再打印“全部完成”',
    ],
    resources: [
      { title: 'Dev.java · 并发', url: 'https://dev.java/learn/concurrency/' },
      { title: 'Oracle · 线程教程', url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/' },
    ],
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
    concepts: [
      '竞态条件：多个线程同时读写共享数据，结果依赖执行顺序，可能出错',
      'synchronized 方法或代码块让同一时刻只有一个线程进入临界区',
      '实例 synchronized 方法默认用 this 当锁；static synchronized 方法用类对象当锁',
      'synchronized 块可以指定锁对象，锁对象必须是多个线程共享的同一个对象',
      'volatile 保证可见性，但不保证复合操作（如 count++）的原子性',
      '需要原子计数时可以用 AtomicInteger，或给整个自增操作加锁',
    ],
    exampleCode: `
public class SyncDemo {
    private static int count = 0;

    public static void main(String[] args) throws InterruptedException {
        Thread t1 = new Thread(new Worker());
        Thread t2 = new Thread(new Worker());

        t1.start();
        t2.start();
        t1.join();
        t2.join();

        System.out.println("count = " + count);
    }

    public static synchronized void increment() {
        count++;
    }
}

class Worker implements Runnable {
    @Override
    public void run() {
        for (int i = 0; i < 1000; i++) {
            SyncDemo.increment();
        }
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'synchronized 的主要作用是？',
        options: ['让线程跑得更快', '保证同一时刻只有一个线程进入临界区', '自动创建线程', '让变量变成常量'],
        answer: 1,
        explain: 'synchronized 通过锁实现互斥，避免多个线程同时修改共享数据。',
      },
      {
        type: 'choice',
        question: '`static synchronized` 方法使用的锁对象是？',
        options: ['this', '当前类的 Class 对象', '任意新对象', '调用者对象'],
        answer: 1,
        explain: 'static 方法属于类，所以锁是类对象，而不是某个实例。',
      },
      {
        type: 'choice',
        question: 'volatile 能保证 `count++` 的原子性吗？',
        options: ['能', '不能，只保证可见性', '只在单线程能', '只有 int 能'],
        answer: 1,
        explain: 'count++ 包含读、加、写三步，volatile 不能保证这三步整体原子。',
      },
    ],
    tasks: [
      '先写一个不加锁的计数器，两个线程各加 1000 次，观察结果是否小于 2000',
      '用 synchronized 方法修复计数器，重复测试',
      '用 synchronized 代码块指定一个共享锁对象，比较与同步方法的区别',
    ],
    resources: [
      { title: 'Oracle · 同步', url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/sync.html' },
      { title: 'Baeldung · Java Synchronization', url: 'https://www.baeldung.com/java-synchronized' },
    ],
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
    concepts: [
      '线程池预先维护一组线程，任务来了直接复用，减少频繁创建/销毁线程的开销',
      'Executors.newFixedThreadPool(n) 创建一个固定线程数的线程池',
      'submit 可以提交 Runnable 或 Callable；Callable 能返回结果，也能抛异常',
      'Future.get() 获取结果时会阻塞，直到任务完成',
      'shutdown() 不再接收新任务，但会等已提交任务执行完',
      '线程池用完必须关闭，否则程序可能一直不退出',
    ],
    exampleCode: `
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class ThreadPoolDemo {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(2);
        Future<Integer> future = pool.submit(new SumTask(3, 4));

        System.out.println("任务结果：" + future.get());
        pool.shutdown();

        System.out.println("线程池已关闭");
    }
}

class SumTask implements Callable<Integer> {
    private int a;
    private int b;

    SumTask(int a, int b) {
        this.a = a;
        this.b = b;
    }

    @Override
    public Integer call() {
        return a + b;
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '使用线程池最大的好处是？',
        options: ['线程永远不会结束', '复用线程，减少创建和销毁开销', '自动让代码变快 10 倍', '不需要处理异常'],
        answer: 1,
        explain: '线程池复用已有线程，降低线程创建/销毁的成本。',
      },
      {
        type: 'choice',
        question: '`Future.get()` 在任务还没完成时会怎样？',
        options: ['立即返回 null', '阻塞等待结果', '抛出编译错误', '取消线程池'],
        answer: 1,
        explain: 'get() 会阻塞，直到任务完成并拿到结果。',
      },
      {
        type: 'choice',
        question: '线程池使用完后应该调用哪个方法？',
        options: ['start()', 'shutdown()', 'join()', 'sleep()'],
        answer: 1,
        explain: 'shutdown() 停止接收新任务，并等待已提交任务完成。',
      },
    ],
    tasks: [
      '创建固定 2 个线程的线程池，提交 3 个打印任务',
      '用 Callable 计算两个数的和，通过 Future.get 获取结果',
      '在程序最后调用 shutdown，确认程序能正常退出',
    ],
    resources: [
      { title: 'Oracle · Executor 接口', url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/executors.html' },
      { title: 'Baeldung · Java Thread Pool', url: 'https://www.baeldung.com/thread-pool-java-and-guava' },
    ],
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
    concepts: [
      '函数式接口：只有一个抽象方法的接口，例如 Comparator、Runnable',
      'Lambda 语法：`(参数) -> 表达式` 或 `(参数) -> { 代码块 }`',
      'Lambda 的目标类型必须是函数式接口，编译器据此推断参数类型',
      '方法引用 `类名::方法名` 是 Lambda 的简写，例如 String::compareTo',
      '常见内置函数式接口：Function、Predicate、Consumer、Supplier（先了解）',
      'Lambda 让“把行为当参数传递”更简洁，减少匿名内部类的样板代码',
    ],
    exampleCode: `
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class LambdaDemo {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        names.add("Bob");
        names.add("Alice");
        names.add("Carol");

        names.sort(new Comparator<String>() {
            @Override
            public int compare(String a, String b) {
                return a.compareTo(b);
            }
        });
        System.out.println("匿名类排序：" + names);

        names.sort((a, b) -> a.compareTo(b));
        System.out.println("Lambda 排序：" + names);

        names.sort(String::compareTo);
        System.out.println("方法引用排序：" + names);
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'Lambda 表达式可以赋值给什么类型？',
        options: ['任意类', '函数式接口', '基本类型 int', '数组'],
        answer: 1,
        explain: 'Lambda 需要函数式接口作为目标类型，接口里只能有一个抽象方法。',
      },
      {
        type: 'choice',
        question: '下面哪个是合法的 Lambda 写法？',
        options: ['(a, b) -> a + b', 'a, b => a + b', 'lambda(a, b) { a + b }', 'function(a, b) -> a + b'],
        answer: 0,
        explain: 'Java Lambda 使用 -> 箭头，多个参数用括号包起来。',
      },
      {
        type: 'choice',
        question: '`String::compareTo` 属于哪种写法？',
        options: ['方法引用', '构造器', '泛型', '注解'],
        answer: 0,
        explain: '类名::方法名是方法引用，是 Lambda 的简写形式。',
      },
    ],
    tasks: [
      '把匿名 Comparator 改写成 Lambda，比较排序结果是否一致',
      '自定义一个函数式接口，用 Lambda 实现它并调用',
      '把 `(a, b) -> a.compareTo(b)` 改写成方法引用',
    ],
    resources: [
      { title: 'Dev.java · Lambda', url: 'https://dev.java/learn/lambda-expressions/' },
      { title: 'Oracle · Lambda 教程', url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html' },
    ],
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
    concepts: [
      'Stream 是“流水线”：数据源 → 中间操作 → 终结操作',
      '中间操作：filter、map、sorted、distinct，返回新的 Stream，可以链式调用',
      '终结操作：forEach、collect、count、reduce，触发真正执行并产生结果',
      'Stream 是惰性的：没有终结操作时，中间操作不会执行',
      'Stream 不会修改原集合，结果通常收集到新集合',
      '一个 Stream 只能消费一次，重复使用会抛 IllegalStateException',
    ],
    exampleCode: `
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public class StreamDemo {
    public static void main(String[] args) {
        List<Integer> numbers = new ArrayList<>();
        numbers.add(1);
        numbers.add(2);
        numbers.add(3);
        numbers.add(4);
        numbers.add(5);

        List<Integer> result = numbers.stream()
                .filter(n -> n % 2 == 0)
                .map(n -> n * 10)
                .sorted()
                .collect(Collectors.toList());

        System.out.println("结果：" + result);

        long count = numbers.stream()
                .filter(n -> n > 3)
                .count();
        System.out.println("大于 3 的个数：" + count);
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '下面哪个是终结操作？',
        options: ['filter', 'map', 'collect', 'sorted'],
        answer: 2,
        explain: 'collect 会产生结果，是终结操作；filter/map/sorted 都是中间操作。',
      },
      {
        type: 'choice',
        question: 'Stream 的惰性是指？',
        options: ['中间操作不会立即执行，遇到终结操作才执行', 'Stream 永远不执行', '只有 map 会执行', '数据会自动排序'],
        answer: 0,
        explain: '没有终结操作时，中间操作只是记录流水线，不会真正处理数据。',
      },
      {
        type: 'choice',
        question: '对一个 List 使用 stream 处理后，原 List 会怎样？',
        options: ['被清空', '被排序', '保持不变', '变成 Stream'],
        answer: 2,
        explain: 'Stream 不修改原集合，结果通常通过 collect 收集到新集合。',
      },
    ],
    tasks: [
      '用 stream 过滤出偶数并求和，比较 filter + mapToInt + sum',
      '把字符串列表全部转成大写并收集到新 List',
      '对数字列表去重、排序后打印前 3 个（可使用 limit）',
    ],
    resources: [
      { title: 'Dev.java · Stream', url: 'https://dev.java/learn/api/streams/' },
      { title: 'Oracle · Stream API', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/Stream.html' },
    ],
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
    concepts: [
      'Optional 用来表示“可能有值，也可能没有值”，减少到处写 null 判断',
      'Optional.of 要求值非 null；Optional.ofNullable 允许 null；Optional.empty 表示空',
      'isPresent 判断是否有值，ifPresent 有值时执行一段代码',
      'orElse 提供默认值（参数会立即计算），orElseGet 用 Supplier 延迟计算',
      'map 可以在有值时转换值，没有值时直接返回空 Optional',
      '不要直接 get 而不判断，优先用 orElse、orElseGet、ifPresent',
    ],
    exampleCode: `
import java.util.Optional;

public class OptionalDemo {
    public static void main(String[] args) {
        String name = null;
        Optional<String> optional = Optional.ofNullable(name);

        System.out.println("有值吗：" + optional.isPresent());
        System.out.println("默认值：" + optional.orElse("匿名用户"));
        optional.ifPresent(value -> System.out.println("值：" + value));

        Optional<String> hello = Optional.of("Hello");
        System.out.println("长度：" + hello.map(String::length).orElse(0));
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '`Optional.of(null)` 会怎样？',
        options: ['得到空 Optional', '抛出 NullPointerException', '编译报错', '自动变成 empty'],
        answer: 1,
        explain: 'of 要求值非 null；可能为 null 时用 ofNullable。',
      },
      {
        type: 'choice',
        question: 'orElse 与 orElseGet 的主要区别是？',
        options: ['没有区别', 'orElse 的参数立即计算，orElseGet 延迟计算', 'orElseGet 只能返回 null', 'orElse 只能用于数字'],
        answer: 1,
        explain: 'orElse 传的是现成值，orElseGet 传 Supplier，只有需要默认值时才调用。',
      },
      {
        type: 'choice',
        question: '`optional.ifPresent(v -> ...)` 的作用是？',
        options: ['有值时执行 Lambda', '没有值时抛异常', '删除值', '把 Optional 变成 List'],
        answer: 0,
        explain: 'ifPresent 只在 Optional 有值时执行传入的 Consumer。',
      },
    ],
    tasks: [
      '用 ofNullable 包装一个可能为 null 的字符串，并提供默认值',
      '用 ifPresent 打印有值时的内容，观察 null 时是否执行',
      '用 map 把字符串转成长度，再用 orElse 给默认长度 0',
    ],
    resources: [
      { title: 'Dev.java · Optional', url: 'https://dev.java/learn/api/optional/' },
      { title: 'Oracle · Optional API', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Optional.html' },
    ],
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
    concepts: [
      '反射让程序在运行时查看类的结构、创建对象、调用方法和访问字段',
      '获取 Class 对象：`类名.class`、`对象.getClass()`、`Class.forName("全限定类名")`',
      'getDeclaredFields/Methods/Constructors 能拿到当前类声明的成员',
      'getMethod 只能拿 public 方法；getDeclaredMethod 可以拿所有声明的方法',
      'invoke 动态调用方法；setAccessible(true) 可以访问 private 成员，但要谨慎',
      '反射灵活但更慢、编译期无法检查类型，框架底层常用',
    ],
    exampleCode: `
import java.lang.reflect.Constructor;
import java.lang.reflect.Method;

public class ReflectionDemo {
    public static void main(String[] args) throws Exception {
        Class<?> clazz = Class.forName("Person");
        Constructor<?> constructor = clazz.getConstructor(String.class, int.class);
        Object person = constructor.newInstance("小明", 18);

        Method getName = clazz.getMethod("getName");
        System.out.println("姓名：" + getName.invoke(person));

        Method[] methods = clazz.getDeclaredMethods();
        for (int i = 0; i < methods.length; i++) {
            System.out.println("方法：" + methods[i].getName());
        }
    }
}

class Person {
    private String name;
    private int age;

    public Person(String name, int age) {
        this.name = name;
        this.age = age;
    }

    public String getName() { return name; }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '下面哪个不是获取 Class 对象的常用方式？',
        options: ['String.class', 'obj.getClass()', 'Class.forName("java.lang.String")', 'new Class()'],
        answer: 3,
        explain: 'Class 对象由 JVM 维护，不能直接 new Class()。',
      },
      {
        type: 'choice',
        question: 'getDeclaredMethods 与 getMethods 的区别是？',
        options: ['完全一样', 'getDeclaredMethods 只拿本类声明的方法，getMethods 拿 public 方法（含继承）', 'getMethods 只能拿 private', 'getDeclaredMethods 返回字段'],
        answer: 1,
        explain: 'Declared 版本关注本类声明，getMethods 关注 public 可见方法。',
      },
      {
        type: 'choice',
        question: '`setAccessible(true)` 的作用是？',
        options: ['让 private 成员可以被反射访问', '让方法变快', '自动创建对象', '删除注解'],
        answer: 0,
        explain: '它可以临时绕过访问检查，访问 private 字段或方法。',
      },
    ],
    tasks: [
      '用三种方式获取 String 的 Class 对象并比较',
      '反射创建 Person 对象并调用 getName',
      '反射读取一个 private 字段，说明 setAccessible 的作用',
    ],
    resources: [
      { title: 'Oracle · 反射教程', url: 'https://docs.oracle.com/javase/tutorial/reflect/' },
      { title: 'Baeldung · Java Reflection', url: 'https://www.baeldung.com/java-reflection' },
    ],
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
    concepts: [
      '注解是给代码附加的元数据，本身不会自动执行逻辑，需要工具或框架读取',
      '内置注解：@Override 检查重写、@Deprecated 标记过时、@SuppressWarnings 抑制警告',
      '元注解用来描述注解：@Target 限制使用位置，@Retention 控制保留阶段',
      '自定义注解用 `@interface` 定义，可以带属性，例如 `String value();`',
      '反射读取注解通常要求 @Retention(RetentionPolicy.RUNTIME)',
      '框架如 Spring、JUnit 大量使用注解来声明配置和测试',
    ],
    exampleCode: `
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.Method;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@interface Info {
    String value();
}

public class AnnotationDemo {
    public static void main(String[] args) throws Exception {
        Method method = AnnotationDemo.class.getMethod("hello");
        Info info = method.getAnnotation(Info.class);
        System.out.println("注解值：" + info.value());
        hello();
    }

    @Info("这是一个示例方法")
    public static void hello() {
        System.out.println("Hello Annotation");
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '@Target 元注解的作用是？',
        options: ['限制注解可以用在哪些位置', '让注解运行更快', '自动生成代码', '删除注解'],
        answer: 0,
        explain: '@Target 指定注解可以标注类、方法、字段等位置。',
      },
      {
        type: 'choice',
        question: '想让反射在运行时读到注解，@Retention 应设为？',
        options: ['SOURCE', 'CLASS', 'RUNTIME', 'NONE'],
        answer: 2,
        explain: 'RetentionPolicy.RUNTIME 表示注解保留到运行期，可被反射读取。',
      },
      {
        type: 'choice',
        question: '@Override 的主要作用是？',
        options: ['让方法变快', '让编译器检查是否真的重写了父类方法', '自动调用父类方法', '创建新线程'],
        answer: 1,
        explain: '@Override 帮助编译器校验重写签名，写错时会报错。',
      },
    ],
    tasks: [
      '自定义一个 @Info 注解，带 String value 属性',
      '给方法加注解，用反射读取并打印注解值',
      '给一个旧方法加 @Deprecated，观察调用时的提示',
    ],
    resources: [
      { title: 'Oracle · 注解教程', url: 'https://docs.oracle.com/javase/tutorial/java/annotations/' },
      { title: 'Baeldung · Java Annotations', url: 'https://www.baeldung.com/java-annotations' },
    ],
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
    concepts: [
      '堆：存放 new 出来的对象，是 GC 主要管理的区域',
      '栈：每个线程一份，存放方法调用帧、局部变量和对象引用',
      '方法区（Java 8 后主要是元空间）：存放类结构、常量、静态变量等元数据',
      '对象在堆里，引用变量在栈里；引用断开后对象才可能被回收',
      'GC 从 GC Roots 出发判断对象是否可达，不可达对象会被回收',
      '堆内存耗尽会 OutOfMemoryError，栈太深会 StackOverflowError；GC 执行时机不确定',
    ],
    exampleCode: `
public class MemoryDemo {
    public static void main(String[] args) {
        /*
         * 栈（main 栈帧）             堆
         * person 引用  ───────────▶  Person 对象
         *                            name = "小明"
         *                            age = 18
         */
        Person person = new Person("小明", 18);
        System.out.println(person.getName());

        // 断开引用后，对象可能在下一次 GC 时被回收
        person = null;
        System.out.println("引用已断开");
    }
}

class Person {
    private String name;
    private int age;

    Person(String name, int age) {
        this.name = name;
        this.age = age;
    }

    public String getName() { return name; }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '`new Person()` 创建的对象主要分配在哪里？',
        options: ['栈', '堆', '寄存器', '硬盘'],
        answer: 1,
        explain: '对象实例分配在堆里，栈里保存的是指向对象的引用。',
      },
      {
        type: 'choice',
        question: '方法里的局部变量和对象引用通常存放在？',
        options: ['堆', '栈', '方法区', '文件'],
        answer: 1,
        explain: '每个线程的栈保存方法调用帧、局部变量和引用。',
      },
      {
        type: 'choice',
        question: '调用 System.gc() 后，垃圾回收一定马上发生吗？',
        options: ['一定', '不一定，只是建议 JVM 回收', '永远不会', '会清空堆'],
        answer: 1,
        explain: 'System.gc() 只是建议，具体执行由 JVM 决定。',
      },
    ],
    tasks: [
      '画一张图：栈里的引用指向堆里的对象',
      '写一个不断创建大对象的循环，了解 OOM 的触发条件（谨慎运行）',
      '用自己的话说明 GC Roots 和“可达性”是什么意思',
    ],
    resources: [
      { title: 'Oracle · JVM 内存管理', url: 'https://docs.oracle.com/javase/8/docs/technotes/guides/vm/gctuning/' },
      { title: 'Baeldung · JVM Memory Model', url: 'https://www.baeldung.com/java-memory-management' },
    ],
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
    concepts: [
      '项目目标：生产者不断放入数据，消费者不断取出数据，两者通过共享队列协作',
      'BlockingQueue 是线程安全的阻塞队列，put 在队列满时阻塞，take 在队列空时阻塞',
      'ArrayBlockingQueue 需要指定容量，容量为 1 时最容易观察生产/消费交替',
      '生产者循环生产固定数量，消费者循环消费同样数量，程序才能正常结束',
      '阻塞被 interrupt 时会抛 InterruptedException，应恢复中断标记并退出',
      '用 join 等两个线程结束后再打印汇总，避免主线程提前退出',
    ],
    exampleCode: `
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;

public class ProducerConsumerDemo {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<String> queue = new ArrayBlockingQueue<>(2);
        Thread producer = new Thread(new Producer(queue));
        Thread consumer = new Thread(new Consumer(queue));

        producer.start();
        consumer.start();
        producer.join();
        consumer.join();
        System.out.println("全部完成");
    }
}

class Producer implements Runnable {
    private final BlockingQueue<String> queue;

    Producer(BlockingQueue<String> queue) { this.queue = queue; }

    @Override
    public void run() {
        try {
            for (int i = 1; i <= 5; i++) {
                queue.put("商品" + i);
                System.out.println("生产：" + i);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

class Consumer implements Runnable {
    private final BlockingQueue<String> queue;

    Consumer(BlockingQueue<String> queue) { this.queue = queue; }

    @Override
    public void run() {
        try {
            for (int i = 1; i <= 5; i++) {
                System.out.println("消费：" + queue.take());
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '队列已满时，`BlockingQueue.put` 会怎样？',
        options: ['立即丢弃元素', '阻塞等待有空位', '抛编译错误', '自动扩容'],
        answer: 1,
        explain: 'put 在队列满时阻塞，直到消费者取走元素腾出空间。',
      },
      {
        type: 'choice',
        question: '队列为空时，`BlockingQueue.take` 会怎样？',
        options: ['返回 null', '阻塞等待有元素', '抛 NullPointerException', '返回空字符串'],
        answer: 1,
        explain: 'take 在队列空时阻塞，直到生产者放入元素。',
      },
      {
        type: 'choice',
        question: '使用 BlockingQueue 相比自己写 wait/notify 的主要好处是？',
        options: ['代码更长', '阻塞与唤醒已封装好，减少出错', '不需要线程', '自动排序'],
        answer: 1,
        explain: 'BlockingQueue 内部已处理等待/通知，使用更简单安全。',
      },
    ],
    tasks: [
      '运行骨架，观察生产与消费交替输出',
      '把队列容量改成 1，观察 put/take 的阻塞效果',
      '增加第二个消费者，思考如何保证每个商品只被消费一次',
    ],
    resources: [
      { title: 'Oracle · BlockingQueue API', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/BlockingQueue.html' },
      { title: 'Baeldung · Producer-Consumer', url: 'https://www.baeldung.com/java-producer-consumer-problem' },
    ],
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
    concepts: [
      '构建工具负责依赖下载、编译、测试、打包和发布，避免手工管理 jar 包',
      'Maven 用坐标定位依赖：groupId、artifactId、version',
      'Maven 生命周期常用阶段：clean、compile、test、package、install',
      'pom.xml 描述项目信息、编译版本和依赖；Gradle 用 build.gradle 描述',
      '依赖可以设置 scope，例如 test 表示只在测试阶段使用',
      '打包后用 java -jar 运行可执行 jar（需要配置主类）',
    ],
    exampleCode: `
<!-- 项目根目录的 pom.xml -->
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>com.example</groupId>
    <artifactId>demo</artifactId>
    <version>1.0.0</version>

    <properties>
        <maven.compiler.release>17</maven.compiler.release>
    </properties>

    <dependencies>
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <version>5.11.0</version>
            <scope>test</scope>
        </dependency>
    </dependencies>
</project>
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'Maven 坐标由哪三部分组成？',
        options: ['groupId / artifactId / version', 'name / path / size', 'src / test / target', 'class / method / field'],
        answer: 0,
        explain: 'Maven 用 groupId、artifactId、version 唯一定位一个依赖。',
      },
      {
        type: 'choice',
        question: '把项目打成 jar 包，通常执行哪个生命周期阶段？',
        options: ['clean', 'compile', 'package', 'test'],
        answer: 2,
        explain: 'package 会编译、测试并打包，产物通常在 target 目录。',
      },
      {
        type: 'choice',
        question: '依赖的 scope 写成 test，表示？',
        options: ['只在测试阶段使用', '只在运行时使用', '永远不使用', '所有阶段都使用'],
        answer: 0,
        explain: 'test scope 的依赖不会打进最终运行包，只在测试编译和运行时可用。',
      },
    ],
    tasks: [
      '用 IDEA 新建一个 Maven 工程，确认目录里有 pom.xml 和 src/main/java',
      '在 pom.xml 中加入 JUnit 5 依赖，执行 mvn test',
      '执行 mvn clean package，到 target 目录找到生成的 jar',
    ],
    resources: [
      { title: 'Maven · 官方入门', url: 'https://maven.apache.org/guides/getting-started/' },
      { title: 'Gradle · 官方文档', url: 'https://docs.gradle.org/current/userguide/userguide.html' },
    ],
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
    concepts: [
      '单元测试验证一个小方法的行为，防止修改代码时把旧功能改坏',
      'JUnit 5 用 @Test 标记测试方法，测试方法通常没有参数和返回值',
      'assertEquals(expected, actual) 判断相等，assertTrue 判断条件为真',
      '@BeforeEach 在每个测试方法前执行，适合准备测试对象',
      '测试方法名应说明“在什么情况下应该得到什么结果”',
      '测试要在 Maven/Gradle 工程中运行，依赖 junit-jupiter',
    ],
    exampleCode: `
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class CalculatorTest {
    private Calculator calculator;

    @BeforeEach
    void setUp() {
        calculator = new Calculator();
    }

    @Test
    void addShouldReturnSum() {
        assertEquals(5, calculator.add(2, 3));
    }

    @Test
    void isPositiveShouldReturnTrueForPositiveNumber() {
        assertTrue(calculator.isPositive(10));
    }
}

class Calculator {
    public int add(int a, int b) { return a + b; }
    public boolean isPositive(int n) { return n > 0; }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'JUnit 5 中标记测试方法用哪个注解？',
        options: ['@Test', '@Main', '@Run', '@BeforeEach'],
        answer: 0,
        explain: '@Test 标记一个方法为测试方法，JUnit 会自动执行它。',
      },
      {
        type: 'choice',
        question: '`assertEquals(5, result)` 中两个参数的顺序通常是？',
        options: ['实际值, 期望值', '期望值, 实际值', '随便放', '方法名, 类名'],
        answer: 1,
        explain: 'JUnit 约定第一个是期望值，第二个是实际值，失败信息更易读。',
      },
      {
        type: 'choice',
        question: '@BeforeEach 标注的方法什么时候执行？',
        options: ['只执行一次', '每个测试方法前都执行', '每个测试方法后执行', '程序退出时执行'],
        answer: 1,
        explain: '@BeforeEach 在每个 @Test 前执行，适合初始化测试对象。',
      },
    ],
    tasks: [
      '给 Calculator 的 add 方法写一个正常用例和一个负数用例',
      '给 isPositive 写正数、负数、0 三个测试',
      '故意把期望值写错，运行测试观察失败信息',
    ],
    resources: [
      { title: 'JUnit 5 · 用户指南', url: 'https://junit.org/junit5/docs/current/user-guide/' },
      { title: 'Baeldung · JUnit 5', url: 'https://www.baeldung.com/junit-5' },
    ],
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
    concepts: [
      'SLF4J 是日志门面（API），Logback 是常见实现，代码只依赖门面便于替换实现',
      '日志级别从低到高：TRACE、DEBUG、INFO、WARN、ERROR',
      '级别过滤：配置为 INFO 时，TRACE/DEBUG 不会输出',
      '占位符 `{}` 比字符串拼接更高效，也不会在级别未开启时浪费拼接',
      '每个类通常定义 `private static final Logger log = LoggerFactory.getLogger(当前类.class)`',
      '生产代码用日志替代 System.out.println，方便控制级别、格式和输出位置',
    ],
    exampleCode: `
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class LogDemo {
    private static final Logger log = LoggerFactory.getLogger(LogDemo.class);

    public static void main(String[] args) {
        String user = "小明";
        log.trace("trace 级别");
        log.debug("debug 级别");
        log.info("用户 {} 登录成功", user);
        log.warn("库存不足，剩余 {}", 3);
        log.error("支付失败，订单号：{}", "A1001");
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'SLF4J 与 Logback 的关系是？',
        options: ['SLF4J 是实现，Logback 是门面', 'SLF4J 是门面，Logback 是实现', '两者完全一样', 'Logback 只能用于测试'],
        answer: 1,
        explain: '代码面向 SLF4J 编程，运行时由 Logback 等实现输出日志。',
      },
      {
        type: 'choice',
        question: '日志占位符 `{}` 的好处是？',
        options: ['自动加密', '避免不必要的字符串拼接', '让日志变成文件', '自动抛异常'],
        answer: 1,
        explain: 'SLF4J 只在需要输出时才替换占位符，效率更高。',
      },
      {
        type: 'choice',
        question: '下面哪个日志级别最严重？',
        options: ['INFO', 'DEBUG', 'WARN', 'ERROR'],
        answer: 3,
        explain: 'ERROR 表示严重错误，级别高于 WARN、INFO、DEBUG、TRACE。',
      },
    ],
    tasks: [
      '在 Maven 工程中加入 SLF4J + Logback 依赖，运行示例',
      '把日志级别配置成 WARN，观察哪些日志不再输出',
      '把一段 System.out.println 改成带占位符的 log.info',
    ],
    resources: [
      { title: 'SLF4J · 官方文档', url: 'https://www.slf4j.org/manual.html' },
      { title: 'Logback · 官方文档', url: 'https://logback.qos.ch/documentation.html' },
    ],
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
    concepts: [
      '断点让程序停在指定行，方便查看当时的变量和调用栈',
      'Step Over 单步执行但不进入方法，Step Into 进入方法，Step Out 返回调用处',
      'Debug 窗口可以监视变量、查看调用栈、计算表达式',
      '条件断点只在条件成立时停下，适合循环中的特定一轮',
      '先复现 bug，再用断点缩小范围，最后修复并回归测试',
      '调试运行用 Shift+F9（Windows），普通运行是 Shift+F10',
    ],
    exampleCode: `
public class DebugDemo {
    public static void main(String[] args) {
        int[] numbers = {1, 2, 3, 4, 5};
        int sum = 0;
        System.out.println("开始调试");

        // 在这一行打断点，观察 i 和 sum 的变化
        for (int i = 0; i <= numbers.length; i++) {
            sum += numbers[i];
        }

        // 修复提示：循环条件应改为 i < numbers.length
        System.out.println("总和：" + sum);
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'Step Into 与 Step Over 的区别是？',
        options: ['没有区别', 'Step Into 会进入方法内部，Step Over 直接执行完当前行', 'Step Over 只能用于循环', 'Step Into 会结束程序'],
        answer: 1,
        explain: 'Step Into 进入被调用方法，Step Over 把方法调用当作一步执行完。',
      },
      {
        type: 'choice',
        question: '条件断点适合什么场景？',
        options: ['只在 i 等于 5 时停下', '每次循环都停下', '程序启动时停下', '只打印日志'],
        answer: 0,
        explain: '条件断点可以设置表达式，只有条件成立时才暂停。',
      },
      {
        type: 'choice',
        question: '调试时查看变量当前值，最直接的地方是？',
        options: ['Debug 窗口的 Variables', '浏览器历史', 'pom.xml', 'README'],
        answer: 0,
        explain: 'Debug 窗口可以查看当前作用域的变量和值。',
      },
    ],
    tasks: [
      '在示例循环处打断点，单步观察 i 和 sum',
      '找出数组越界发生在 i 等于几，并修复循环条件',
      '设置一个条件断点，只在 i 等于 3 时暂停',
    ],
    resources: [
      { title: 'IntelliJ IDEA · 调试', url: 'https://www.jetbrains.com/help/idea/debugging-code.html' },
      { title: 'Baeldung · Java Debugging', url: 'https://www.baeldung.com/java-debugging' },
    ],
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
    concepts: [
      'Git 记录代码的每一次变化，可以查看历史、回退和多人协作',
      '工作区 → 暂存区 → 本地仓库：add 放入暂存区，commit 提交到本地仓库',
      'status 看当前状态，diff 看具体改了什么，log 看提交历史',
      'branch 创建分支，switch 切换分支，merge 合并分支',
      '远程仓库用 remote add 关联，push 上传，pull 下载并合并',
      '.gitignore 用来排除 target、.idea、*.class 等不该提交的文件',
    ],
    exampleCode: `
# 1. 初始化本地仓库
git init

# 2. 把改动放入暂存区并提交
git add .
git commit -m "init project"

# 3. 查看状态和提交历史
git status
git log --oneline

# 4. 新建分支、提交、合并回 main
git switch -c feature/login
git add .
git commit -m "add login"
git switch main
git merge feature/login

# 5. 关联远程仓库并推送
git remote add origin <仓库地址>
git push -u origin main
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'git add 与 git commit 的区别是？',
        options: ['add 提交到本地仓库，commit 放入暂存区', 'add 放入暂存区，commit 提交到本地仓库', '两者完全一样', 'commit 只删除文件'],
        answer: 1,
        explain: 'add 把改动放进暂存区，commit 才生成一次提交记录。',
      },
      {
        type: 'choice',
        question: '创建并切换到新分支，常用哪条命令？',
        options: ['git switch -c 分支名', 'git add 分支名', 'git log 分支名', 'git push 分支名'],
        answer: 0,
        explain: 'git switch -c 会创建新分支并立即切换过去。',
      },
      {
        type: 'choice',
        question: '.gitignore 的作用是？',
        options: ['删除文件', '让 Git 忽略指定文件或目录', '自动提交代码', '创建远程仓库'],
        answer: 1,
        explain: '.gitignore 列出不需要纳入版本控制的文件模式。',
      },
    ],
    tasks: [
      '新建一个目录，执行 git init，提交第一个文件',
      '新建 feature 分支，修改文件并提交，再合并回 main',
      '添加 .gitignore，忽略 target 和 *.class，确认 git status 变干净',
    ],
    resources: [
      { title: 'Git · 官方文档', url: 'https://git-scm.com/doc' },
      { title: 'Pro Git · 中文版', url: 'https://git-scm.com/book/zh/v2' },
    ],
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
    concepts: [
      '命名要见名知意：类用大驼峰，方法和变量用小驼峰，常量全大写',
      '方法尽量短小，一个方法只做一件事，复杂逻辑拆成多个方法',
      'DRY：重复代码要提取；魔数要定义成有名字的常量',
      '常见坏味道：超长方法、重复代码、参数过多、类职责过多',
      '重构是在不改变外部行为的前提下改善内部结构，重构前后都要有测试',
      'SOLID 先建立意识：单一职责、开闭、里氏替换、接口隔离、依赖倒置',
    ],
    exampleCode: `
public class DiscountDemo {
    private static final double VIP_RATE = 0.8;
    private static final double NORMAL_RATE = 1.0;

    public static void main(String[] args) {
        System.out.println("VIP 应付：" + finalPrice(100, true));
        System.out.println("普通应付：" + finalPrice(100, false));
    }

    public static double finalPrice(double price, boolean vip) {
        return price * rateOf(vip);
    }

    private static double rateOf(boolean vip) {
        if (vip) {
            return VIP_RATE;
        }
        return NORMAL_RATE;
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: '代码里出现 `0.8` 这种没有名字的数字，最好的处理是？',
        options: ['保留，反正能运行', '定义成有名字的常量', '改成 0.80', '删掉这行'],
        answer: 1,
        explain: '魔数提取成常量后，含义清楚，修改也只需要改一处。',
      },
      {
        type: 'choice',
        question: 'DRY 原则的意思是？',
        options: ['不要重复自己，减少重复代码', '代码越长越好', '每个方法都要有 main', '所有变量都用 public'],
        answer: 0,
        explain: 'DRY 鼓励把重复逻辑提取出来，避免多处修改不一致。',
      },
      {
        type: 'choice',
        question: '单一职责原则（SRP）要求？',
        options: ['一个类只负责一件事', '一个类必须有 main', '一个方法只能有一行', '所有类都继承同一个父类'],
        answer: 0,
        explain: 'SRP 让类只承担一个明确的职责，降低耦合。',
      },
    ],
    tasks: [
      '找一段重复代码，提取成一个方法并在两处调用',
      '把代码里的魔数替换成有名字的常量',
      '把一个超过 30 行的方法拆成 2~3 个职责清晰的小方法',
    ],
    resources: [
      { title: 'Refactoring · 重构目录', url: 'https://refactoring.com/catalog/' },
      { title: 'Baeldung · Clean Code', url: 'https://www.baeldung.com/java-clean-code' },
    ],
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
    concepts: [
      '项目目标：从需求出发，做出一个可构建、可测试、可运行、可提交的 Java 小项目',
      '先写需求和一个最小类设计，再建 Maven 工程和目录结构',
      '分层：Main 负责启动，Service 负责业务逻辑，Model 负责数据',
      '用 JUnit 给 Service 写测试，用 SLF4J 记录关键流程',
      '用 Git 提交小步改动，每个提交说明做了什么',
      '最后执行 mvn clean package，确认能打包并运行',
    ],
    exampleCode: `
package com.example.app;

/**
 * 项目目录：
 * demo/
 * ├─ pom.xml
 * ├─ README.md
 * └─ src/
 *    ├─ main/java/com/example/app/Main.java
 *    └─ test/java/com/example/app/GreetingServiceTest.java
 */
public class Main {
    public static void main(String[] args) {
        GreetingService service = new GreetingService();
        System.out.println(service.greet("Java"));
    }
}

class GreetingService {
    public String greet(String name) {
        return "Hello, " + name + "!";
    }
}
`.trim(),
    practice: [
      {
        type: 'choice',
        question: 'Maven 项目的测试代码通常放在哪个目录？',
        options: ['src/main/java', 'src/test/java', 'target', 'pom.xml'],
        answer: 1,
        explain: '测试代码放在 src/test/java，与主代码分开。',
      },
      {
        type: 'choice',
        question: '做一个小项目，比较合理的顺序是？',
        options: ['先打包，再写需求', '需求 → 设计 → 编码 → 测试 → 打包', '先发布，再测试', '只写代码，不写 README'],
        answer: 1,
        explain: '先明确需求和设计，再编码、测试、打包。',
      },
      {
        type: 'choice',
        question: 'README.md 的主要作用是？',
        options: ['存放编译后的 class', '说明项目用途、运行方式和结构', '代替 pom.xml', '自动生成测试'],
        answer: 1,
        explain: 'README 帮助别人快速了解项目并运行起来。',
      },
    ],
    tasks: [
      '建立一个 Maven 项目，写出 Main、GreetingService 和对应测试',
      '加入 SLF4J 日志，在启动和业务方法里记录关键信息',
      '用 Git 分多次提交，最后执行 mvn clean package 并运行 jar',
    ],
    resources: [
      { title: 'Maven · 官方入门', url: 'https://maven.apache.org/guides/getting-started/' },
      { title: 'JUnit 5 · 用户指南', url: 'https://junit.org/junit5/docs/current/user-guide/' },
    ],
  }),

]
