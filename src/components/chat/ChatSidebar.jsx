import { useState, useEffect } from 'react'
import { Search, Plus, MessageCircle } from 'lucide-react'
import ConversationItem from './ConversationItem'
import { searchUsers } from '../../api/users'

export default function ChatSidebar({
  inboxes,
  loading,
  currentUserId,
  activeInboxId,
  onSelectUser,
}) {
  const [showNewChat, setShowNewChat] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([])
      return
    }
    const timer = setTimeout(() => {
      searchUsers(searchQuery).then((res) => {
        setSearchResults(res.data?.results || res.data || [])
      })
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleSelect = (username) => {
    onSelectUser(username)
    setShowNewChat(false)
    setSearchQuery('')
  }

  return (
    <div className="flex w-72 flex-shrink:0 flex-col border-r border-border bg-sidebar">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-text">
          <MessageCircle className="h-4 w-4 text-primary" />
          Messages
        </h3>
        <button
          onClick={() => setShowNewChat(!showNewChat)}
          className="flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-medium text-white hover:bg-primary-hover"
        >
          <Plus className="h-3 w-3" />
          New
        </button>
      </div>

      {showNewChat && (
        <div className="border-b border-border p-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search people to chat..."
              className="w-full rounded-lg border border-border bg-white py-2 pl-9 pr-3 text-sm text-text outline-none focus:border-primary"
              autoFocus
            />
          </div>
          {searchResults.length > 0 && (
            <div className="mt-2 max-h-48 overflow-y-auto">
              {searchResults.map((u) => (
                <button
                  key={u.username}
                  onClick={() => handleSelect(u.username)}
                  className="flex w-full items-center gap-2 rounded-lg p-2 text-left hover:bg-gray-50"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-light text-xs font-bold text-primary">
                    {u.username[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-text">{u.full_name || u.username}</p>
                    <p className="text-xs text-text-secondary">@{u.username}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-8 text-sm text-text-secondary">Loading...</div>
        ) : inboxes.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-text-secondary">No conversations yet</div>
        ) : (
          inboxes.map((inbox) => (
            <ConversationItem
              key={inbox.id}
              inbox={inbox}
              currentUserId={currentUserId}
              isActive={String(inbox.id) === String(activeInboxId)}
            />
          ))
        )}
      </div>
    </div>
  )
}
