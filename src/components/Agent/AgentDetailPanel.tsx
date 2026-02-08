import React from 'react'
import { X, MessageSquare, Trash2, Edit3 } from 'lucide-react'
import { useAgentStore, useUIStore } from '../../store'
import type { SkillCategory, PersonalityTrait } from '../../types'

const skillLabels: Record<SkillCategory, string> = {
  coding: '코딩', review: '리뷰', testing: '테스트', architecture: '설계',
  debugging: '디버깅', documentation: '문서화', devops: '데브옵스', research: '리서치',
}

const skillColors: Record<SkillCategory, string> = {
  coding: '#6c5ce7', review: '#74b9ff', testing: '#55efc4', architecture: '#fdcb6e',
  debugging: '#e17055', documentation: '#a29bfe', devops: '#00b894', research: '#fd79a8',
}

const traitLabels: Record<PersonalityTrait, string> = {
  meticulous: '꼼꼼함', creative: '창의적', fast: '빠른 실행', thorough: '철저함',
  collaborative: '협력적', independent: '독립적', cautious: '신중함', bold: '대담함',
}

const commLabels = {
  formal: '공식적', casual: '캐주얼', technical: '기술적', concise: '간결',
}

export default function AgentDetailPanel() {
  const { selectedAgentId, agents, removeAgent, selectAgent } = useAgentStore()
  const { setSidePanel, setView } = useUIStore()
  const agent = agents.find((a) => a.id === selectedAgentId)

  if (!agent) return null

  const expPercent = agent.stats.expToNext > 0
    ? (agent.stats.exp / agent.stats.expToNext) * 100
    : 0

  const handleDelete = () => {
    removeAgent(agent.id)
    setSidePanel(null)
  }

  const handleChat = () => {
    selectAgent(agent.id)
    setView('chat')
    setSidePanel(null)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-kairo-border flex items-center justify-between">
        <h2 className="text-sm font-bold text-kairo-text">에이전트 상세</h2>
        <button onClick={() => setSidePanel(null)} className="p-1 hover:bg-kairo-card rounded">
          <X className="w-4 h-4 text-kairo-text-dim" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* 프로필 */}
        <div className="text-center">
          <span className="text-5xl block mb-2">{agent.avatar}</span>
          <h3 className="text-lg font-bold text-kairo-text">{agent.name}</h3>
          <p className="text-xs text-kairo-text-dim">{agent.role}</p>
          <div className="mt-2">
            <span className="pixel-font text-xs text-kairo-gold">Lv.{agent.stats.level}</span>
          </div>
          <div className="mt-2 mx-8 h-2 bg-kairo-bg rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-kairo-exp to-kairo-accent rounded-full"
              style={{ width: `${expPercent}%` }}
            />
          </div>
          <p className="text-[9px] text-kairo-text-dim mt-1">
            {agent.stats.exp} / {agent.stats.expToNext} EXP
          </p>
        </div>

        {/* 통계 */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: '완료 태스크', value: agent.stats.tasksCompleted },
            { label: '성공률', value: `${agent.stats.successRate}%` },
            { label: '총 토큰', value: agent.stats.totalTokensUsed.toLocaleString() },
            { label: '평균 응답', value: `${(agent.stats.avgResponseTime / 1000).toFixed(1)}s` },
          ].map((stat) => (
            <div key={stat.label} className="bg-kairo-bg rounded p-2 text-center">
              <p className="text-[9px] text-kairo-text-dim">{stat.label}</p>
              <p className="text-sm font-bold text-kairo-text">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* 스킬 */}
        <section>
          <h4 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-2">스킬</h4>
          <div className="space-y-2">
            {agent.skills.sort((a, b) => b.level - a.level).map((skill) => (
              <div key={skill.category} className="flex items-center gap-2">
                <span className="text-[10px] text-kairo-text-dim w-14">{skillLabels[skill.category]}</span>
                <div className="flex-1 h-2 bg-kairo-bg rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full stat-bar"
                    style={{ width: `${skill.level}%`, backgroundColor: skillColors[skill.category] }}
                  />
                </div>
                <span className="text-[10px] text-kairo-text w-6 text-right font-medium">{skill.level}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 성격 */}
        <section>
          <h4 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-2">성격</h4>
          <div className="flex flex-wrap gap-1 mb-2">
            {agent.personality.traits.map((t) => (
              <span key={t} className="text-[10px] px-2 py-0.5 rounded bg-kairo-accent/10 text-kairo-accent border border-kairo-accent/30">
                {traitLabels[t]}
              </span>
            ))}
          </div>
          <div className="text-[10px] text-kairo-text-dim space-y-0.5">
            <p>스타일: {commLabels[agent.personality.communicationStyle]}</p>
            <p>Temperature: {agent.personality.temperature}</p>
          </div>
        </section>

        {/* 룰 */}
        {agent.rules.length > 0 && (
          <section>
            <h4 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-2">룰</h4>
            <div className="space-y-1.5">
              {agent.rules.map((rule) => (
                <div key={rule.id} className="bg-kairo-bg rounded p-2">
                  <span className="text-[10px] font-medium text-kairo-text">{rule.name}</span>
                  <p className="text-[9px] text-kairo-text-dim mt-0.5 line-clamp-2">{rule.prompt}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 모델 정보 */}
        <section>
          <h4 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-2">모델</h4>
          <span className="text-[10px] px-2 py-1 rounded bg-kairo-bg text-kairo-text">{agent.model}</span>
        </section>
      </div>

      {/* 액션 */}
      <div className="p-4 border-t border-kairo-border flex gap-2">
        <button onClick={handleChat} className="flex-1 kairo-btn text-xs rounded flex items-center justify-center gap-1">
          <MessageSquare className="w-3 h-3" /> 채팅
        </button>
        <button
          onClick={handleDelete}
          className="px-3 py-1.5 border border-kairo-danger/50 text-kairo-danger text-xs rounded hover:bg-kairo-danger/10 transition-colors"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  )
}
