import { Link } from 'react-router-dom'

const formatTime = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()
  if (isToday) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

export default function ConversationItem({ inbox, currentUserId, isActive }) {
  const other = inbox.other_user
  const hasUnread = inbox.unread_count > 0
  const lastSenderId = typeof inbox.last_message?.sender === 'object'
    ? inbox.last_message.sender.id
    : inbox.last_message?.sender
  const isOwnLastMessage = lastSenderId === currentUserId
  const isAILastMessage = inbox.last_message?.is_ai_generated
  const isOnline = other?.is_online

  return (
    <Link
      to={`/chat/${inbox.id}`}
      className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-gray-50 ${
        isActive ? 'bg-primary-light' : 'text-text'
      }`}
    >
      <div className="relative flex-shrink-0">
        {other?.avatar ? (
          <img src={other.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary">
            {other?.username?.[0]?.toUpperCase() || '?'}
          </div>
        )}
        <div className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
          isOnline ? 'bg-green-500' : 'bg-gray-400'
        }`} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <span className={`truncate ${hasUnread ? 'font-semibold text-text' : 'text-text'}`}>
            {other?.full_name || other?.username}
          </span>
          <span className="ml-2 flex-shrink-0 text-[11px] text-text-secondary">
            {formatTime(inbox.last_message?.created_at ?? inbox.updated_at)}
          </span>
        </div>
        <div className="mt-0.5 flex items-center justify-between">
          <span className={`truncate ${hasUnread ? 'font-medium text-text' : 'text-text-secondary'}`}>
            {isOwnLastMessage && !isAILastMessage && <span className="text-text-secondary">You: </span>}
            {isAILastMessage && <span className="text-text-secondary">AI: </span>}
            {inbox.last_message?.message || 'No messages yet'}
          </span>
          {hasUnread && (
            <span className="ml-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-white">
              {inbox.unread_count > 99 ? '99+' : inbox.unread_count}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
