import React, { useState } from 'react'
import { X, Plus, Trash2 } from 'lucide-react'
import { useAgentStore, useUIStore } from '../../store'
import type { Agent, Skill, SkillCategory, PersonalityTrait, AgentRule } from '../../types'

const skillOptions: { value: SkillCategory; label: string }[] = [
  { value: 'coding', label: '코딩' },
  { value: 'review', label: '코드 리뷰' },
  { value: 'testing', label: '테스트' },
  { value: 'architecture', label: '설계' },
  { value: 'debugging', label: '디버깅' },
  { value: 'documentation', label: '문서화' },
  { value: 'devops', label: '데브옵스' },
  { value: 'research', label: '리서치' },
]

const traitOptions: { value: PersonalityTrait; label: string }[] = [
  { value: 'meticulous', label: '꼼꼼함' },
  { value: 'creative', label: '창의적' },
  { value: 'fast', label: '빠른 실행' },
  { value: 'thorough', label: '철저함' },
  { value: 'collaborative', label: '협력적' },
  { value: 'independent', label: '독립적' },
  { value: 'cautious', label: '신중함' },
  { value: 'bold', label: '대담함' },
]

const avatarOptions = ['🤖', '👨‍💻', '👩‍💻', '🧙‍♂️', '🦊', '🐱', '🦉', '🎯', '⚡', '🔥', '🧠', '💎', '🛡️', '🚀', '🌟', '🎮']
const colorOptions = ['#6c5ce7', '#00b894', '#e17055', '#74b9ff', '#fdcb6e', '#fd79a8', '#55efc4', '#a29bfe']

