import express from 'express'
import cors from 'cors'
import { spawn, type ChildProcess } from 'child_process'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// --- 에이전트별 세션 ID 관리 (Claude Code 세션 유지용) ---
const agentSessions: Record<string, string> = {}

// --- 활성 프로세스 관리 ---
const activeProcesses: Record<string, ChildProcess> = {}

// --- Claude Code CLI 헬퍼 ---
function spawnClaude(args: string[]): ChildProcess {
  return spawn('claude', args, {
    env: { ...process.env },
    stdio: ['pipe', 'pipe', 'pipe'],
  })
}

// --- 인증 상태 확인 ---
app.get('/api/auth/status', async (_req, res) => {
  try {
    const proc = spawnClaude(['auth', 'status'])
    let stdout = ''
    let stderr = ''

    proc.stdout?.on('data', (data) => { stdout += data.toString() })
    proc.stderr?.on('data', (data) => { stderr += data.toString() })

    proc.on('close', (code) => {
      const output = stdout + stderr
      const isAuthenticated = code === 0 && !output.toLowerCase().includes('not logged in')

      res.json({
        authenticated: isAuthenticated,
        message: output.trim(),
        method: output.includes('OAuth') ? 'oauth' : output.includes('API') ? 'api-key' : 'unknown',
      })
    })

    proc.on('error', (error) => {
      res.json({
        authenticated: false,
        message: `Claude Code CLI를 찾을 수 없습니다: ${error.message}`,
        method: 'none',
      })
    })
  } catch (error) {
    res.status(500).json({
      authenticated: false,
      message: String(error),
      method: 'none',
    })
  }
})

// --- 에이전트에게 메시지 보내기 (Claude Code CLI 스트리밍) ---
app.post('/api/chat/:agentId', async (req, res) => {
  const { agentId } = req.params
  const { message, systemPrompt, model } = req.body

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  try {
    const args: string[] = [
      '-p', message,
      '--output-format', 'stream-json',
    ]

    // 모델 지정
    if (model) {
      args.push('--model', model)
    }

    // 시스템 프롬프트
    if (systemPrompt) {
      args.push('--system-prompt', systemPrompt)
    }

    // 기존 세션 이어가기
    if (agentSessions[agentId]) {
      args.push('--session-id', agentSessions[agentId])
      args.push('--continue')
    }

    const proc = spawnClaude(args)
    activeProcesses[agentId] = proc

    let buffer = ''
    let fullResult = ''

    proc.stdout?.on('data', (data) => {
      buffer += data.toString()
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (!line.trim()) continue

        try {
          const event = JSON.parse(line)

          switch (event.type) {
            case 'system': {
              // 세션 초기화 - session_id 저장
              if (event.session_id) {
                agentSessions[agentId] = event.session_id
              }
              res.write(`data: ${JSON.stringify({
                type: 'system',
                subtype: event.subtype,
                sessionId: event.session_id,
              })}\n\n`)
              break
            }

            case 'assistant': {
              // 어시스턴트 메시지 (텍스트 또는 도구 사용)
              const msg = event.message
              if (msg?.content) {
                for (const block of msg.content) {
                  if (block.type === 'text') {
                    fullResult += block.text
                    res.write(`data: ${JSON.stringify({
                      type: 'text',
                      content: block.text,
                    })}\n\n`)
                  } else if (block.type === 'tool_use') {
                    res.write(`data: ${JSON.stringify({
                      type: 'tool_use',
                      toolName: block.name,
                      toolInput: JSON.stringify(block.input),
                      toolUseId: block.id,
                    })}\n\n`)
                  }
                }
              }
              // 세션 ID 갱신
              if (event.session_id) {
                agentSessions[agentId] = event.session_id
              }
              break
            }

            case 'tool': {
              // 도구 실행 결과
              res.write(`data: ${JSON.stringify({
                type: 'tool_result',
                toolUseId: event.tool_use_id,
                content: typeof event.content === 'string'
                  ? event.content
                  : JSON.stringify(event.content),
              })}\n\n`)
              break
            }

            case 'result': {
              // 최종 결과
              if (event.session_id) {
                agentSessions[agentId] = event.session_id
              }
              res.write(`data: ${JSON.stringify({
                type: 'done',
                content: event.result || fullResult,
                costUsd: event.cost_usd,
                durationMs: event.duration_ms,
                numTurns: event.num_turns,
                sessionId: event.session_id,
                isError: event.is_error || false,
              })}\n\n`)
              break
            }
          }
        } catch {
          // JSON 파싱 실패 시 무시 (불완전한 라인)
        }
      }
    })

    proc.stderr?.on('data', (data) => {
      const errMsg = data.toString()
      // stderr에 중요한 에러 메시지가 있을 수 있음
      if (errMsg.includes('error') || errMsg.includes('Error')) {
        res.write(`data: ${JSON.stringify({
          type: 'error',
          content: errMsg.trim(),
        })}\n\n`)
      }
    })

    proc.on('close', (code) => {
      delete activeProcesses[agentId]
      if (code !== 0 && code !== null) {
        res.write(`data: ${JSON.stringify({
          type: 'error',
          content: `Claude Code 프로세스가 종료됨 (코드: ${code})`,
        })}\n\n`)
      }
      // 아직 done 이벤트가 보내지지 않았다면 보내기
      res.write(`data: ${JSON.stringify({ type: 'stream_end' })}\n\n`)
      res.end()
    })

    proc.on('error', (error) => {
      delete activeProcesses[agentId]
      res.write(`data: ${JSON.stringify({
        type: 'error',
        content: `Claude Code 실행 실패: ${error.message}`,
      })}\n\n`)
      res.end()
    })

    // 클라이언트 연결 끊김 처리
    req.on('close', () => {
      if (activeProcesses[agentId]) {
        activeProcesses[agentId].kill('SIGTERM')
        delete activeProcesses[agentId]
      }
    })
  } catch (error) {
    res.write(`data: ${JSON.stringify({
      type: 'error',
      content: String(error),
    })}\n\n`)
    res.end()
  }
})

