import React, { useState } from 'react'
import { X } from 'lucide-react'
import { useTaskStore, useAgentStore, useUIStore } from '../../store'
import type { Task, TaskType, TaskPriority, SkillCategory } from '../../types'

const typeOptions: { value: TaskType; label: string; emoji: string }[] = [
  { value: 'feature', label: '기능 개발', emoji: '✨' },
  { value: 'bugfix', label: '버그 수정', emoji: '🐛' },
  { value: 'refactor', label: '리팩토링', emoji: '♻️' },
  { value: 'review', label: '코드 리뷰', emoji: '👀' },
  { value: 'research', label: '리서치', emoji: '🔍' },
  { value: 'test', label: '테스트 작성', emoji: '🧪' },
  { value: 'docs', label: '문서화', emoji: '📝' },
]

const priorityOptions: { value: TaskPriority; label: string; color: string }[] = [
  { value: 'low', label: '낮음', color: 'text-kairo-text-dim' },
  { value: 'medium', label: '보통', color: 'text-kairo-info' },
  { value: 'high', label: '높음', color: 'text-kairo-warning' },
  { value: 'critical', label: '긴급', color: 'text-kairo-danger' },
]

const skillOptions: { value: SkillCategory; label: string }[] = [
  { value: 'coding', label: '코딩' },
  { value: 'review', label: '리뷰' },
  { value: 'testing', label: '테스트' },
  { value: 'architecture', label: '설계' },
  { value: 'debugging', label: '디버깅' },
  { value: 'documentation', label: '문서화' },
  { value: 'devops', label: '데브옵스' },
  { value: 'research', label: '리서치' },
]

