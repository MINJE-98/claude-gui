import React from 'react'
import { X, Info, CheckCircle, AlertTriangle, XCircle, FileText } from 'lucide-react'
import { useNotificationStore } from '../../store'

const iconMap = {
  info: <Info className="w-4 h-4 text-kairo-info" />,
  success: <CheckCircle className="w-4 h-4 text-kairo-success" />,
  warning: <AlertTriangle className="w-4 h-4 text-kairo-warning" />,
  error: <XCircle className="w-4 h-4 text-kairo-danger" />,
  report: <FileText className="w-4 h-4 text-kairo-accent" />,
}

export default function NotificationPanel() {
  const { notifications, removeNotification, markAsRead } = useNotificationStore()

  const recentUnread = notifications
    .filter((n) => !n.read)
    .slice(0, 5)

  if (recentUnread.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm">
      {recentUnread.map((notification) => (
        <div
          key={notification.id}
          className="notification-enter pixel-border rounded-lg bg-kairo-card p-3 flex items-start gap-3 shadow-lg"
          onClick={() => markAsRead(notification.id)}
        >
          <div className="shrink-0 mt-0.5">{iconMap[notification.type]}</div>
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-medium text-kairo-text">{notification.title}</h4>
            <p className="text-[10px] text-kairo-text-dim mt-0.5 line-clamp-2">{notification.message}</p>
            <span className="text-[8px] text-kairo-text-dim mt-1 block">
              {new Date(notification.timestamp).toLocaleTimeString('ko-KR')}
            </span>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); removeNotification(notification.id) }}
            className="shrink-0 p-0.5 hover:bg-kairo-bg rounded"
          >
            <X className="w-3 h-3 text-kairo-text-dim" />
          </button>
        </div>
      ))}
    </div>
  )
}
