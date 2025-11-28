import React, { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import './App.css'

const API_URL = 'http://localhost:8000'

function App() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setLoading(true)

    // 사용자 메시지 추가
    const newUserMessage = {
      role: 'user',
      content: userMessage,
      sources: []
    }
    setMessages(prev => [...prev, newUserMessage])

    try {
      const response = await axios.post(`${API_URL}/chat`, {
        message: userMessage,
        history: history
      })

      // 응답 메시지 추가
      const assistantMessage = {
        role: 'assistant',
        content: response.data.answer,
        sources: response.data.sources
      }
      setMessages(prev => [...prev, assistantMessage])
      setHistory(response.data.history)

    } catch (error) {
      console.error('Error:', error)
      const errorMessage = {
        role: 'assistant',
        content: '죄송합니다. 현재 시스템 문제로 응답을 생성할 수 없습니다.',
        sources: []
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>AIDAM</h1>
        <p>내부 상담 매뉴얼 기반 실시간 상담 가이드</p>
      </header>

      <div className="messages-container">
        {messages.length === 0 && (
          <div className="welcome-message">
            <p>안녕하세요! AIDAM 상담 가이드입니다.</p>
            <p>고객 발화를 입력하시면 상담 가이드를 제공해드립니다.</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`message ${msg.role === 'user' ? 'message-user' : 'message-assistant'}`}
          >
            <div className="message-content">
              <div className="message-header">
                {msg.role === 'user' ? '👤 고객 발화' : '🤖 AIDAM 가이드'}
              </div>
              <div className="message-text">{msg.content}</div>
              {msg.sources && msg.sources.length > 0 && (
                <div className="message-sources">
                  <div className="sources-title">📚 참고한 메뉴얼</div>
                  {msg.sources.map((source, sourceIdx) => (
                    <div key={sourceIdx} className="source-item">
                      <span className="source-preview">{source.content}</span>
                      {source.page !== 'N/A' && (
                        <span className="source-page">페이지: {source.page}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="message message-assistant">
            <div className="message-content">
              <div className="message-header">🤖 AIDAM 가이드</div>
              <div className="loading-indicator">답변 생성 중...</div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="input-container">
        <textarea
          className="input-field"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="고객 발화를 입력하세요..."
          rows={2}
          disabled={loading}
        />
        <button
          className="send-button"
          onClick={handleSend}
          disabled={loading || !input.trim()}
        >
          전송
        </button>
      </div>
    </div>
  )
}

export default App