export default function NewTaskPanel() {
  const { addTask } = useTaskStore()
  const agents = useAgentStore((s) => s.agents)
  const { setSidePanel } = useUIStore()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<TaskType>('feature')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [difficulty, setDifficulty] = useState(5)
  const [requiredSkills, setRequiredSkills] = useState<SkillCategory[]>([])
  const [assignedAgentId, setAssignedAgentId] = useState<string>('')

  const toggleSkill = (skill: SkillCategory) => {
    setRequiredSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    )
  }

  const handleCreate = () => {
    if (!title.trim()) return

    const task: Task = {
      id: crypto.randomUUID(),
      title,
      description,
      type,
      priority,
      status: assignedAgentId ? 'assigned' : 'queued',
      assignedAgentId: assignedAgentId || null,
      requiredSkills,
      estimatedDifficulty: difficulty,
      progress: 0,
      createdAt: new Date().toISOString(),
      startedAt: null,
      completedAt: null,
      report: null,
    }

    addTask(task)
    setSidePanel(null)
  }

  // 스킬 매칭 점수 계산
  const getAgentMatchScore = (agentId: string): number => {
    const agent = agents.find((a) => a.id === agentId)
    if (!agent || requiredSkills.length === 0) return 0
    const matchedSkills = agent.skills.filter((s) => requiredSkills.includes(s.category))
    const totalLevel = matchedSkills.reduce((sum, s) => sum + s.level, 0)
    return Math.round(totalLevel / requiredSkills.length)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-kairo-border flex items-center justify-between">
        <h2 className="text-sm font-bold text-kairo-text">새 태스크</h2>
        <button onClick={() => setSidePanel(null)} className="p-1 hover:bg-kairo-card rounded">
          <X className="w-4 h-4 text-kairo-text-dim" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* 기본 정보 */}
        <section>
          <h3 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-3">기본 정보</h3>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="태스크 제목"
            className="w-full bg-kairo-bg border border-kairo-border rounded px-3 py-2 text-sm text-kairo-text placeholder-kairo-text-dim focus:border-kairo-accent focus:outline-none mb-2"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="태스크 상세 설명..."
            rows={4}
            className="w-full bg-kairo-bg border border-kairo-border rounded px-3 py-2 text-xs text-kairo-text placeholder-kairo-text-dim focus:border-kairo-accent focus:outline-none resize-none"
          />
        </section>

        {/* 유형 */}
        <section>
          <h3 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-3">유형</h3>
          <div className="flex flex-wrap gap-1.5">
            {typeOptions.map((t) => (
              <button
                key={t.value}
                onClick={() => setType(t.value)}
                className={`text-[10px] px-2 py-1 rounded border transition-colors ${
                  type === t.value
                    ? 'border-kairo-accent bg-kairo-accent/10 text-kairo-accent'
                    : 'border-kairo-border text-kairo-text-dim'
                }`}
              >
                {t.emoji} {t.label}
              </button>
            ))}
          </div>
        </section>

        {/* 우선순위 */}
        <section>
          <h3 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-3">우선순위</h3>
          <div className="flex gap-2">
            {priorityOptions.map((p) => (
              <button
                key={p.value}
                onClick={() => setPriority(p.value)}
                className={`text-xs px-3 py-1.5 rounded border flex-1 transition-colors ${
                  priority === p.value
                    ? 'border-kairo-accent bg-kairo-accent/10 text-kairo-accent'
                    : 'border-kairo-border text-kairo-text-dim'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </section>

        {/* 난이도 */}
        <section>
          <h3 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-2">
            난이도: {difficulty}/10
          </h3>
          <input
            type="range"
            min="1"
            max="10"
            value={difficulty}
            onChange={(e) => setDifficulty(Number(e.target.value))}
            className="w-full accent-kairo-accent"
          />
        </section>

        {/* 필요 스킬 */}
        <section>
          <h3 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-3">필요 스킬</h3>
          <div className="flex flex-wrap gap-1.5">
            {skillOptions.map((s) => (
              <button
                key={s.value}
                onClick={() => toggleSkill(s.value)}
                className={`text-[10px] px-2 py-1 rounded border transition-colors ${
                  requiredSkills.includes(s.value)
                    ? 'border-kairo-accent bg-kairo-accent/10 text-kairo-accent'
                    : 'border-kairo-border text-kairo-text-dim'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </section>

        {/* 에이전트 배정 */}
        <section>
          <h3 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-3">에이전트 배정</h3>
          {agents.length > 0 ? (
            <div className="space-y-1.5">
              <button
                onClick={() => setAssignedAgentId('')}
                className={`w-full text-left text-xs px-3 py-2 rounded border transition-colors ${
                  !assignedAgentId
                    ? 'border-kairo-accent bg-kairo-accent/10 text-kairo-accent'
                    : 'border-kairo-border text-kairo-text-dim hover:text-kairo-text'
                }`}
              >
                미배정 (대기열에 추가)
              </button>
              {agents.filter((a) => a.status !== 'offline').map((agent) => {
                const matchScore = getAgentMatchScore(agent.id)
                return (
                  <button
                    key={agent.id}
                    onClick={() => setAssignedAgentId(agent.id)}
                    className={`w-full text-left text-xs px-3 py-2 rounded border transition-colors flex items-center justify-between ${
                      assignedAgentId === agent.id
                        ? 'border-kairo-accent bg-kairo-accent/10 text-kairo-accent'
                        : 'border-kairo-border text-kairo-text-dim hover:text-kairo-text'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>{agent.avatar}</span>
                      <span>{agent.name}</span>
                      <span className="text-[9px] opacity-60">Lv.{agent.stats.level}</span>
                    </div>
                    {requiredSkills.length > 0 && (
                      <span className={`text-[9px] font-medium ${
                        matchScore >= 70 ? 'text-kairo-success' :
                        matchScore >= 40 ? 'text-kairo-warning' : 'text-kairo-danger'
                      }`}>
                        매칭 {matchScore}%
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          ) : (
            <p className="text-[10px] text-kairo-text-dim">에이전트를 먼저 생성하세요</p>
          )}
        </section>
      </div>

      <div className="p-4 border-t border-kairo-border">
        <button
          onClick={handleCreate}
          disabled={!title.trim()}
          className="w-full kairo-btn text-sm rounded disabled:opacity-50 disabled:cursor-not-allowed"
        >
          태스크 생성
        </button>
      </div>
    </div>
  )
}
