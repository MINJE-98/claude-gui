import express from 'express'
import cors from 'cors'
import Anthropic from '@anthropic-ai/sdk'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// Claude 클라이언트 (API 키는 환경변수에서)
const anthropic = new Anthropic()

// --- 에이전트별 대화 기록 저장 (인메모리) ---
const conversationHistory: Record<string, Array<{ role: string; content: string }>> = {}

// --- 에이전트에게 메시지 보내기 (스트리밍) ---
app.post('/api/chat/:agentId', async (req, res) => {
  const { agentId } = req.params
  const { message, systemPrompt, model } = req.body

  if (!conversationHistory[agentId]) {
    conversationHistory[agentId] = []
  }

  conversationHistory[agentId].push({ role: 'user', content: message })

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  try {
    const stream = anthropic.messages.stream({
      model: model || 'claude-sonnet-4-5-20250929',
      max_tokens: 8192,
      system: systemPrompt || 'You are a helpful assistant.',
      messages: conversationHistory[agentId].map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    })

    let fullResponse = ''

    stream.on('text', (text) => {
      fullResponse += text
      res.write(`data: ${JSON.stringify({ type: 'text', content: text })}\n\n`)
    })

    stream.on('end', () => {
      conversationHistory[agentId].push({ role: 'assistant', content: fullResponse })
      res.write(`data: ${JSON.stringify({ type: 'done', content: '' })}\n\n`)
      res.end()
    })

    stream.on('error', (error) => {
      res.write(`data: ${JSON.stringify({ type: 'error', content: String(error) })}\n\n`)
      res.end()
    })
  } catch (error) {
    res.write(`data: ${JSON.stringify({ type: 'error', content: String(error) })}\n\n`)
    res.end()
  }
})

// --- 에이전트에게 태스크 수행 요청 ---
app.post('/api/task/execute', async (req, res) => {
  const { agentId, taskDescription, systemPrompt, model, tools } = req.body

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  try {
    const stream = anthropic.messages.stream({
      model: model || 'claude-sonnet-4-5-20250929',
      max_tokens: 8192,
      system: systemPrompt || 'You are a task execution agent. Complete the given task thoroughly.',
      messages: [{ role: 'user', content: taskDescription }],
    })

    let fullResponse = ''

    stream.on('text', (text) => {
      fullResponse += text
      res.write(`data: ${JSON.stringify({ type: 'text', content: text })}\n\n`)
    })

    stream.on('end', () => {
      res.write(`data: ${JSON.stringify({ type: 'done', content: fullResponse })}\n\n`)
      res.end()
    })

    stream.on('error', (error) => {
      res.write(`data: ${JSON.stringify({ type: 'error', content: String(error) })}\n\n`)
      res.end()
    })
  } catch (error) {
    res.write(`data: ${JSON.stringify({ type: 'error', content: String(error) })}\n\n`)
    res.end()
  }
})

// --- 대화 기록 초기화 ---
app.delete('/api/chat/:agentId', (_req, res) => {
  const { agentId } = _req.params
  conversationHistory[agentId] = []
  res.json({ success: true })
})

// --- 헬스 체크 ---
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`🚀 Claude Swarm Server running on http://localhost:${PORT}`)
})
