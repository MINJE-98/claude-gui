import React from 'react'
import { X, Play, Trash2 } from 'lucide-react'
import { useTaskStore, useAgentStore, useUIStore } from '../../store'

const statusLabels: Record<string, string> = {
  queued: '대기', assigned: '배정됨', in_progress: '진행중',
  review: '검토중', completed: '완료', failed: '실패',
}

const typeLabels: Record<string, string> = {
  feature: '✨ 기능 개발', bugfix: '🐛 버그 수정', refactor: '♻️ 리팩토링',
  review: '👀 코드 리뷰', research: '🔍 리서치', test: '🧪 테스트', docs: '📝 문서화',
}

export default function TaskDetailPanel() {
  const { selectedTaskId, tasks, removeTask, setTaskStatus } = useTaskStore()
  const agents = useAgentStore((s) => s.agents)
  const { setSidePanel } = useUIStore()

  const task = tasks.find((t) => t.id === selectedTaskId)
  if (!task) return null

  const assignedAgent = task.assignedAgentId
    ? agents.find((a) => a.id === task.assignedAgentId)
    : null

  const handleStart = () => {
    if (task.assignedAgentId) {
      setTaskStatus(task.id, 'in_progress')
      useAgentStore.getState().setAgentStatus(task.assignedAgentId, 'working')
    }
  }

  const handleDelete = () => {
    removeTask(task.id)
    setSidePanel(null)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-kairo-border flex items-center justify-between">
        <h2 className="text-sm font-bold text-kairo-text">태스크 상세</h2>
        <button onClick={() => setSidePanel(null)} className="p-1 hover:bg-kairo-card rounded">
          <X className="w-4 h-4 text-kairo-text-dim" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        <div>
          <span className="text-xs text-kairo-text-dim">{typeLabels[task.type]}</span>
          <h3 className="text-lg font-bold text-kairo-text mt-1">{task.title}</h3>
          <p className="text-xs text-kairo-text-dim mt-2 whitespace-pre-wrap">{task.description}</p>
        </div>

        {/* 상태 & 우선순위 */}
        <div className="flex gap-4">
          <div>
            <span className="text-[10px] text-kairo-text-dim block mb-1">상태</span>
            <span className="text-xs px-2 py-1 rounded bg-kairo-accent/10 text-kairo-accent">
              {statusLabels[task.status]}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-kairo-text-dim block mb-1">우선순위</span>
            <span className="text-xs px-2 py-1 rounded bg-kairo-bg text-kairo-text pixel-font text-[8px]">
              {task.priority.toUpperCase()}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-kairo-text-dim block mb-1">난이도</span>
            <span className="text-xs text-kairo-text">{task.estimatedDifficulty}/10</span>
          </div>
        </div>

        {/* 진행률 */}
        {task.progress > 0 && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-kairo-text-dim">진행률</span>
              <span className="text-xs text-kairo-text font-medium">{task.progress}%</span>
            </div>
            <div className="h-2 bg-kairo-bg rounded-full overflow-hidden">
              <div
                className="h-full bg-kairo-accent rounded-full stat-bar"
                style={{ width: `${task.progress}%` }}
              />
            </div>
          </div>
        )}

        {/* 배정 에이전트 */}
        <div>
          <span className="text-[10px] text-kairo-text-dim block mb-1">배정 에이전트</span>
          {assignedAgent ? (
            <div className="flex items-center gap-2 bg-kairo-bg rounded p-2">
              <span className="text-lg">{assignedAgent.avatar}</span>
              <div>
                <span className="text-xs font-medium text-kairo-text">{assignedAgent.name}</span>
                <span className="text-[10px] text-kairo-text-dim block">{assignedAgent.role}</span>
              </div>
            </div>
          ) : (
            <span className="text-xs text-kairo-text-dim">미배정</span>
          )}
        </div>

        {/* 필요 스킬 */}
        {task.requiredSkills.length > 0 && (
          <div>
            <span className="text-[10px] text-kairo-text-dim block mb-1">필요 스킬</span>
            <div className="flex flex-wrap gap-1">
              {task.requiredSkills.map((skill) => (
                <span key={skill} className="text-[10px] px-2 py-0.5 rounded bg-kairo-accent/10 text-kairo-accent">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 리포트 */}
        {task.report && (
          <div className="bg-kairo-bg rounded p-3">
            <h4 className="text-xs font-bold text-kairo-text mb-2">실행 리포트</h4>
            <p className="text-xs text-kairo-text-dim whitespace-pre-wrap">{task.report.summary}</p>
            <div className="mt-2 flex gap-3 text-[9px] text-kairo-text-dim">
              <span>토큰: {task.report.tokensUsed.toLocaleString()}</span>
              <span>소요: {(task.report.duration / 1000).toFixed(1)}s</span>
              <span>도구 사용: {task.report.toolsUsed.length}회</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-kairo-border flex gap-2">
        {task.status === 'assigned' && (
          <button onClick={handleStart} className="flex-1 kairo-btn text-xs rounded flex items-center justify-center gap-1">
            <Play className="w-3 h-3" /> 실행
          </button>
        )}
        <button
          onClick={handleDelete}
          className="px-3 py-1.5 border border-kairo-danger/50 text-kairo-danger text-xs rounded hover:bg-kairo-danger/10 transition-colors"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  )
}
