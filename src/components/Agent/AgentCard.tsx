import React from 'react'
import type { Agent, SkillCategory } from '../../types'
import { useAgentStore, useUIStore } from '../../store'

const skillLabels: Record<SkillCategory, string> = {
  coding: '코딩',
  review: '리뷰',
  testing: '테스트',
  architecture: '설계',
  debugging: '디버깅',
  documentation: '문서화',
  devops: '데브옵스',
  research: '리서치',
}

const skillColors: Record<SkillCategory, string> = {
  coding: '#6c5ce7',
  review: '#74b9ff',
  testing: '#55efc4',
  architecture: '#fdcb6e',
  debugging: '#e17055',
  documentation: '#a29bfe',
  devops: '#00b894',
  research: '#fd79a8',
}

const statusConfig = {
  idle: { label: '대기', color: 'bg-kairo-success', textColor: 'text-kairo-success' },
  working: { label: '작업중', color: 'bg-kairo-warning', textColor: 'text-kairo-warning' },
  reporting: { label: '보고중', color: 'bg-kairo-info', textColor: 'text-kairo-info' },
  error: { label: '오류', color: 'bg-kairo-danger', textColor: 'text-kairo-danger' },
  offline: { label: '오프라인', color: 'bg-kairo-text-dim', textColor: 'text-kairo-text-dim' },
}

interface AgentCardProps {
  agent: Agent
  compact?: boolean
}

export default function AgentCard({ agent, compact }: AgentCardProps) {
  const { selectAgent } = useAgentStore()
  const { setSidePanel, setView } = useUIStore()
  const status = statusConfig[agent.status]

  const topSkills = [...agent.skills]
    .sort((a, b) => b.level - a.level)
    .slice(0, compact ? 3 : 5)

  const handleClick = () => {
    selectAgent(agent.id)
    setSidePanel('agent-detail')
  }

  const handleChat = (e: React.MouseEvent) => {
    e.stopPropagation()
    selectAgent(agent.id)
    setView('chat')
  }

  const expPercent = agent.stats.expToNext > 0
    ? (agent.stats.exp / agent.stats.expToNext) * 100
    : 0

  return (
    <div
      onClick={handleClick}
      className={`agent-card pixel-border rounded-lg bg-kairo-card cursor-pointer ${
        agent.status === 'working' ? 'pixel-border-accent' : ''
      }`}
    >
      <div className="p-4">
        {/* 헤더: 아바타 + 이름 + 상태 */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <span className="text-3xl">{agent.avatar}</span>
              <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-kairo-card ${status.color} ${
                agent.status === 'working' ? 'working-pulse' : ''
              }`} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-kairo-text">{agent.name}</h3>
              <p className="text-[10px] text-kairo-text-dim">{agent.role}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className={`text-[9px] font-medium ${status.textColor}`}>
              {status.label}
            </span>
          </div>
        </div>

        {/* 레벨 & 경험치 바 */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="pixel-font text-[8px] text-kairo-gold">
              Lv.{agent.stats.level}
            </span>
            <span className="text-[9px] text-kairo-text-dim">
              {agent.stats.exp}/{agent.stats.expToNext} EXP
            </span>
          </div>
          <div className="h-1.5 bg-kairo-bg rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-kairo-exp to-kairo-accent rounded-full stat-bar"
              style={{ width: `${expPercent}%` }}
            />
          </div>
        </div>

        {/* 스킬 바 */}
        <div className="space-y-1.5">
          {topSkills.map((skill) => (
            <div key={skill.category} className="flex items-center gap-2">
              <span className="text-[9px] text-kairo-text-dim w-12 truncate">
                {skillLabels[skill.category]}
              </span>
              <div className="flex-1 h-1.5 bg-kairo-bg rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full stat-bar"
                  style={{
                    width: `${skill.level}%`,
                    backgroundColor: skillColors[skill.category],
                  }}
                />
              </div>
              <span className="text-[9px] text-kairo-text-dim w-6 text-right">
                {skill.level}
              </span>
            </div>
          ))}
        </div>

        {/* 하단 통계 */}
        {!compact && (
          <div className="mt-3 pt-3 border-t border-kairo-border flex items-center justify-between">
            <div className="flex gap-3 text-[9px] text-kairo-text-dim">
              <span>완료 {agent.stats.tasksCompleted}건</span>
              <span>성공률 {agent.stats.successRate}%</span>
            </div>
            <button
              onClick={handleChat}
              className="text-[10px] text-kairo-accent hover:text-kairo-accent-light transition-colors"
            >
              채팅 →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
