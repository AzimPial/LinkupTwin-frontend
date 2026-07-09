import { useState, useEffect, useRef } from 'react'
import { getAIChats, createAIChat, deleteAIChat, getAIChatMessages, sendAIChatMessage } from '../../api/ai'
import {
  Brain,
  Plus,
  Trash2,
  Send,
  Loader2,
  MessageSquare,
  Bot,
  User,
} from 'lucide-react'

export default function AIChatPanel() {
  const [chats, setChats] = useState([])
  const [activeChat, setActiveChat] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loadingChats, setLoadingChats] = useState(true)
  const [sending, setSending] = useState(false)
  const [creating, setCreating] = useState(false)
  const messagesEndRef = useRef(null)

  const loadChats = () => {
    setLoadingChats(true)
    getAIChats()
      .then((res) => setChats(res.data?.results || res.data || []))
      .finally(() => setLoadingChats(false))
  }

  useEffect(() => { loadChats() }, [])

  useEffect(() => {
    if (!activeChat) return
    getAIChatMessages(activeChat.id).then((res) => {
      setMessages(res.data?.results || res.data || [])
    })
  }, [activeChat])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleCreate = async () => {
    setCreating(true)
    try {
      const res = await createAIChat()
      setChats((prev) => [res.data, ...prev])
      setActiveChat(res.data)
    } catch {}
    setCreating(false)
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!confirm('Delete this AI chat?')) return
    try {
      await deleteAIChat(id)
      setChats((prev) => prev.filter((c) => c.id !== id))
      if (activeChat?.id === id) {
        setActiveChat(null)
        setMessages([])
      }
    } catch {}
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || sending || !activeChat) return
    const msg = input
    setInput('')
    setSending(true)
    const userMessage = { role: 'user', content: msg, id: Date.now() }
    setMessages((prev) => [...prev, userMessage])
    try {
      const res = await sendAIChatMessage(activeChat.id, msg)
      const aiReply = res.data
      setMessages((prev) => [...prev, aiReply])
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== userMessage.id))
    }
    setSending(false)
  }

  return (
    <div className="flex h-[70vh] overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex w-64 flex-shrink-0 flex-col border-r border-border bg-sidebar">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-text">
            <Brain className="h-4 w-4 text-ai" />
            AI Chats
          </h3>
          <button
            onClick={handleCreate}
            disabled={creating}
            className="flex items-center gap-1 rounded-lg bg-ai px-2.5 py-1.5 text-xs font-medium text-white hover:bg-purple-600 disabled:opacity-50"
          >
            {creating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
            New
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loadingChats ? (
            <div className="flex items-center justify-center py-8 text-sm text-text-secondary">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : chats.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-text-secondary">
              No AI chats yet.<br />Create one to start talking to your twin.
            </div>
          ) : (
            chats.map((chat) => (
              <button
                key={chat.id}
                onClick={() => setActiveChat(chat)}
                className={`group flex w-full items-center gap-2 px-4 py-3 text-left text-sm transition-colors hover:bg-gray-50 ${
                  activeChat?.id === chat.id ? 'bg-purple-50 text-ai' : 'text-text'
                }`}
              >
                <MessageSquare className={`h-4 w-4 flex-shrink-0 ${activeChat?.id === chat.id ? 'text-ai' : 'text-text-secondary'}`} />
                <span className="flex-1 truncate">{chat.title || `AI Chat #${chat.id}`}</span>
                <button
                  onClick={(e) => handleDelete(chat.id, e)}
                  className="rounded p-1 text-text-secondary opacity-0 transition-opacity group-hover:opacity-100 hover:text-danger"
                  title="Delete"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        {activeChat ? (
          <>
            <div className="border-b border-border px-4 py-3">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-text">
                <Bot className="h-4 w-4 text-ai" />
                {activeChat.title || `AI Chat #${activeChat.id}`}
              </h4>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-text-secondary">
                  <Bot className="mb-2 h-8 w-8 opacity-40" />
                  <p className="text-sm">Start a conversation with your AI Twin</p>
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`flex max-w-[75%] items-start gap-2 rounded-2xl px-4 py-2.5 ${
                        m.role === 'user'
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 text-text'
                      }`}
                    >
                      {m.role !== 'user' && (
                        <Bot className="mt-0.5 h-4 w-4 flex-shrink-0 text-ai" />
                      )}
                      <div className="text-sm">{m.content || m.message}</div>
                      {m.role === 'user' && (
                        <User className="mt-0.5 h-4 w-4 flex-shrink-0" />
                      )}
                    </div>
                  </div>
                ))
              )}
              {sending && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-2xl bg-gray-100 px-4 py-2.5">
                    <Loader2 className="h-4 w-4 animate-spin text-ai" />
                    <span className="text-sm text-text-secondary">Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSend} className="border-t border-border p-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Message your AI Twin..."
                  className="flex-1 rounded-xl border border-border px-4 py-2.5 text-sm text-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="flex items-center gap-1.5 rounded-xl bg-ai px-4 py-2.5 text-sm font-medium text-white hover:bg-purple-600 disabled:opacity-50"
                >
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Send
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-text-secondary">
            <Brain className="mb-3 h-12 w-12 opacity-30" />
            <p className="text-lg font-medium text-text">Your AI Digital Twin</p>
            <p className="mt-1 text-sm">Select a chat or create a new one</p>
          </div>
        )}
      </div>
    </div>
  )
}
