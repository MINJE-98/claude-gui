import React from 'react'
import Sidebar from '../Sidebar/Sidebar'
import Header from './Header'
import { useUIStore } from '../../store'
import Dashboard from '../Dashboard/Dashboard'
import AgentListView from '../Agent/AgentListView'
import TaskListView from '../Task/TaskListView'
import ChatView from '../Chat/ChatView'
import ReportView from '../Report/ReportView'
import AgentDetailPanel from '../Agent/AgentDetailPanel'
import NewAgentPanel from '../Agent/NewAgentPanel'
import TaskDetailPanel from '../Task/TaskDetailPanel'
import NewTaskPanel from '../Task/NewTaskPanel'
import NotificationPanel from '../Notification/NotificationPanel'

export default function AppLayout() {
  const { currentView, sidePanel, isSidebarCollapsed } = useUIStore()

  const renderMainView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />
      case 'agents': return <AgentListView />
      case 'tasks': return <TaskListView />
      case 'chat': return <ChatView />
      case 'reports': return <ReportView />
      default: return <Dashboard />
    }
  }

  const renderSidePanel = () => {
    switch (sidePanel) {
      case 'agent-detail': return <AgentDetailPanel />
      case 'new-agent': return <NewAgentPanel />
      case 'task-detail': return <TaskDetailPanel />
      case 'new-task': return <NewTaskPanel />
      default: return null
    }
  }

  return (
    <div className="h-screen flex flex-col bg-kairo-bg">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className={`flex-1 overflow-auto transition-all duration-200 ${
          isSidebarCollapsed ? 'ml-16' : 'ml-60'
        }`}>
          {renderMainView()}
        </main>
        {sidePanel && (
          <aside className="w-96 border-l border-kairo-border bg-kairo-panel overflow-y-auto">
            {renderSidePanel()}
          </aside>
        )}
      </div>
      <NotificationPanel />
    </div>
  )
}
