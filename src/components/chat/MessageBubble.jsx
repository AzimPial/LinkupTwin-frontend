import { Bot } from 'lucide-react'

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

const getInitials = (name) => {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

const getSenderName = (sender) => {
  if (!sender) return null
  if (typeof sender === 'object') return sender.full_name || sender.username
  return null
}

export default function MessageBubble({ msg, isOwn, isLast, currentUser }) {
  const time = formatTime(msg.created_at)
  const isAI = msg.is_ai_generated
  const myInitials = getInitials(currentUser?.full_name || currentUser?.username)
  const otherName = getSenderName(msg.sender)
  const otherInitials = getInitials(otherName)

  if (isOwn) {
    return (
      <div className={`flex w-full flex-row justify-end items-end px-2 ${isLast ? 'mb-3' : 'mb-0.5'}`}>
        {isLast && <span className="mr-1 mb-1 text-[10px] text-text-secondary">{time}</span>}
        <div className="max-w-[70%]">
          <div className={`rounded-2xl px-4 py-2 text-white ${isLast ? 'rounded-br-sm' : 'rounded-br-2xl'} ${
            isAI ? 'bg-purple-600' : 'bg-primary'
          }`}>
            <p className="text-[15px]">{msg.message}</p>
            {msg.is_edited && (
              <p className="mt-0.5 text-right text-[10px] text-blue-200">edited</p>
            )}
          </div>
        </div>
        <div className="ml-2 w-8 flex-shrink-0">
          {isLast && (
            <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
              isAI ? 'bg-purple-100 text-ai' : 'bg-primary-light text-primary'
            }`}>
              {isAI ? <Bot className="h-4 w-4" /> : myInitials}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={`flex w-full flex-row justify-start items-end px-2 ${isLast ? 'mb-3' : 'mb-0.5'}`}>
      <div className="mr-2 w-8 flex-shrink-0">
        {isLast && (
          isAI ? (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-ai">
              <Bot className="h-4 w-4" />
            </div>
          ) : typeof msg.sender === 'object' && msg.sender?.avatar ? (
            <img src={msg.sender.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-light text-xs font-bold text-primary">
              {otherInitials}
            </div>
          )
        )}
      </div>
      <div className="max-w-[70%]">
        <div className={`rounded-2xl px-4 py-2 text-white ${isLast ? 'rounded-bl-sm' : 'rounded-bl-2xl'} ${
          isAI ? 'bg-purple-600' : 'bg-primary'
        }`}>
          <p className="text-[15px]">{msg.message}</p>
          {msg.is_edited && (
            <p className="mt-0.5 text-right text-[10px] text-blue-200">edited</p>
          )}
        </div>
      </div>
      {isLast && <span className="ml-1 mb-1 text-[10px] text-text-secondary">{time}</span>}
    </div>
  )
}
