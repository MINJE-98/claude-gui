import React from 'react'
import type { Task } from '../../types'
import { useAgentStore, useTaskStore, useUIStore } from '../../store'

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  queued: { label: '대기', color: 'text-kairo-text-dim', bg: 'bg-kairo-text-dim/20' },
  assigned: { label: '배정됨', color: 'text-kairo-info', bg: 'bg-kairo-info/20' },
  in_progress: { label: '진행중', color: 'text-kairo-warning', bg: 'bg-kairo-warning/20' },
  review: { label: '검토중', color: 'text-kairo-accent', bg: 'bg-kairo-accent/20' },
  completed: { label: '완료', color: 'text-kairo-success', bg: 'bg-kairo-success/20' },
  failed: { label: '실패', color: 'text-kairo-danger', bg: 'bg-kairo-danger/20' },
}

const priorityConfig: Record<string, { label: string; color: string }> = {
  low: { label: 'LOW', color: 'text-kairo-text-dim' },
  medium: { label: 'MED', color: 'text-kairo-info' },
  high: { label: 'HIGH', color: 'text-kairo-warning' },
  critical: { label: 'CRIT', color: 'text-kairo-danger' },
}

const typeEmoji: Record<string, string> = {
  feature: '✨', bugfix: '🐛', refactor: '♻️', review: '👀', research: '🔍', test: '🧪', docs: '📝',
}

interface TaskRowProps {
  task: Task
}

export default function TaskRow({ task }: TaskRowProps) {
  const agents = useAgentStore((s) => s.agents)
  const { selectTask } = useTaskStore()
  const { setSidePanel } = useUIStore()
  const status = statusConfig[task.status]
  const priority = priorityConfig[task.priority]
  const assignedAgent = task.assignedAgentId
    ? agents.find((a) => a.id === task.assignedAgentId)
    : null

  const handleClick = () => {
    selectTask(task.id)
    setSidePanel('task-detail')
  }

  return (
    <div
      onClick={handleClick}
      className="pixel-border rounded bg-kairo-card p-3 cursor-pointer hover:bg-kairo-card/80 transition-colors"
    >
      <div className="flex items-start justify-between mb-1.5">
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <span className="text-sm">{typeEmoji[task.type] || '📋'}</span>
          <span className="text-xs font-medium text-kairo-text truncate">{task.title}</span>
        </div>
        <span className={`text-[8px] font-bold pixel-font ${priority.color}`}>
          {priority.label}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`text-[9px] px-1.5 py-0.5 rounded ${status.bg} ${status.color}`}>
            {status.label}
          </span>
          {assignedAgent && (
            <span className="text-[9px] text-kairo-text-dim flex items-center gap-1">
              {assignedAgent.avatar} {assignedAgent.name}
            </span>
          )}
        </div>
        {task.progress > 0 && task.status !== 'completed' && (
          <span className="text-[9px] text-kairo-text-dim">{task.progress}%</span>
        )}
      </div>

      {task.progress > 0 && task.status !== 'completed' && (
        <div className="mt-1.5 h-1 bg-kairo-bg rounded-full overflow-hidden">
          <div
            className="h-full bg-kairo-accent rounded-full stat-bar"
            style={{ width: `${task.progress}%` }}
          />
        </div>
      )}
    </div>
  )
}
