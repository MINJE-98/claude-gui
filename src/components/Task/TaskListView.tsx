import React, { useState } from 'react'
import { ListTodo, Plus } from 'lucide-react'
import { useTaskStore, useUIStore } from '../../store'
import TaskRow from './TaskRow'
import type { TaskStatus } from '../../types'

const statusTabs: { value: 'all' | TaskStatus; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'queued', label: '대기' },
  { value: 'assigned', label: '배정됨' },
  { value: 'in_progress', label: '진행중' },
  { value: 'completed', label: '완료' },
  { value: 'failed', label: '실패' },
]

export default function TaskListView() {
  const tasks = useTaskStore((s) => s.tasks)
  const { setSidePanel } = useUIStore()
  const [filter, setFilter] = useState<'all' | TaskStatus>('all')

  const filtered = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter)

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-kairo-text flex items-center gap-2">
            <ListTodo className="w-5 h-5 text-kairo-info" />
            태스크 관리
          </h1>
          <p className="text-xs text-kairo-text-dim mt-1">태스크를 생성하고 에이전트에게 배정합니다</p>
        </div>
        <button
          onClick={() => setSidePanel('new-task')}
          className="kairo-btn text-xs rounded flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> 새 태스크
        </button>
      </div>

      <div className="flex gap-2">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`text-xs px-3 py-1.5 rounded border transition-colors ${
              filter === tab.value
                ? 'border-kairo-accent bg-kairo-accent/10 text-kairo-accent'
                : 'border-kairo-border text-kairo-text-dim hover:text-kairo-text'
            }`}
          >
            {tab.label}
            <span className="ml-1 opacity-60">
              ({tab.value === 'all' ? tasks.length : tasks.filter((t) => t.status === tab.value).length})
            </span>
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-2">
          {filtered.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </div>
      ) : (
        <div className="pixel-border rounded-lg bg-kairo-card p-12 text-center">
          <ListTodo className="w-12 h-12 text-kairo-text-dim mx-auto mb-4" />
          <p className="text-kairo-text-dim mb-4">태스크가 없습니다</p>
          <button onClick={() => setSidePanel('new-task')} className="kairo-btn text-xs rounded">
            첫 태스크 추가하기
          </button>
        </div>
      )}
    </div>
  )
}
