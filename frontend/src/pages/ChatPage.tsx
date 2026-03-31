// frontend/src/pages/ChatPage.tsx

import { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '../store/authStore'
import { useJarvisSocket } from '../hooks/useJarvisSocket'
import client from '../api/client'
import ReactMarkdown from 'react-markdown'


interface Message {
  id: number
  role: 'user' | 'jarvis'
  content: string
  created_at: string
}

interface Conversation {
  id: number
  title: string
  messages: Message[]
}

// Browser speech API types
const SpeechRecognition =
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

export default function ChatPage() {
  const [conversations, setConversations]   = useState<Conversation[]>([])
  const [activeConv, setActiveConv]         = useState<Conversation | null>(null)
  const [input, setInput]                   = useState('')
  const [isStreaming, setIsStreaming]        = useState(false)
  const [streamingText, setStreamingText]   = useState('')
  const [isListening, setIsListening]       = useState(false)
  const [isSpeaking, setIsSpeaking]         = useState(false)
  const bottomRef                           = useRef<HTMLDivElement>(null)
  const recognitionRef                      = useRef<any>(null)
  const { user, accessToken, logout }       = useAuthStore()

  // WebSocket hook
  const { sendMessage: wsSend } = useJarvisSocket({
    conversationId: activeConv?.id ?? null,
    token: accessToken,

    onStreamStart: () => {
      setIsStreaming(true)
      setStreamingText('')
    },

    onStreamChunk: (chunk) => {
      setStreamingText(prev => prev + chunk)
    },

    onStreamEnd: (msg) => {
      setIsStreaming(false)
      setStreamingText('')
      if (msg) {
        const jarvisMsg: Message = {
          id:         msg.id,
          role:       'jarvis',
          content:    msg.content,
          created_at: msg.created_at,
        }
        setActiveConv(prev => prev
          ? { ...prev, messages: [...prev.messages, jarvisMsg] }
          : prev
        )
      }
    },
  })

  useEffect(() => { loadConversations() }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConv?.messages, streamingText])

  const loadConversations = async () => {
    const res = await client.get('/chat/')
    setConversations(res.data)
    if (res.data.length > 0) loadConversation(res.data[0].id)
  }

  const loadConversation = async (id: number) => {
    const res = await client.get(`/chat/${id}/`)
    setActiveConv(res.data)
  }

  const newConversation = async () => {
    const res = await client.post('/chat/')
    setConversations(prev => [res.data, ...prev])
    setActiveConv(res.data)
  }

  const sendMessage = () => {
    if (!input.trim() || !activeConv || isStreaming) return
    const content = input.trim()
    setInput('')

    // Optimistically add user message to UI
    const tempMsg: Message = {
      id:         Date.now(),
      role:       'user',
      content,
      created_at: new Date().toISOString(),
    }
    setActiveConv(prev => prev
      ? { ...prev, messages: [...prev.messages, tempMsg] }
      : prev
    )

    // Send over WebSocket
    wsSend(content)

    // Update sidebar title
    setConversations(prev => prev.map(c =>
      c.id === activeConv.id ? { ...c, title: content.slice(0, 40) } : c
    ))
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  // --- Voice input ---
  const toggleListening = () => {
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Try Chrome.')
      return
    }

    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      setInput(transcript)
      setIsListening(false)
    }

    recognition.onerror = () => setIsListening(false)
    recognition.onend   = () => setIsListening(false)

    recognitionRef.current = recognition
    recognition.start()
    setIsListening(true)
  }

  // --- Voice output ---
  const speakText = (text: string) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()                  // stop any ongoing speech

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate   = 1.0
    utterance.pitch  = 0.9                           // slightly deeper for Jarvis feel
    utterance.volume = 1.0

    // Pick a deep male voice if available
    const voices = window.speechSynthesis.getVoices()
    const preferred = voices.find(v =>
      v.name.toLowerCase().includes('male') ||
      v.name.toLowerCase().includes('david') ||
      v.name.toLowerCase().includes('daniel')
    )
    if (preferred) utterance.voice = preferred

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend   = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    window.speechSynthesis.speak(utterance)
  }

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
    }
  }

  return (
    <div className="chat-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <span className="logo">LYNX</span>
          <button className="new-chat-btn" onClick={newConversation}>+ New</button>
        </div>
        <div className="conv-list">
          {conversations.map(c => (
            <div
              key={c.id}
              className={`conv-item ${activeConv?.id === c.id ? 'active' : ''}`}
              onClick={() => loadConversation(c.id)}
            >
              {c.title}
            </div>
          ))}
        </div>
        <div className="sidebar-footer">
          <span className="user-name">{user?.username}</span>
          <button className="logout-btn" onClick={logout}>Logout</button>
        </div>
      </aside>

      {/* Main chat */}
      <main className="chat-main">
        <div className="messages">
          {!activeConv && (
            <div className="empty-state">
              <p>Good day, {user?.username}. Start a new conversation.</p>
            </div>
          )}

          {activeConv?.messages.map(msg => (
            <div key={msg.id} className={`message ${msg.role}`}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <span className="msg-label">{msg.role === 'user' ? 'You' : 'Jarvis'}</span>
                {msg.role === 'jarvis' && (
                  <button
                    onClick={() => speakText(msg.content)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', opacity: 0.6 }}
                    title="Read aloud"
                  >
                    🔊
                  </button>
                )}
              </div>
              <div className={`message-bubble ${msg.role === 'jarvis' ? 'markdown-content' : ''}`}>
                {msg.role === 'jarvis' ? <ReactMarkdown>{msg.content}</ReactMarkdown> : msg.content}
              </div>
            </div>
          ))}

          {/* Streaming bubble — shows tokens as they arrive */}
          {isStreaming && (
            <div className="message jarvis">
              <span className="msg-label">Jarvis</span>
              <div className="message-bubble markdown-content streaming">
                <ReactMarkdown>{streamingText + '▋'}</ReactMarkdown>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input bar with voice button */}
        <div className="input-bar">
          <button
            className={`voice-btn ${isListening ? 'listening' : ''}`}
            onClick={toggleListening}
            title={isListening ? 'Stop listening' : 'Speak to Jarvis'}
          >
            {isListening ? '⏹' : '🎤'}
          </button>
          {isSpeaking && (
            <button
              className="voice-btn"
              onClick={stopSpeaking}
              title="Stop speaking"
            >
              🔇
            </button>
          )}
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={isListening ? 'Listening...' : 'Ask Jarvis anything...'}
            rows={1}
            disabled={!activeConv || isStreaming}
          />
          <button
            className="send-btn"
            onClick={sendMessage}
            disabled={!input.trim() || !activeConv || isStreaming}
          >
            Send
          </button>
        </div>
      </main>
    </div>
  )
}