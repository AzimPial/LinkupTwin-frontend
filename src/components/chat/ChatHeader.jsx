import { Link } from 'react-router-dom'
import { Bot, BotOff, ArrowLeft } from 'lucide-react'

export default function ChatHeader({ activeInbox, getOtherUser, onBack, onToggleAI }) {
  if (!activeInbox) return null

  const other = getOtherUser(activeInbox)

  return (
    <div className="flex items-center gap-3 border-b border-border px-4 py-3">
      <button
        onClick={onBack}
        className="rounded-lg p-1 text-text-secondary hover:bg-gray-100 md:hidden"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>

      <div className="relative flex-shrink-0">
        {other?.avatar ? (
          <img
            src={other.avatar}
            alt=""
            className="h-9 w-9 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary">
            {other?.username?.[0]?.toUpperCase() || '?'}
          </div>
        )}
        <div className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${
          other?.is_online ? 'bg-green-500' : 'bg-gray-400'
        }`} />
      </div>

      <div className="flex-1">
        <Link
          to={`/profile/${other?.username}`}
          className="text-sm font-semibold text-text hover:underline"
        >
          {other?.full_name || other?.username}
        </Link>
        <p className="text-xs text-text-secondary">
          {other?.is_online ? 'Online' : 'Offline'}
        </p>
      </div>

      <button
        onClick={onToggleAI}
        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
          activeInbox.ai_reply_enabled
            ? 'bg-purple-100 text-ai'
            : 'bg-gray-100 text-text-secondary'
        }`}
        title={activeInbox.ai_reply_enabled ? 'AI replies ON' : 'AI replies OFF'}
      >
        {activeInbox.ai_reply_enabled ? (
          <Bot className="h-4 w-4" />
        ) : (
          <BotOff className="h-4 w-4" />
        )}
        AI Twin
      </button>
    </div>
  )
}
