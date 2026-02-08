import React from 'react'
import { Users, ListTodo, CheckCircle, TrendingUp, Zap, Clock } from 'lucide-react'
import { useAgentStore, useTaskStore, useUIStore } from '../../store'
import AgentCard from '../Agent/AgentCard'
import TaskRow from '../Task/TaskRow'

export default function Dashboard() {
  const agents = useAgentStore((s) => s.agents)
  const tasks = useTaskStore((s) => s.tasks)
  const { setSidePanel } = useUIStore()

  const workingAgents = agents.filter((a) => a.status === 'working')
  const completedTasks = tasks.filter((t) => t.status === 'completed')
  const activeTasks = tasks.filter((t) => ['in_progress', 'assigned'].includes(t.status))
  const totalExp = agents.reduce((sum, a) => sum + a.stats.exp, 0)

  const stats = [
    {
      icon: <Users className="w-5 h-5" />,
      label: '전체 에이전트',
      value: agents.length,
      color: 'text-kairo-accent',
      bg: 'bg-kairo-accent/10',
    },
    {
      icon: <Zap className="w-5 h-5" />,
      label: '작업중',
      value: workingAgents.length,
      color: 'text-kairo-warning',
      bg: 'bg-kairo-warning/10',
    },
    {
      icon: <ListTodo className="w-5 h-5" />,
      label: '활성 태스크',
      value: activeTasks.length,
      color: 'text-kairo-info',
      bg: 'bg-kairo-info/10',
    },
    {
      icon: <CheckCircle className="w-5 h-5" />,
      label: '완료',
      value: completedTasks.length,
      color: 'text-kairo-success',
      bg: 'bg-kairo-success/10',
    },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-kairo-text">대시보드</h1>
          <p className="text-xs text-kairo-text-dim mt-1">Claude Swarm 전체 현황</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setSidePanel('new-agent')}
            className="kairo-btn text-xs rounded"
          >
            + 에이전트 추가
          </button>
          <button
            onClick={() => setSidePanel('new-task')}
            className="kairo-btn text-xs rounded"
            style={{ background: 'linear-gradient(180deg, #00b894 0%, #00a381 100%)', borderColor: '#55efc4' }}
          >
            + 태스크 추가
          </button>
        </div>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="pixel-border rounded-lg bg-kairo-card p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${stat.bg}`}>
                <div className={stat.color}>{stat.icon}</div>
              </div>
              <div>
                <p className="text-[10px] text-kairo-text-dim uppercase tracking-wider">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 에이전트 그리드 & 태스크 리스트 */}
      <div className="grid grid-cols-3 gap-6">
        {/* 에이전트 현황 */}
        <div className="col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-kairo-text flex items-center gap-2">
              <Users className="w-4 h-4 text-kairo-accent" />
              에이전트 현황
            </h2>
          </div>
          {agents.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {agents.map((agent) => (
                <AgentCard key={agent.id} agent={agent} compact />
              ))}
            </div>
          ) : (
            <div className="pixel-border rounded-lg bg-kairo-card p-8 text-center">
              <Users className="w-10 h-10 text-kairo-text-dim mx-auto mb-3" />
              <p className="text-sm text-kairo-text-dim mb-3">아직 에이전트가 없습니다</p>
              <button
                onClick={() => setSidePanel('new-agent')}
                className="kairo-btn text-xs rounded"
              >
                첫 에이전트 추가하기
              </button>
            </div>
          )}
        </div>

        {/* 최근 태스크 */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-kairo-text flex items-center gap-2">
              <Clock className="w-4 h-4 text-kairo-info" />
              최근 태스크
            </h2>
          </div>
          <div className="space-y-2">
            {tasks.length > 0 ? (
              tasks.slice(0, 8).map((task) => (
                <TaskRow key={task.id} task={task} />
              ))
            ) : (
              <div className="pixel-border rounded-lg bg-kairo-card p-6 text-center">
                <ListTodo className="w-8 h-8 text-kairo-text-dim mx-auto mb-2" />
                <p className="text-xs text-kairo-text-dim">태스크가 없습니다</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
