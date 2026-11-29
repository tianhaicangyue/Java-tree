/** 节点类型：主干、可选支线、实战里程碑。 */
export type NodeKind = 'core' | 'side' | 'milestone'

/** 节点学习状态。 */
export type NodeStatus = 'locked' | 'available' | 'in-progress' | 'mastered'

/** 单选题练习。MVP 不提供在线代码运行。 */
export interface ChoicePractice {
  type: 'choice'
  question: string
  options: string[]
  answer: number
  explain?: string
}

/** 节点关联的外部学习资源。 */
export interface ResourceLink {
  title: string
  url: string
}

/** 节点内容。MVP 阶段只强制要求 summary，其余内容允许逐步补充。 */
export interface NodeContent {
  summary: string
  concepts?: string[]
  exampleCode?: string
  practice?: ChoicePractice[]
  tasks?: string[]
  resources?: ResourceLink[]
}

/** 技能树节点。prerequisites 是 DAG 解锁逻辑的唯一事实来源。 */
export interface SkillNode {
  id: string
  branch: string
  level: number
  kind: NodeKind
  /** 策划方案中的 🔑 关键节点标记。 */
  key?: boolean
  title: string
  prerequisites: string[]
  tags: string[]
  estimatedMinutes: number
  xp: number
  badge?: string
  content: NodeContent
}

/** 单个节点的本地学习进度。 */
export interface NodeProgress {
  status: NodeStatus
  progress?: number
  updatedAt: string
}

/** 可持久化的完整学习进度。 */
export interface ProgressState {
  version: number
  nodes: Record<string, NodeProgress>
  xp: number
  level: number
  badges: string[]
  /** 打卡日期，格式为 YYYY-MM-DD。 */
  checkin: string[]
}

/** 成就徽章的静态定义；ProgressState.badges 保存已获得徽章的 id。 */
export interface Badge {
  id: string
  title: string
  description: string
  icon: string
}
