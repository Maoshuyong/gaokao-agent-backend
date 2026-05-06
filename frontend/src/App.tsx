import { useState, useEffect, useRef } from 'react'
import axios from 'axios'

const API_BASE = '/api/v1'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  quickReplies?: string[]
}

interface Profile {
  province?: string
  category?: string
  score?: number
  rank?: number
  [key: string]: any
}

function App() {
  const [sessionId, setSessionId] = useState<string>('')
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [profile, setProfile] = useState<Profile>({})
  const [profileCompleteness, setProfileCompleteness] = useState(0)
  const [loading, setLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // 初始化会话
  useEffect(() => {
    initSession()
  }, [])

  // 自动滚动到底部
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const initSession = async () => {
    try {
      const res = await axios.post(`${API_BASE}/chat`, {
        message: '你好'
      })
      setSessionId(res.data.session_id)
      setProfile(res.data.profile || {})
      setProfileCompleteness(res.data.profile_completeness || 0)

      const assistantMsg: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: res.data.reply,
        quickReplies: res.data.quick_replies
      }
      setMessages([assistantMsg])
    } catch (err) {
      console.error('初始化失败:', err)
    }
  }

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return

    // 添加用户消息
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text
    }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await axios.post(`${API_BASE}/chat`, {
        session_id: sessionId,
        message: text
      })

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: res.data.reply,
        quickReplies: res.data.quick_replies
      }
      setMessages(prev => [...prev, assistantMsg])
      setProfile(res.data.profile || {})
      setProfileCompleteness(res.data.profile_completeness || 0)
    } catch (err) {
      console.error('发送失败:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleQuickReply = (text: string) => {
    sendMessage(text)
  }

  const getProfileItems = () => {
    return [
      { key: '省份', value: profile.province, filled: !!profile.province },
      { key: '科类', value: profile.category, filled: !!profile.category },
      { key: '分数', value: profile.score ? `${profile.score}分` : '', filled: !!profile.score },
      { key: '排名', value: profile.rank ? `${profile.rank}名` : '', filled: !!profile.rank }
    ]
  }

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <h1>🎓 高考志愿填报专家</h1>
        <p>AI 智能推荐，冲稳保科学组合</p>
      </div>

      {/* 进度条 */}
      <div className="profile-progress">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${profileCompleteness}%` }}
          />
        </div>
        <div className="profile-items">
          {getProfileItems().map(item => (
            <span
              key={item.key}
              className={`profile-tag ${item.filled ? 'filled' : ''}`}
            >
              {item.key}：{item.value || '待填写'}
            </span>
          ))}
        </div>
      </div>

      {/* 聊天区域 */}
      <div className="chat-area">
        {messages.map(msg => (
          <div key={msg.id} className={`message ${msg.role}`}>
            <div className="bubble">
              {msg.content}
              {msg.quickReplies && msg.quickReplies.length > 0 && (
                <div className="quick-replies">
                  {msg.quickReplies.map((reply, i) => (
                    <button
                      key={i}
                      className="quick-reply"
                      onClick={() => handleQuickReply(reply)}
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* 输入区域 */}
      <div className="input-area">
        <div className="input-container">
          <input
            className="input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && sendMessage(input)}
            placeholder="输入你的问题..."
            disabled={loading}
          />
          <button
            className="send-btn"
            onClick={() => sendMessage(input)}
            disabled={loading}
          >
            {loading ? '...' : '➤'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default App