export default function NewAgentPanel() {
  const { addAgent } = useAgentStore()
  const { setSidePanel } = useUIStore()

  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [avatar, setAvatar] = useState('🤖')
  const [color, setColor] = useState('#6c5ce7')
  const [model, setModel] = useState<Agent['model']>('claude-sonnet-4-5-20250929')
  const [skills, setSkills] = useState<Skill[]>([
    { category: 'coding', level: 50, experience: 0 },
  ])
  const [traits, setTraits] = useState<PersonalityTrait[]>(['meticulous'])
  const [commStyle, setCommStyle] = useState<'formal' | 'casual' | 'technical' | 'concise'>('technical')
  const [temperature, setTemperature] = useState(0.7)
  const [systemPrompt, setSystemPrompt] = useState('')
  const [rules, setRules] = useState<AgentRule[]>([])
  const [newRuleName, setNewRuleName] = useState('')
  const [newRulePrompt, setNewRulePrompt] = useState('')

  const addSkill = () => {
    const usedCategories = skills.map((s) => s.category)
    const available = skillOptions.find((so) => !usedCategories.includes(so.value))
    if (available) {
      setSkills([...skills, { category: available.value, level: 30, experience: 0 }])
    }
  }

  const removeSkill = (idx: number) => {
    setSkills(skills.filter((_, i) => i !== idx))
  }

  const updateSkillLevel = (idx: number, level: number) => {
    setSkills(skills.map((s, i) => (i === idx ? { ...s, level } : s)))
  }

  const updateSkillCategory = (idx: number, category: SkillCategory) => {
    setSkills(skills.map((s, i) => (i === idx ? { ...s, category } : s)))
  }

  const toggleTrait = (trait: PersonalityTrait) => {
    setTraits((prev) =>
      prev.includes(trait) ? prev.filter((t) => t !== trait) : [...prev, trait]
    )
  }

  const addRule = () => {
    if (!newRuleName.trim() || !newRulePrompt.trim()) return
    setRules([...rules, {
      id: crypto.randomUUID(),
      name: newRuleName,
      description: '',
      prompt: newRulePrompt,
      enabled: true,
      priority: rules.length,
    }])
    setNewRuleName('')
    setNewRulePrompt('')
  }

  const handleCreate = () => {
    if (!name.trim()) return

    const agent: Agent = {
      id: crypto.randomUUID(),
      name,
      avatar,
      color,
      role: role || '범용 에이전트',
      status: 'idle',
      skills,
      personality: {
        traits,
        communicationStyle: commStyle,
        temperature,
      },
      rules,
      systemPrompt,
      model,
      stats: {
        tasksCompleted: 0,
        totalTokensUsed: 0,
        avgResponseTime: 0,
        successRate: 100,
        level: 1,
        exp: 0,
        expToNext: 100,
      },
      currentTaskId: null,
      createdAt: new Date().toISOString(),
    }

    addAgent(agent)
    setSidePanel(null)
  }

  return (
    <div className="flex flex-col h-full">
      {/* 패널 헤더 */}
      <div className="p-4 border-b border-kairo-border flex items-center justify-between">
        <h2 className="text-sm font-bold text-kairo-text">새 에이전트 생성</h2>
        <button onClick={() => setSidePanel(null)} className="p-1 hover:bg-kairo-card rounded">
          <X className="w-4 h-4 text-kairo-text-dim" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* 기본 정보 */}
        <section>
          <h3 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-3">기본 정보</h3>

          {/* 아바타 선택 */}
          <div className="mb-3">
            <label className="text-[10px] text-kairo-text-dim block mb-1">아바타</label>
            <div className="flex flex-wrap gap-1.5">
              {avatarOptions.map((a) => (
                <button
                  key={a}
                  onClick={() => setAvatar(a)}
                  className={`w-8 h-8 rounded flex items-center justify-center text-lg transition-all ${
                    avatar === a ? 'bg-kairo-accent/20 ring-2 ring-kairo-accent' : 'bg-kairo-bg hover:bg-kairo-card'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          {/* 색상 선택 */}
          <div className="mb-3">
            <label className="text-[10px] text-kairo-text-dim block mb-1">테마 색상</label>
            <div className="flex gap-1.5">
              {colorOptions.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full transition-all ${
                    color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-kairo-panel' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="에이전트 이름"
            className="w-full bg-kairo-bg border border-kairo-border rounded px-3 py-2 text-sm text-kairo-text placeholder-kairo-text-dim focus:border-kairo-accent focus:outline-none mb-2"
          />
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="역할 (예: 시니어 백엔드 개발자)"
            className="w-full bg-kairo-bg border border-kairo-border rounded px-3 py-2 text-sm text-kairo-text placeholder-kairo-text-dim focus:border-kairo-accent focus:outline-none"
          />
        </section>

        {/* 모델 선택 */}
        <section>
          <h3 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-3">AI 모델</h3>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value as Agent['model'])}
            className="w-full bg-kairo-bg border border-kairo-border rounded px-3 py-2 text-sm text-kairo-text focus:border-kairo-accent focus:outline-none"
          >
            <option value="claude-opus-4-6">Claude Opus 4.6 (최고 성능)</option>
            <option value="claude-sonnet-4-5-20250929">Claude Sonnet 4.5 (균형)</option>
            <option value="claude-haiku-4-5-20251001">Claude Haiku 4.5 (빠른 속도)</option>
          </select>
        </section>

        {/* 스킬 설정 */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider">스킬</h3>
            <button onClick={addSkill} className="text-[10px] text-kairo-accent hover:text-kairo-accent-light flex items-center gap-0.5">
              <Plus className="w-3 h-3" /> 추가
            </button>
          </div>
          <div className="space-y-3">
            {skills.map((skill, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <select
                  value={skill.category}
                  onChange={(e) => updateSkillCategory(idx, e.target.value as SkillCategory)}
                  className="bg-kairo-bg border border-kairo-border rounded px-2 py-1 text-xs text-kairo-text w-20 focus:outline-none"
                >
                  {skillOptions.map((so) => (
                    <option key={so.value} value={so.value}>{so.label}</option>
                  ))}
                </select>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={skill.level}
                  onChange={(e) => updateSkillLevel(idx, Number(e.target.value))}
                  className="flex-1 accent-kairo-accent"
                />
                <span className="text-xs text-kairo-text w-8 text-right">{skill.level}</span>
                <button onClick={() => removeSkill(idx)} className="p-0.5 hover:text-kairo-danger text-kairo-text-dim">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 성격 설정 */}
        <section>
          <h3 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-3">성격 특성</h3>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {traitOptions.map((t) => (
              <button
                key={t.value}
                onClick={() => toggleTrait(t.value)}
                className={`text-[10px] px-2 py-1 rounded border transition-colors ${
                  traits.includes(t.value)
                    ? 'border-kairo-accent bg-kairo-accent/10 text-kairo-accent'
                    : 'border-kairo-border text-kairo-text-dim hover:text-kairo-text'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex gap-2 mb-3">
            <div className="flex-1">
              <label className="text-[10px] text-kairo-text-dim block mb-1">커뮤니케이션 스타일</label>
              <select
                value={commStyle}
                onChange={(e) => setCommStyle(e.target.value as typeof commStyle)}
                className="w-full bg-kairo-bg border border-kairo-border rounded px-2 py-1.5 text-xs text-kairo-text focus:outline-none"
              >
                <option value="formal">공식적</option>
                <option value="casual">캐주얼</option>
                <option value="technical">기술적</option>
                <option value="concise">간결</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="text-[10px] text-kairo-text-dim block mb-1">Temperature: {temperature}</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value))}
                className="w-full accent-kairo-accent mt-1"
              />
            </div>
          </div>
        </section>

        {/* 룰 설정 */}
        <section>
          <h3 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-3">에이전트 룰</h3>
          <div className="space-y-2 mb-3">
            {rules.map((rule, idx) => (
              <div key={rule.id} className="bg-kairo-bg border border-kairo-border rounded p-2 flex items-start justify-between">
                <div>
                  <span className="text-xs font-medium text-kairo-text">{rule.name}</span>
                  <p className="text-[10px] text-kairo-text-dim mt-0.5 line-clamp-2">{rule.prompt}</p>
                </div>
                <button
                  onClick={() => setRules(rules.filter((_, i) => i !== idx))}
                  className="p-0.5 hover:text-kairo-danger text-kairo-text-dim ml-2 shrink-0"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
          <div className="space-y-1.5">
            <input
              value={newRuleName}
              onChange={(e) => setNewRuleName(e.target.value)}
              placeholder="룰 이름"
              className="w-full bg-kairo-bg border border-kairo-border rounded px-2 py-1.5 text-xs text-kairo-text placeholder-kairo-text-dim focus:outline-none"
            />
            <textarea
              value={newRulePrompt}
              onChange={(e) => setNewRulePrompt(e.target.value)}
              placeholder="룰 프롬프트 (시스템 프롬프트에 추가됩니다)"
              rows={2}
              className="w-full bg-kairo-bg border border-kairo-border rounded px-2 py-1.5 text-xs text-kairo-text placeholder-kairo-text-dim focus:outline-none resize-none"
            />
            <button onClick={addRule} className="text-[10px] text-kairo-accent hover:text-kairo-accent-light flex items-center gap-0.5">
              <Plus className="w-3 h-3" /> 룰 추가
            </button>
          </div>
        </section>

        {/* 시스템 프롬프트 */}
        <section>
          <h3 className="text-xs font-bold text-kairo-text-dim uppercase tracking-wider mb-3">시스템 프롬프트</h3>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            placeholder="이 에이전트의 기본 시스템 프롬프트를 입력하세요..."
            rows={4}
            className="w-full bg-kairo-bg border border-kairo-border rounded px-3 py-2 text-xs text-kairo-text placeholder-kairo-text-dim focus:border-kairo-accent focus:outline-none resize-none"
          />
        </section>
      </div>

      {/* 생성 버튼 */}
      <div className="p-4 border-t border-kairo-border">
        <button
          onClick={handleCreate}
          disabled={!name.trim()}
          className="w-full kairo-btn text-sm rounded disabled:opacity-50 disabled:cursor-not-allowed"
        >
          에이전트 생성
        </button>
      </div>
    </div>
  )
}
