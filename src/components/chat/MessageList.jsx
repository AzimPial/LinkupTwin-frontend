import { useRef, useEffect } from 'react'
import MessageBubble from './MessageBubble'

export default function MessageList({ messages, currentUser }) {
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const isSameSender = (msg, prevMsg) => {
    if (!prevMsg) return false
    return msg.sender?.username === prevMsg.sender?.username
  }

  const isWithinTimeWindow = (msg, prevMsg, minutes = 1) => {
    if (!prevMsg) return false
    const diff = new Date(msg.created_at) - new Date(prevMsg.created_at)
    return diff < minutes * 60 * 1000
  }

  const isLastInGroup = (msg, i) => {
    const nextMsg = messages[i + 1]
    if (!nextMsg) return true
    return !isSameSender(nextMsg, msg) || !isWithinTimeWindow(nextMsg, msg)
  }

  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="space-y-1">
        {messages.map((msg, i) => {
          const isOwn = msg.sender?.username === currentUser?.username

          return (
            <MessageBubble
              key={msg.id || i}
              msg={msg}
              isOwn={isOwn}
              isLast={isLastInGroup(msg, i)}
              currentUser={currentUser}
            />
          )
        })}
        <div ref={messagesEndRef} />
      </div>
    </div>
  )
}
