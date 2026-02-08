import React from 'react'
import { Users, Plus, Filter } from 'lucide-react'
import { useAgentStore, useUIStore } from '../../store'
import AgentCard from './AgentCard'

export default function AgentListView() {
  const agents = useAgentStore((s) => s.agents)
  const { setSidePanel } = useUIStore()
  const [filter, setFilter] = React.useState<'all' | 'idle' | 'working' | 'error'>('all')

  const filtered = filter === 'all'
    ? agents
    : agents.filter((a) => a.status === filter)

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-kairo-text flex items-center gap-2">
            <Users className="w-5 h-5 text-kairo-accent" />
            에이전트 관리
          </h1>
          <p className="text-xs text-kairo-text-dim mt-1">
            각 에이전트의 스킬, 룰, 성격을 설정하고 관리합니다
          </p>
        </div>
        <button
          onClick={() => setSidePanel('new-agent')}
          className="kairo-btn text-xs rounded flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> 새 에이전트
        </button>
      </div>

      {/* 필터 */}
      <div className="flex gap-2">
        {(['all', 'idle', 'working', 'error'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1.5 rounded border transition-colors ${
              filter === f
                ? 'border-kairo-accent bg-kairo-accent/10 text-kairo-accent'
                : 'border-kairo-border text-kairo-text-dim hover:text-kairo-text'
            }`}
          >
            {f === 'all' ? '전체' : f === 'idle' ? '대기' : f === 'working' ? '작업중' : '오류'}
            {f !== 'all' && (
              <span className="ml-1 opacity-60">
                ({agents.filter((a) => a.status === f).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* 에이전트 그리드 */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-3 gap-4">
          {filtered.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      ) : (
        <div className="pixel-border rounded-lg bg-kairo-card p-12 text-center">
          <Users className="w-12 h-12 text-kairo-text-dim mx-auto mb-4" />
          <p className="text-kairo-text-dim mb-4">
            {filter === 'all' ? '등록된 에이전트가 없습니다' : '해당 상태의 에이전트가 없습니다'}
          </p>
          {filter === 'all' && (
            <button
              onClick={() => setSidePanel('new-agent')}
              className="kairo-btn text-xs rounded"
            >
              첫 에이전트를 만들어보세요
            </button>
          )}
        </div>
      )}
    </div>
  )
}