// --- 에이전트에게 태스크 수행 요청 (Claude Code의 도구 사용 활성화) ---
app.post('/api/task/execute', async (req, res) => {
  const { agentId, taskDescription, systemPrompt, model, maxTurns } = req.body

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  try {
    const args: string[] = [
      '-p', taskDescription,
      '--output-format', 'stream-json',
    ]

    if (model) {
      args.push('--model', model)
    }

    if (systemPrompt) {
      args.push('--system-prompt', systemPrompt)
    }

    // 태스크는 에이전트 도구를 활용하므로 max-turns 설정
    if (maxTurns) {
      args.push('--max-turns', String(maxTurns))
    }

    const proc = spawnClaude(args)
    const processId = `task-${agentId}-${Date.now()}`
    activeProcesses[processId] = proc

    let fullResult = ''
    let buffer = ''
    const toolUsages: Array<{ tool: string; input: string; output: string; duration: number; success: boolean }> = []
    let currentToolUse: { id: string; name: string; input: string; startTime: number } | null = null

    proc.stdout?.on('data', (data) => {
      buffer += data.toString()
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (!line.trim()) continue

        try {
          const event = JSON.parse(line)

          switch (event.type) {
            case 'system': {
              res.write(`data: ${JSON.stringify({
                type: 'system',
                subtype: event.subtype,
              })}\n\n`)
              break
            }

            case 'assistant': {
              const msg = event.message
              if (msg?.content) {
                for (const block of msg.content) {
                  if (block.type === 'text') {
                    fullResult += block.text
                    res.write(`data: ${JSON.stringify({
                      type: 'text',
                      content: block.text,
                    })}\n\n`)
                  } else if (block.type === 'tool_use') {
                    currentToolUse = {
                      id: block.id,
                      name: block.name,
                      input: JSON.stringify(block.input),
                      startTime: Date.now(),
                    }
                    res.write(`data: ${JSON.stringify({
                      type: 'tool_use',
                      toolName: block.name,
                      toolInput: JSON.stringify(block.input),
                      toolUseId: block.id,
                    })}\n\n`)
                  }
                }
              }
              break
            }

            case 'tool': {
              const toolOutput = typeof event.content === 'string'
                ? event.content
                : JSON.stringify(event.content)

              if (currentToolUse && event.tool_use_id === currentToolUse.id) {
                toolUsages.push({
                  tool: currentToolUse.name,
                  input: currentToolUse.input,
                  output: toolOutput.slice(0, 500),
                  duration: Date.now() - currentToolUse.startTime,
                  success: !event.is_error,
                })
                currentToolUse = null
              }

              res.write(`data: ${JSON.stringify({
                type: 'tool_result',
                toolUseId: event.tool_use_id,
                content: toolOutput.slice(0, 1000),
                isError: event.is_error || false,
              })}\n\n`)
              break
            }

            case 'result': {
              res.write(`data: ${JSON.stringify({
                type: 'done',
                content: event.result || fullResult,
                costUsd: event.cost_usd,
                durationMs: event.duration_ms,
                numTurns: event.num_turns,
                isError: event.is_error || false,
                toolUsages,
              })}\n\n`)
              break
            }
          }
        } catch {
          // JSON 파싱 실패
        }
      }
    })

    proc.stderr?.on('data', (data) => {
      const errMsg = data.toString()
      if (errMsg.includes('error') || errMsg.includes('Error')) {
        res.write(`data: ${JSON.stringify({
          type: 'error',
          content: errMsg.trim(),
        })}\n\n`)
      }
    })

    proc.on('close', () => {
      delete activeProcesses[processId]
      res.write(`data: ${JSON.stringify({ type: 'stream_end' })}\n\n`)
      res.end()
    })

    proc.on('error', (error) => {
      delete activeProcesses[processId]
      res.write(`data: ${JSON.stringify({
        type: 'error',
        content: `Claude Code 실행 실패: ${error.message}`,
      })}\n\n`)
      res.end()
    })

    req.on('close', () => {
      if (activeProcesses[processId]) {
        activeProcesses[processId].kill('SIGTERM')
        delete activeProcesses[processId]
      }
    })
  } catch (error) {
    res.write(`data: ${JSON.stringify({
      type: 'error',
      content: String(error),
    })}\n\n`)
    res.end()
  }
})

