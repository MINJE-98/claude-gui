import React from 'react'
import { Bell, Settings, Zap } from 'lucide-react'
import { useAgentStore, useNotificationStore, useUIStore } from '../../store'

export default function Header() {
  const agents = useAgentStore((s) => s.agents)
  const { unreadCount } = useNotificationStore()
  const { setView } = useUIStore()

  const workingCount = agents.filter((a) => a.status === 'working').length
  const totalAgents = agents.length

  return (
    <header className="h-12 bg-kairo-panel border-b border-kairo-border flex items-center justify-between px-4 z-50">
      {/* 로고 */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-kairo-accent" />
          <span className="pixel-font text-xs text-kairo-accent tracking-wider">
            CLAUDE SWARM
          </span>
        </div>
        <span className="text-[10px] text-kairo-text-dim border border-kairo-border px-2 py-0.5 rounded">
          v0.1.0
        </span>
      </div>

      {/* 상태 바 */}
      <div className="flex items-center gap-6">
        {/* 에이전트 현황 */}
        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-kairo-success" />
            <span className="text-kairo-text-dim">에이전트</span>
            <span className="text-kairo-text font-medium">{totalAgents}</span>
          </div>
          <div className="w-px h-3 bg-kairo-border" />
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-kairo-warning working-pulse" />
            <span className="text-kairo-text-dim">작업중</span>
            <span className="text-kairo-warning font-medium">{workingCount}</span>
          </div>
        </div>

        {/* 알림 */}
        <button
          className="relative p-1.5 hover:bg-kairo-card rounded transition-colors"
          onClick={() => {}}
        >
          <Bell className="w-4 h-4 text-kairo-text-dim" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-kairo-danger rounded-full text-[9px] flex items-center justify-center text-white font-bold">
              {unreadCount}
            </span>
          )}
        </button>

        {/* 설정 */}
        <button
          className="p-1.5 hover:bg-kairo-card rounded transition-colors"
          onClick={() => setView('settings')}
        >
          <Settings className="w-4 h-4 text-kairo-text-dim" />
        </button>
      </div>
    </header>
  )
}
