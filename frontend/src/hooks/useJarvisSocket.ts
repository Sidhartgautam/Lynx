// frontend/src/hooks/useJarvisSocket.ts

import { useEffect, useRef, useCallback } from 'react'

interface SocketMessage {
  type: 'stream_start' | 'stream_chunk' | 'stream_end'
  chunk?: string
  message?: {
    id: number
    role: string
    content: string
    created_at: string
  }
}

interface UseJarvisSocketProps {
  conversationId: number | null
  token: string | null
  onStreamStart:  () => void
  onStreamChunk:  (chunk: string) => void
  onStreamEnd:    (message: SocketMessage['message']) => void
}

export function useJarvisSocket({
  conversationId,
  token,
  onStreamStart,
  onStreamChunk,
  onStreamEnd,
}: UseJarvisSocketProps) {
  const socketRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    if (!conversationId || !token) return

    // Close previous socket if switching conversations
    if (socketRef.current) {
      socketRef.current.close()
    }

    const ws = new WebSocket(
      `ws://127.0.0.1:8000/ws/chat/${conversationId}/?token=${token}`
    )

    ws.onmessage = (event) => {
      const data: SocketMessage = JSON.parse(event.data)
      if (data.type === 'stream_start') onStreamStart()
      if (data.type === 'stream_chunk' && data.chunk) onStreamChunk(data.chunk)
      if (data.type === 'stream_end')   onStreamEnd(data.message)
    }

    ws.onerror = (err) => console.error('WebSocket error:', err)

    socketRef.current = ws

    return () => {
      ws.close()
    }
  }, [conversationId, token])

  const sendMessage = useCallback((content: string) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ message: content }))
    }
  }, [])

  return { sendMessage }
}