// --- 대화 기록 초기화 (세션 삭제) ---
app.delete('/api/chat/:agentId', (_req, res) => {
  const { agentId } = _req.params
  // 세션 ID 삭제 -> 다음 대화에서 새 세션 시작
  delete agentSessions[agentId]

  // 진행중인 프로세스 종료
  if (activeProcesses[agentId]) {
    activeProcesses[agentId].kill('SIGTERM')
    delete activeProcesses[agentId]
  }

  res.json({ success: true })
})

// --- 진행중인 프로세스 중단 ---
app.post('/api/chat/:agentId/abort', (_req, res) => {
  const { agentId } = _req.params

  if (activeProcesses[agentId]) {
    activeProcesses[agentId].kill('SIGTERM')
    delete activeProcesses[agentId]
    res.json({ success: true, message: '프로세스가 중단되었습니다.' })
  } else {
    res.json({ success: false, message: '실행 중인 프로세스가 없습니다.' })
  }
})

// --- 에이전트 세션 정보 조회 ---
app.get('/api/session/:agentId', (_req, res) => {
  const { agentId } = _req.params
  res.json({
    agentId,
    sessionId: agentSessions[agentId] || null,
    hasActiveProcess: !!activeProcesses[agentId],
  })
})

// --- 헬스 체크 ---
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    backend: 'claude-code-cli',
    activeSessions: Object.keys(agentSessions).length,
    activeProcesses: Object.keys(activeProcesses).length,
  })
})

app.listen(PORT, () => {
  console.log(`Claude Swarm Server (Claude Code Wrapper) running on http://localhost:${PORT}`)
  console.log(`Backend: Claude Code CLI`)
})
