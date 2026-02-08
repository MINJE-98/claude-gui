import React from 'react'
import { FileText, Star } from 'lucide-react'
import { useTaskStore, useAgentStore } from '../../store'

export default function ReportView() {
  const tasks = useTaskStore((s) => s.tasks)
  const agents = useAgentStore((s) => s.agents)

  const completedTasks = tasks.filter((t) => t.report)

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-xl font-bold text-kairo-text flex items-center gap-2">
          <FileText className="w-5 h-5 text-kairo-accent" />
          리포트
        </h1>
        <p className="text-xs text-kairo-text-dim mt-1">에이전트 작업 결과 보고서</p>
      </div>

      {completedTasks.length > 0 ? (
        <div className="space-y-4">
          {completedTasks.map((task) => {
            const agent = agents.find((a) => a.id === task.report?.agentId)
            const report = task.report!

            return (
              <div key={task.id} className="pixel-border rounded-lg bg-kairo-card p-5">
                {/* 리포트 헤더 */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-kairo-text">{task.title}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      {agent && (
                        <span className="text-[10px] text-kairo-text-dim flex items-center gap-1">
                          {agent.avatar} {agent.name}
                        </span>
                      )}
                      <span className="text-[10px] text-kairo-text-dim">
                        {new Date(report.createdAt).toLocaleString('ko-KR')}
                      </span>
                    </div>
                  </div>
                  {report.rating && (
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < report.rating! ? 'text-kairo-gold fill-kairo-gold' : 'text-kairo-text-dim'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* 요약 */}
                <div className="bg-kairo-bg rounded p-3 mb-3">
                  <h4 className="text-[10px] font-bold text-kairo-text-dim uppercase mb-1">요약</h4>
                  <p className="text-xs text-kairo-text whitespace-pre-wrap">{report.summary}</p>
                </div>

                {/* 상세 */}
                {report.details && (
                  <div className="bg-kairo-bg rounded p-3 mb-3">
                    <h4 className="text-[10px] font-bold text-kairo-text-dim uppercase mb-1">상세</h4>
                    <p className="text-xs text-kairo-text whitespace-pre-wrap">{report.details}</p>
                  </div>
                )}

                {/* 통계 */}
                <div className="flex gap-4 text-[10px] text-kairo-text-dim">
                  <span>토큰: {report.tokensUsed.toLocaleString()}</span>
                  <span>소요시간: {(report.duration / 1000).toFixed(1)}s</span>
                  <span>도구 사용: {report.toolsUsed.length}회</span>
                  {report.filesModified.length > 0 && (
                    <span>수정 파일: {report.filesModified.length}개</span>
                  )}
                </div>

                {/* 도구 사용 내역 */}
                {report.toolsUsed.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-kairo-border">
                    <h4 className="text-[10px] font-bold text-kairo-text-dim uppercase mb-2">도구 사용 내역</h4>
                    <div className="space-y-1">
                      {report.toolsUsed.map((tool, i) => (
                        <div key={i} className="flex items-center gap-2 text-[10px]">
                          <span className={`w-1.5 h-1.5 rounded-full ${tool.success ? 'bg-kairo-success' : 'bg-kairo-danger'}`} />
                          <span className="text-kairo-text font-medium">{tool.tool}</span>
                          <span className="text-kairo-text-dim">{(tool.duration / 1000).toFixed(1)}s</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="pixel-border rounded-lg bg-kairo-card p-12 text-center">
          <FileText className="w-12 h-12 text-kairo-text-dim mx-auto mb-4" />
          <p className="text-kairo-text-dim mb-2">아직 리포트가 없습니다</p>
          <p className="text-[10px] text-kairo-text-dim">에이전트가 태스크를 완료하면 여기에 표시됩니다</p>
        </div>
      )}
    </div>
  )
}
