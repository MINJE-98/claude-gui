// ============================================
// Claude Swarm Manager - Type Definitions
// 카이로소프트 게임개발사 스토리 스타일
// ============================================

// --- 에이전트 스킬 시스템 ---
export type SkillCategory =
  | 'coding'       // 코딩 능력
  | 'review'       // 코드 리뷰
  | 'testing'      // 테스트 작성
  | 'architecture' // 설계 능력
  | 'debugging'    // 디버깅
  | 'documentation'// 문서화
  | 'devops'       // 인프라/배포
  | 'research'     // 리서치/조사

export interface Skill {
  category: SkillCategory
  level: number        // 1-100 (카이로소프트 스탯 스타일)
  experience: number   // 누적 경험치
}

// --- 에이전트 성격 ---
export type PersonalityTrait =
  | 'meticulous'    // 꼼꼼함
  | 'creative'      // 창의적
  | 'fast'          // 빠른 실행
  | 'thorough'      // 철저함
  | 'collaborative' // 협력적
  | 'independent'   // 독립적
  | 'cautious'      // 신중함
  | 'bold'          // 대담함

export interface AgentPersonality {
  traits: PersonalityTrait[]
  communicationStyle: 'formal' | 'casual' | 'technical' | 'concise'
  temperature: number // 0.0-1.0 Claude temperature
}

// --- 에이전트 룰 ---
export interface AgentRule {
  id: string
  name: string
  description: string
  prompt: string       // 시스템 프롬프트에 포함될 룰
  enabled: boolean
  priority: number     // 높을수록 우선
}

// --- 에이전트 ---
export type AgentStatus = 'idle' | 'working' | 'reporting' | 'error' | 'offline'

export interface Agent {
  id: string
  name: string
  avatar: string          // 이모지 or 이미지 URL
  color: string           // 테마 색상
  role: string            // 역할 (예: "시니어 백엔드 개발자")
  status: AgentStatus
  skills: Skill[]
  personality: AgentPersonality
  rules: AgentRule[]
  systemPrompt: string    // 기본 시스템 프롬프트
  model: 'claude-opus-4-6' | 'claude-sonnet-4-5-20250929' | 'claude-haiku-4-5-20251001'
  stats: AgentStats
  currentTaskId: string | null
  createdAt: string
}

export interface AgentStats {
  tasksCompleted: number
  totalTokensUsed: number
  avgResponseTime: number  // ms
  successRate: number      // 0-100%
  level: number            // 카이로소프트 스타일 레벨
  exp: number              // 현재 경험치
  expToNext: number        // 다음 레벨까지 필요 경험치
}

// --- 태스크 시스템 ---
export type TaskStatus = 'queued' | 'assigned' | 'in_progress' | 'review' | 'completed' | 'failed'
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'
export type TaskType = 'feature' | 'bugfix' | 'refactor' | 'review' | 'research' | 'test' | 'docs'

export interface Task {
  id: string
  title: string
  description: string
  type: TaskType
  priority: TaskPriority
  status: TaskStatus
  assignedAgentId: string | null
  requiredSkills: SkillCategory[]
  estimatedDifficulty: number  // 1-10
  progress: number             // 0-100
  createdAt: string
  startedAt: string | null
  completedAt: string | null
  report: TaskReport | null
}

// --- 리포트 시스템 ---
export interface TaskReport {
  id: string
  taskId: string
  agentId: string
  summary: string
  details: string
  toolsUsed: ToolUsage[]
  filesModified: string[]
  tokensUsed: number
  duration: number           // ms
  rating: number | null      // 1-5 사용자 평가
  createdAt: string
}

export interface ToolUsage {
  tool: string
  input: string
  output: string
  duration: number
  success: boolean
  timestamp: string
}

// --- 프로젝트 ---
export interface Project {
  id: string
  name: string
  description: string
  agents: string[]           // agent IDs
  tasks: string[]            // task IDs
  workingDirectory: string
  status: 'planning' | 'active' | 'paused' | 'completed'
  progress: number           // 0-100
  createdAt: string
}

// --- 채팅 메시지 ---
export type MessageRole = 'user' | 'assistant' | 'system'

export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  agentId: string
  toolCalls?: ToolUsage[]
  timestamp: string
  isStreaming?: boolean
}

// --- 앱 전체 상태 ---
export interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error' | 'report'
  title: string
  message: string
  agentId?: string
  taskId?: string
  read: boolean
  timestamp: string
}

// --- API 타입 ---
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

// Claude Code CLI stream-json 이벤트 타입
export interface StreamChunk {
  type: 'system' | 'text' | 'tool_use' | 'tool_result' | 'done' | 'error' | 'stream_end'
  content?: string
  subtype?: string
  sessionId?: string
  toolName?: string
  toolInput?: string
  toolUseId?: string
  isError?: boolean
  // done 이벤트 전용
  costUsd?: number
  durationMs?: number
  numTurns?: number
  toolUsages?: ToolUsage[]
}

// --- 인증 상태 ---
export interface AuthStatus {
  authenticated: boolean
  message: string
  method: 'oauth' | 'api-key' | 'unknown' | 'none'
}
