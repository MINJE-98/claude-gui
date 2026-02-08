import React, { useEffect, useState } from 'react'
import { Bell, Settings, Zap, Terminal, Shield, ShieldAlert } from 'lucide-react'
import { useAgentStore, useNotificationStore, useUIStore } from '../../store'
import type { AuthStatus } from '../../types'

export default function Header() {
  const agents = useAgentStore((s) => s.agents)
  const { unreadCount } = useNotificationStore()
  const { setView } = useUIStore()

  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/status')
        const data: AuthStatus = await res.json()
        setAuthStatus(data)
      } catch {
        setAuthStatus({
          authenticated: false,
          message: '서버에 연결할 수 없습니다',
          method: 'none',
        })
      }
    }

    checkAuth()
    // 60초마다 인증 상태 재확인
    const interval = setInterval(checkAuth, 60000)
    return () => clearInterval(interval)
  }, [])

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
        <span className="text-[10px] text-kairo-text-dim border border-kairo-border px-2 py-0.5 rounded flex items-center gap-1">
          <Terminal className="w-3 h-3" />
          Claude Code
        </span>
      </div>

      {/* 상태 바 */}
      <div className="flex items-center gap-6">
        {/* 인증 상태 */}
        <div className="flex items-center gap-1.5 text-xs">
          {authStatus === null ? (
            <span className="text-kairo-text-dim text-[10px]">인증 확인 중...</span>
          ) : authStatus.authenticated ? (
            <div className="flex items-center gap-1 text-kairo-success" title={authStatus.message}>
              <Shield className="w-3.5 h-3.5" />
              <span className="text-[10px]">
                {authStatus.method === 'oauth' ? 'OAuth 인증됨' : '인증됨'}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-kairo-danger" title={authStatus.message}>
              <ShieldAlert className="w-3.5 h-3.5" />
              <span className="text-[10px]">미인증</span>
            </div>
          )}
        </div>

        <div className="w-px h-4 bg-kairo-border" />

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
