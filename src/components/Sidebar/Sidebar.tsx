import React from 'react'
import {
  LayoutDashboard, Users, ListTodo, MessageSquare,
  FileText, ChevronLeft, ChevronRight, Plus
} from 'lucide-react'
import { useUIStore, useAgentStore, type ViewMode } from '../../store'

const navItems: { view: ViewMode; icon: React.ReactNode; label: string }[] = [
  { view: 'dashboard', icon: <LayoutDashboard className="w-5 h-5" />, label: '대시보드' },
  { view: 'agents', icon: <Users className="w-5 h-5" />, label: '에이전트' },
  { view: 'tasks', icon: <ListTodo className="w-5 h-5" />, label: '태스크' },
  { view: 'chat', icon: <MessageSquare className="w-5 h-5" />, label: '채팅' },
  { view: 'reports', icon: <FileText className="w-5 h-5" />, label: '리포트' },
]

export default function Sidebar() {
  const { currentView, setView, isSidebarCollapsed, toggleSidebar, setSidePanel } = useUIStore()
  const agents = useAgentStore((s) => s.agents)

  return (
    <nav className={`fixed left-0 top-12 bottom-0 bg-kairo-panel border-r border-kairo-border flex flex-col z-40 transition-all duration-200 ${
      isSidebarCollapsed ? 'w-16' : 'w-60'
    }`}>
      {/* 네비게이션 */}
      <div className="flex-1 py-3">
        {navItems.map(({ view, icon, label }) => (
          <button
            key={view}
            onClick={() => setView(view)}
            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-all ${
              currentView === view
                ? 'text-kairo-accent bg-kairo-accent/10 border-r-2 border-kairo-accent'
                : 'text-kairo-text-dim hover:text-kairo-text hover:bg-kairo-card/50'
            }`}
          >
            {icon}
            {!isSidebarCollapsed && <span>{label}</span>}
          </button>
        ))}
      </div>

      {/* 에이전트 빠른 목록 */}
      {!isSidebarCollapsed && (
        <div className="border-t border-kairo-border p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-wider text-kairo-text-dim font-medium">
              활성 에이전트
            </span>
            <button
              onClick={() => setSidePanel('new-agent')}
              className="p-1 hover:bg-kairo-card rounded transition-colors"
            >
              <Plus className="w-3 h-3 text-kairo-text-dim" />
            </button>
          </div>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {agents.map((agent) => (
              <button
                key={agent.id}
                onClick={() => {
                  useAgentStore.getState().selectAgent(agent.id)
                  setView('chat')
                }}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-kairo-card/50 transition-colors"
              >
                <span className="text-base">{agent.avatar}</span>
                <span className="text-kairo-text truncate flex-1 text-left">{agent.name}</span>
                <div className={`w-2 h-2 rounded-full ${
                  agent.status === 'working' ? 'bg-kairo-warning working-pulse' :
                  agent.status === 'idle' ? 'bg-kairo-success' :
                  agent.status === 'error' ? 'bg-kairo-danger' :
                  'bg-kairo-text-dim'
                }`} />
              </button>
            ))}
            {agents.length === 0 && (
              <p className="text-[10px] text-kairo-text-dim text-center py-2">
                에이전트를 추가하세요
              </p>
            )}
          </div>
        </div>
      )}

      {/* 접기 토글 */}
      <button
        onClick={toggleSidebar}
        className="p-3 border-t border-kairo-border hover:bg-kairo-card/50 transition-colors flex items-center justify-center"
      >
        {isSidebarCollapsed
          ? <ChevronRight className="w-4 h-4 text-kairo-text-dim" />
          : <ChevronLeft className="w-4 h-4 text-kairo-text-dim" />
        }
      </button>
    </nav>
  )
}
