import React from 'react'
import type { ChatMessage } from '../../types'

interface MessageBubbleProps {
  message: ChatMessage
  agentAvatar: string
  agentName: string
}

export default function MessageBubble({ message, agentAvatar, agentName }: MessageBubbleProps) {
  const isUser = message.role === 'user'
  const time = new Date(message.timestamp).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* 아바타 */}
      <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm ${
        isUser ? 'bg-kairo-accent/20' : 'bg-kairo-card'
      }`}>
        {isUser ? '👤' : agentAvatar}
      </div>

      {/* 메시지 */}
      <div className={`max-w-[70%] ${isUser ? 'text-right' : ''}`}>
        <div className="flex items-center gap-2 mb-1">
          <span className={`text-[10px] font-medium ${isUser ? 'text-kairo-accent' : 'text-kairo-text'}`}>
            {isUser ? '나' : agentName}
          </span>
          <span className="text-[9px] text-kairo-text-dim">{time}</span>
        </div>
        <div className={`rounded-lg px-3 py-2 text-sm leading-relaxed ${
          isUser
            ? 'bg-kairo-accent/20 text-kairo-text'
            : 'bg-kairo-card text-kairo-text pixel-border'
        } ${message.isStreaming && !message.content ? 'streaming-cursor' : ''}`}>
          {message.content ? (
            <div className="whitespace-pre-wrap break-words">
              {message.content}
              {message.isStreaming && <span className="streaming-cursor" />}
            </div>
          ) : message.isStreaming ? (
            <span className="text-kairo-text-dim text-xs">생각 중...</span>
          ) : null}
        </div>

        {/* 도구 호출 표시 */}
        {message.toolCalls && message.toolCalls.length > 0 && (
          <div className="mt-2 space-y-1">
            {message.toolCalls.map((tc, i) => (
              <div key={i} className="text-[10px] bg-kairo-bg rounded px-2 py-1 border border-kairo-border">
                <span className={`font-medium ${tc.success ? 'text-kairo-success' : 'text-kairo-danger'}`}>
                  {tc.tool}
                </span>
                <span className="text-kairo-text-dim ml-2">
                  {(tc.duration / 1000).toFixed(1)}s
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
