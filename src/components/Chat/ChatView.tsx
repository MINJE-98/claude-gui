import React, { useState, useRef, useEffect } from 'react'
import { Send, Square, MessageSquare, RotateCcw, Terminal } from 'lucide-react'
import { useAgentStore, useChatStore } from '../../store'
import type { ChatMessage, ToolUsage } from '../../types'
import MessageBubble from './MessageBubble'

export default function ChatView() {
  const agents = useAgentStore((s) => s.agents)
  const { selectedAgentId, selectAgent } = useAgentStore()
  const { messagesByAgent, addMessage, updateLastMessage, updateLastMessageMeta, clearMessages } = useChatStore()
  const { setAgentStatus } = useAgentStore()

  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [activeTools, setActiveTools] = useState<string[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const activeAgent = agents.find((a) => a.id === selectedAgentId)
  const messages = selectedAgentId ? (messagesByAgent[selectedAgentId] || []) : []

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const buildSystemPrompt = () => {
    if (!activeAgent) return ''
    const parts = [activeAgent.systemPrompt]

    const traitText = activeAgent.personality.traits.join(', ')
    parts.push(`Your personality traits: ${traitText}`)
    parts.push(`Communication style: ${activeAgent.personality.communicationStyle}`)

    activeAgent.rules
      .filter((r) => r.enabled)
      .sort((a, b) => b.priority - a.priority)
      .forEach((rule) => {
        parts.push(`[Rule: ${rule.name}] ${rule.prompt}`)
      })

    return parts.filter(Boolean).join('\n\n')
  }

  const handleAbort = async () => {
    // HTTP 요청 중단
    abortControllerRef.current?.abort()

    // 서버에 프로세스 중단 요청
    if (selectedAgentId) {
      try {
        await fetch(`/api/chat/${selectedAgentId}/abort`, { method: 'POST' })
      } catch {}
    }

    setIsStreaming(false)
    setActiveTools([])
    if (selectedAgentId) {
      setAgentStatus(selectedAgentId, 'idle')
    }
  }

  const handleSend = async () => {
    if (!input.trim() || !selectedAgentId || !activeAgent || isStreaming) return

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
      agentId: selectedAgentId,
      timestamp: new Date().toISOString(),
    }

    addMessage(selectedAgentId, userMessage)
    setInput('')
    setIsStreaming(true)
    setActiveTools([])
    setAgentStatus(selectedAgentId, 'working')

    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      agentId: selectedAgentId,
      timestamp: new Date().toISOString(),
      isStreaming: true,
      toolCalls: [],
    }
    addMessage(selectedAgentId, assistantMessage)

    const abortController = new AbortController()
    abortControllerRef.current = abortController

    try {
      const response = await fetch(`/api/chat/${selectedAgentId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input.trim(),
          systemPrompt: buildSystemPrompt(),
          model: activeAgent.model,
        }),
        signal: abortController.signal,
      })

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullContent = ''
      const toolCalls: ToolUsage[] = []

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split('\n\n').filter(Boolean)

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6))

                switch (data.type) {
                  case 'text':
                    fullContent += data.content
                    updateLastMessage(selectedAgentId, fullContent)
                    break

                  case 'tool_use':
                    setActiveTools((prev) => [...prev, data.toolName])
                    toolCalls.push({
                      tool: data.toolName,
                      input: data.toolInput || '',
                      output: '',
                      duration: 0,
                      success: true,
                      timestamp: new Date().toISOString(),
                    })
                    break

                  case 'tool_result':
                    setActiveTools((prev) => prev.slice(1))
                    // 마지막 tool call의 output 업데이트
                    if (toolCalls.length > 0) {
                      const lastTool = toolCalls[toolCalls.length - 1]
                      lastTool.output = data.content || ''
                      lastTool.success = !data.isError
                    }
                    break

                  case 'done':
                    // 최종 결과와 도구 사용 기록을 메시지에 반영
                    if (toolCalls.length > 0) {
                      updateLastMessageMeta(selectedAgentId, {
                        toolCalls: toolCalls.map((tc) => ({ ...tc })),
                        isStreaming: false,
                      })
                    }
                    break

                  case 'error':
                    fullContent += `\n\n**오류:** ${data.content}`
                    updateLastMessage(selectedAgentId, fullContent)
                    break
                }
              } catch {}
            }
          }
        }
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        updateLastMessage(selectedAgentId, `오류가 발생했습니다: ${error}`)
      }
    } finally {
      setIsStreaming(false)
      setActiveTools([])
      abortControllerRef.current = null
      if (selectedAgentId) {
        setAgentStatus(selectedAgentId, 'idle')
      }
    }
  }

  const handleClearChat = async () => {
    if (!selectedAgentId) return
    clearMessages(selectedAgentId)
    // 서버 세션도 초기화
    try {
      await fetch(`/api/chat/${selectedAgentId}`, { method: 'DELETE' })
    } catch {}
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex h-full">
      {/* 에이전트 목록 사이드 */}
      <div className="w-56 border-r border-kairo-border bg-kairo-panel flex flex-col">
        <div className="p-3 border-b border-kairo-border">
          <h3 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider">대화 목록</h3>
        </div>
        <div className="flex-1 overflow-y-auto">
          {agents.map((agent) => {
            const agentMessages = messagesByAgent[agent.id] || []
            const lastMsg = agentMessages[agentMessages.length - 1]
            return (
              <button
                key={agent.id}
                onClick={() => selectAgent(agent.id)}
                className={`w-full text-left p-3 border-b border-kairo-border/50 transition-colors ${
                  selectedAgentId === agent.id
                    ? 'bg-kairo-accent/10 border-l-2 border-l-kairo-accent'
                    : 'hover:bg-kairo-card/30'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{agent.avatar}</span>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-medium text-kairo-text block truncate">{agent.name}</span>
                    {lastMsg && (
                      <span className="text-[9px] text-kairo-text-dim truncate block">
                        {lastMsg.content.slice(0, 30)}...
                      </span>
                    )}
                  </div>
                  {agentMessages.length > 0 && (
                    <span className="text-[8px] text-kairo-text-dim bg-kairo-bg px-1.5 py-0.5 rounded">
                      {agentMessages.length}
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* 채팅 영역 */}
      <div className="flex-1 flex flex-col">
        {activeAgent ? (
          <>
            {/* 채팅 헤더 */}
            <div className="h-12 border-b border-kairo-border flex items-center justify-between px-4">
              <div className="flex items-center gap-2">
                <span className="text-lg">{activeAgent.avatar}</span>
                <div>
                  <span className="text-sm font-medium text-kairo-text">{activeAgent.name}</span>
                  <span className="text-[10px] text-kairo-text-dim ml-2">{activeAgent.role}</span>
                </div>
                <span className="pixel-font text-[8px] text-kairo-gold ml-2">
                  Lv.{activeAgent.stats.level}
                </span>
                <span className="text-[8px] text-kairo-text-dim ml-2 bg-kairo-bg px-1.5 py-0.5 rounded flex items-center gap-1">
                  <Terminal className="w-2.5 h-2.5" />
                  Claude Code
                </span>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={handleClearChat}
                  className="p-1.5 hover:bg-kairo-card rounded transition-colors"
                  title="대화 초기화 (세션 삭제)"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-kairo-text-dim" />
                </button>
              </div>
            </div>

            {/* 도구 사용 알림 바 */}
            {activeTools.length > 0 && (
              <div className="px-4 py-1.5 bg-kairo-accent/5 border-b border-kairo-border flex items-center gap-2">
                <Terminal className="w-3 h-3 text-kairo-accent" />
                <span className="text-[10px] text-kairo-accent working-pulse">
                  도구 실행 중: {activeTools[0]}
                </span>
              </div>
            )}

            {/* 메시지 영역 */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <span className="text-5xl mb-4">{activeAgent.avatar}</span>
                  <h3 className="text-sm font-medium text-kairo-text mb-1">
                    {activeAgent.name}과(와) 대화를 시작하세요
                  </h3>
                  <p className="text-[10px] text-kairo-text-dim max-w-xs">
                    이 에이전트는 {activeAgent.role} 역할을 수행합니다.
                    <br />모델: {activeAgent.model}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5 text-[9px] text-kairo-accent bg-kairo-accent/5 px-3 py-1.5 rounded">
                    <Terminal className="w-3 h-3" />
                    Claude Code CLI 기반 - 도구 사용 가능
                  </div>
                </div>
              )}
              {messages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  agentAvatar={activeAgent.avatar}
                  agentName={activeAgent.name}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* 입력 영역 */}
            <div className="p-4 border-t border-kairo-border">
              <div className="flex gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`${activeAgent.name}에게 메시지 보내기...`}
                  rows={2}
                  disabled={isStreaming}
                  className="flex-1 bg-kairo-bg border border-kairo-border rounded-lg px-4 py-2.5 text-sm text-kairo-text placeholder-kairo-text-dim focus:border-kairo-accent focus:outline-none resize-none disabled:opacity-50"
                />
                {isStreaming ? (
                  <button
                    onClick={handleAbort}
                    className="px-4 bg-kairo-danger/20 border border-kairo-danger/50 text-kairo-danger rounded-lg hover:bg-kairo-danger/30 transition-colors self-end"
                    title="응답 중단"
                  >
                    <Square className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="kairo-btn rounded-lg px-4 disabled:opacity-50 disabled:cursor-not-allowed self-end"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                )}
              </div>
              {isStreaming && (
                <p className="text-[10px] text-kairo-accent mt-1 working-pulse">
                  {activeTools.length > 0
                    ? `${activeAgent.name}이(가) ${activeTools[0]} 도구 실행 중...`
                    : `${activeAgent.name}이(가) 응답 중...`
                  }
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <MessageSquare className="w-12 h-12 text-kairo-text-dim mb-4" />
            <h3 className="text-sm text-kairo-text mb-1">에이전트를 선택하세요</h3>
            <p className="text-[10px] text-kairo-text-dim">
              왼쪽 목록에서 대화할 에이전트를 선택하세요
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
