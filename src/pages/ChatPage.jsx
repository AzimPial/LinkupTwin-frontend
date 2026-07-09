import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  getInboxes,
  createInbox,
  getMessages,
  sendMessage,
  markRead,
  toggleAI,
} from '../api/chat'
import { Send } from 'lucide-react'
import ChatSidebar from '../components/chat/ChatSidebar'
import ChatHeader from '../components/chat/ChatHeader'
import MessageList from '../components/chat/MessageList'
import MessageInput from '../components/chat/MessageInput'

export default function ChatPage() {
  const { user } = useAuth()
  const { inboxId } = useParams()
  const navigate = useNavigate()
  const [inboxes, setInboxes] = useState([])
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [activeInbox, setActiveInbox] = useState(null)
  const activeInboxRef = useRef(null)
  const wsRef = useRef(null)
  const inboxIdRef = useRef(inboxId)

  useEffect(() => {
    getInboxes().then((res) => {
      const data = res.data?.results || res.data || []
      const withReset = inboxId
        ? data.map((i) => String(i.id) === String(inboxId) ? { ...i, unread_count: 0 } : i)
        : data
      setInboxes(withReset)
      if (inboxId) {
        const found = withReset.find((i) => String(i.id) === String(inboxId))
        setActiveInbox(found)
        activeInboxRef.current = found
      }
      setLoading(false)
    })
  }, [inboxId])

  useEffect(() => {
    inboxIdRef.current = inboxId
  }, [inboxId])

  useEffect(() => {
    if (!inboxId) return
    getMessages(inboxId).then((res) => {
      const data = res.data?.results || res.data || []
      setMessages(data.reverse())
    })
    markRead(inboxId).catch(() => {})
  }, [inboxId])

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token || !user) return

    let ws = null
    let reconnectTimeout = null
    let reconnectAttempts = 0
    const maxReconnectAttempts = 10

    const connect = () => {
      ws = new WebSocket(`${import.meta.env.VITE_WS_BASE_URL || 'ws://127.0.0.1:8000'}/ws/chat/?token=${token}`)
      wsRef.current = ws

      ws.onopen = () => {
        reconnectAttempts = 0
      }

      ws.onmessage = (e) => {
        const data = JSON.parse(e.data)
        const currentInbox = inboxIdRef.current

        switch (data.type) {
          case 'message.new': {
            const msg = data.message
            if (currentInbox && String(msg.inbox) === String(currentInbox)) {
              setMessages((prev) => {
                if (prev.some((m) => m.id && m.id === msg.id)) return prev
                return [...prev, msg]
              })
            }
            setInboxes((prev) => {
              const idx = prev.findIndex((i) => String(i.id) === String(msg.inbox))
              if (idx === -1) return prev
              const isCurrentChat = currentInbox && String(msg.inbox) === String(currentInbox)
              const updated = {
                ...prev[idx],
                last_message: msg,
                updated_at: msg.created_at,
                unread_count: isCurrentChat ? prev[idx].unread_count : (prev[idx].unread_count || 0) + 1,
              }
              const next = [...prev]
              next.splice(idx, 1)
              next.unshift(updated)
              return next
            })
            break
          }
          case 'message.ack': {
            setMessages((prev) =>
              prev.map((m) =>
                typeof m.id === 'string' && m.id.startsWith('temp-')
                  ? { ...m, id: data.message_id }
                  : m
              )
            )
            break
          }
          case 'presence.update': {
            setInboxes((prev) =>
              prev.map((inbox) => {
                const other = inbox.other_user
                if (other?.id === data.user_id) {
                  return { ...inbox, other_user: { ...other, is_online: data.is_online, last_seen: data.last_seen } }
                }
                return inbox
              })
            )
            const currentInbox = activeInboxRef.current
            if (currentInbox) {
              const other = currentInbox.other_user
              if (other?.id === data.user_id) {
                setActiveInbox((prev) => prev ? { ...prev, other_user: { ...prev.other_user, is_online: data.is_online, last_seen: data.last_seen } } : prev)
              }
            }
            break
          }
          case 'message.read': {
            if (currentInbox && String(data.conversation_id) === String(currentInbox)) {
              setMessages((prev) =>
                prev.map((m) => ({
                  ...m,
                  is_read: true,
                }))
              )
            }
            setInboxes((prev) =>
              prev.map((inbox) =>
                String(inbox.id) === String(data.conversation_id)
                  ? { ...inbox, unread_count: 0 }
                  : inbox
              )
            )
            break
          }
        }
      }

      ws.onclose = () => {
        if (reconnectAttempts < maxReconnectAttempts) {
          const delay = Math.min(1000 * 2 ** reconnectAttempts, 30000)
          reconnectTimeout = setTimeout(() => {
            reconnectAttempts++
            connect()
          }, delay)
        }
      }

      ws.onerror = () => {
        ws?.close()
      }
    }

    connect()

    return () => {
      if (reconnectTimeout) clearTimeout(reconnectTimeout)
      if (ws) {
        ws.onclose = null
        ws.close()
        wsRef.current = null
      }
    }
  }, [user])

  const handleNewChat = async (username) => {
    try {
      const res = await createInbox(username)
      setInboxes((prev) => {
        const exists = prev.find((i) => i.id === res.data.id)
        if (exists) return prev
        return [res.data, ...prev]
      })
      navigate(`/chat/${res.data.id}`)
    } catch { /* ignore */ }
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || sending) return
    const text = newMessage
    setNewMessage('')
    setSending(true)
    const tempId = `temp-${Date.now()}`
    const optimistic = {
      id: tempId,
      message: text,
      sender: { id: user?.id, username: user?.username },
      created_at: new Date().toISOString(),
      is_edited: false,
    }
    setMessages((prev) => [...prev, optimistic])
    try {
      const res = await sendMessage(inboxId, text)
      const realMsg = res.data?.message
      if (realMsg) {
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? { ...realMsg } : m))
        )
      }
      const aiReply = res.data?.ai_reply
      if (aiReply) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === aiReply.id)) return prev
          return [...prev, aiReply]
        })
      }
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId))
    }
    setSending(false)
  }

  const handleToggleAI = async () => {
    if (!activeInbox) return
    try {
      const res = await toggleAI(inboxId)
      setActiveInbox((prev) => ({
        ...prev,
        ai_reply_enabled: res.data.ai_reply_enabled,
      }))
    } catch { /* ignore */ }
  }

  const getOtherUser = (inbox) => {
    return inbox.other_user || (inbox.user1?.username === user?.username ? inbox.user2 : inbox.user1)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex h-[75vh] overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className={`${inboxId ? 'hidden md:flex' : 'flex'}`}>
          <ChatSidebar
            inboxes={inboxes}
            loading={loading}
            currentUserId={user?.id}
            activeInboxId={inboxId}
            onSelectUser={handleNewChat}
          />
        </div>

        <div className={`${inboxId ? 'flex' : 'hidden md:flex'} flex-1 flex-col`}>
          {inboxId ? (
            <>
              <ChatHeader
                activeInbox={activeInbox}
                getOtherUser={getOtherUser}
                onBack={() => navigate('/chat')}
                onToggleAI={handleToggleAI}
              />
              <MessageList messages={messages} currentUser={user} />
              <MessageInput
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onSubmit={handleSend}
                sending={sending}
              />
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-text-secondary">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary-light">
                <Send className="h-8 w-8 text-primary" />
              </div>
              <p className="text-lg font-medium text-text">Select a conversation</p>
              <p className="text-sm">Choose from your existing chats or start a new one</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
