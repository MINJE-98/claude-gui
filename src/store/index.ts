import { create } from 'zustand'
import type {
  Agent, Task, Project, ChatMessage, Notification,
  AgentStatus, TaskStatus, ToolUsage
} from '../types'

// ============================================
// 에이전트 스토어
// ============================================
interface AgentStore {
  agents: Agent[]
  selectedAgentId: string | null

  addAgent: (agent: Agent) => void
  updateAgent: (id: string, updates: Partial<Agent>) => void
  removeAgent: (id: string) => void
  selectAgent: (id: string | null) => void
  setAgentStatus: (id: string, status: AgentStatus) => void
  addExpToAgent: (id: string, exp: number) => void
}

export const useAgentStore = create<AgentStore>((set) => ({
  agents: [],
  selectedAgentId: null,

  addAgent: (agent) =>
    set((s) => ({ agents: [...s.agents, agent] })),

  updateAgent: (id, updates) =>
    set((s) => ({
      agents: s.agents.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    })),

  removeAgent: (id) =>
    set((s) => ({
      agents: s.agents.filter((a) => a.id !== id),
      selectedAgentId: s.selectedAgentId === id ? null : s.selectedAgentId,
    })),

  selectAgent: (id) => set({ selectedAgentId: id }),

  setAgentStatus: (id, status) =>
    set((s) => ({
      agents: s.agents.map((a) => (a.id === id ? { ...a, status } : a)),
    })),

  addExpToAgent: (id, exp) =>
    set((s) => ({
      agents: s.agents.map((a) => {
        if (a.id !== id) return a
        const newExp = a.stats.exp + exp
        let level = a.stats.level
        let expToNext = a.stats.expToNext
        let remaining = newExp
        while (remaining >= expToNext) {
          remaining -= expToNext
          level++
          expToNext = Math.floor(expToNext * 1.5)
        }
        return {
          ...a,
          stats: { ...a.stats, exp: remaining, level, expToNext },
        }
      }),
    })),
}))

// ============================================
// 태스크 스토어
// ============================================
interface TaskStore {
  tasks: Task[]
  selectedTaskId: string | null

  addTask: (task: Task) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  removeTask: (id: string) => void
  selectTask: (id: string | null) => void
  setTaskStatus: (id: string, status: TaskStatus) => void
  setTaskProgress: (id: string, progress: number) => void
  assignTask: (taskId: string, agentId: string) => void
}

export const useTaskStore = create<TaskStore>((set) => ({
  tasks: [],
  selectedTaskId: null,

  addTask: (task) =>
    set((s) => ({ tasks: [...s.tasks, task] })),

  updateTask: (id, updates) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })),

  removeTask: (id) =>
    set((s) => ({
      tasks: s.tasks.filter((t) => t.id !== id),
      selectedTaskId: s.selectedTaskId === id ? null : s.selectedTaskId,
    })),

  selectTask: (id) => set({ selectedTaskId: id }),

  setTaskStatus: (id, status) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
    })),

  setTaskProgress: (id, progress) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, progress } : t)),
    })),

  assignTask: (taskId, agentId) =>
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? { ...t, assignedAgentId: agentId, status: 'assigned' as TaskStatus }
          : t
      ),
    })),
}))

// ============================================
// 채팅 스토어
// ============================================
interface ChatStore {
  messagesByAgent: Record<string, ChatMessage[]>
  activeAgentChatId: string | null

  addMessage: (agentId: string, message: ChatMessage) => void
  updateLastMessage: (agentId: string, content: string) => void
  updateLastMessageMeta: (agentId: string, updates: Partial<ChatMessage>) => void
  setActiveChat: (agentId: string | null) => void
  clearMessages: (agentId: string) => void
}

export const useChatStore = create<ChatStore>((set) => ({
  messagesByAgent: {},
  activeAgentChatId: null,

  addMessage: (agentId, message) =>
    set((s) => ({
      messagesByAgent: {
        ...s.messagesByAgent,
        [agentId]: [...(s.messagesByAgent[agentId] || []), message],
      },
    })),

  updateLastMessage: (agentId, content) =>
    set((s) => {
      const messages = s.messagesByAgent[agentId] || []
      if (messages.length === 0) return s
      const updated = [...messages]
      updated[updated.length - 1] = { ...updated[updated.length - 1], content }
      return {
        messagesByAgent: { ...s.messagesByAgent, [agentId]: updated },
      }
    }),

  updateLastMessageMeta: (agentId, updates) =>
    set((s) => {
      const messages = s.messagesByAgent[agentId] || []
      if (messages.length === 0) return s
      const updated = [...messages]
      updated[updated.length - 1] = { ...updated[updated.length - 1], ...updates }
      return {
        messagesByAgent: { ...s.messagesByAgent, [agentId]: updated },
      }
    }),

  setActiveChat: (agentId) => set({ activeAgentChatId: agentId }),

  clearMessages: (agentId) =>
    set((s) => ({
      messagesByAgent: { ...s.messagesByAgent, [agentId]: [] },
    })),
}))

// ============================================
// 알림 스토어
// ============================================
interface NotificationStore {
  notifications: Notification[]
  unreadCount: number

  addNotification: (notification: Notification) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  removeNotification: (id: string) => void
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],
  unreadCount: 0,

  addNotification: (notification) =>
    set((s) => ({
      notifications: [notification, ...s.notifications],
      unreadCount: s.unreadCount + 1,
    })),

  markAsRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
      unreadCount: Math.max(0, s.unreadCount - 1),
    })),

  markAllAsRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    })),

  removeNotification: (id) =>
    set((s) => ({
      notifications: s.notifications.filter((n) => n.id !== id),
    })),
}))

// ============================================
// UI 스토어
// ============================================
export type ViewMode = 'dashboard' | 'agents' | 'tasks' | 'chat' | 'reports' | 'settings'
export type SidePanel = 'agent-detail' | 'task-detail' | 'new-agent' | 'new-task' | null

interface UIStore {
  currentView: ViewMode
  sidePanel: SidePanel
  isSidebarCollapsed: boolean

  setView: (view: ViewMode) => void
  setSidePanel: (panel: SidePanel) => void
  toggleSidebar: () => void
}

export const useUIStore = create<UIStore>((set) => ({
  currentView: 'dashboard',
  sidePanel: null,
  isSidebarCollapsed: false,

  setView: (view) => set({ currentView: view, sidePanel: null }),
  setSidePanel: (panel) => set({ sidePanel: panel }),
  toggleSidebar: () => set((s) => ({ isSidebarCollapsed: !s.isSidebarCollapsed })),
}))
