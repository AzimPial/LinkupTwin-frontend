import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { searchUsers } from '../api/users'
import { getFriends } from '../api/friends'
import { sendFriendRequest } from '../api/friends'
import { getInboxes } from '../api/chat'
import {
  Search,
  MessageCircle,
  Users,
  Brain,
  ArrowRight,
  UserPlus,
} from 'lucide-react'

export default function HomePage() {
  const { user } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [friends, setFriends] = useState([])
  const [recentChats, setRecentChats] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getFriends().catch(() => ({ data: [] })),
      getInboxes().catch(() => ({ data: [] })),
    ]).then(([friendsRes, inboxesRes]) => {
      setFriends(friendsRes.data?.results || friendsRes.data || [])
      setRecentChats(inboxesRes.data?.results || inboxesRes.data || [])
      setLoading(false)
    })
  }, [])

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

  const handleAddFriend = async (username) => {
    try {
      await sendFriendRequest(username)
      setSearchResults((prev) => prev.filter((u) => u.username !== username))
    } catch {}
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text">
          Welcome, {user?.full_name || user?.username}!
        </h1>
        <p className="text-text-secondary">What would you like to do today?</p>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-text-secondary" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search people..."
          className="w-full rounded-xl border border-border bg-card py-3 pl-10 pr-4 text-text outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        {searchResults.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-10 mt-1 rounded-xl border border-border bg-card shadow-lg">
            {searchResults.map((u) => (
              <div
                key={u.username}
                className="flex items-center justify-between border-b border-border px-4 py-3 last:border-0 hover:bg-gray-50"
              >
                <Link to={`/profile/${u.username}`} className="flex items-center gap-3">
                  {u.avatar ? (
                    <img src={u.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light font-bold text-primary">
                      {u.username[0].toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-text">{u.full_name || u.username}</p>
                    <p className="text-sm text-text-secondary">@{u.username}</p>
                  </div>
                </Link>
                <button
                  onClick={() => handleAddFriend(u.username)}
                  className="flex items-center gap-1 rounded-lg bg-primary-light px-3 py-1.5 text-sm font-medium text-primary hover:bg-indigo-100"
                >
                  <UserPlus className="h-4 w-4" />
                  Add
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
              <MessageCircle className="h-5 w-5 text-primary" />
              Recent Chats
            </h2>
            <Link to="/chat" className="flex items-center gap-1 text-sm text-primary hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {loading ? (
            <div className="py-8 text-center text-text-secondary">Loading...</div>
          ) : recentChats.length === 0 ? (
            <div className="py-8 text-center text-text-secondary">No conversations yet</div>
          ) : (
            <div className="space-y-2">
              {recentChats.slice(0, 5).map((inbox) => (
                <Link
                  key={inbox.id}
                  to={`/chat/${inbox.id}`}
                  className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-gray-50"
                >
                  {inbox.other_user?.avatar ? (
                    <img src={inbox.other_user.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light font-bold text-primary">
                      {inbox.other_user?.username?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-text">
                      {inbox.other_user?.full_name || inbox.other_user?.username}
                    </p>
                    <p className="truncate text-sm text-text-secondary">
                      {inbox.last_message?.message || 'No messages yet'}
                    </p>
                  </div>
                  {inbox.unread_count > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-white">
                      {inbox.unread_count}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
              <Users className="h-5 w-5 text-primary" />
              Friends
            </h2>
            <Link to="/friends" className="flex items-center gap-1 text-sm text-primary hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {loading ? (
            <div className="py-8 text-center text-text-secondary">Loading...</div>
          ) : friends.length === 0 ? (
            <div className="py-8 text-center text-text-secondary">No friends yet</div>
          ) : (
            <div className="space-y-2">
              {friends.slice(0, 5).map((f) => {
                const friend = f.from_user?.username === user?.username ? f.to_user : f.from_user
                return (
                  <Link
                    key={f.id}
                    to={`/profile/${friend?.username}`}
                    className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-gray-50"
                  >
                    {friend?.avatar ? (
                      <img src={friend.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light font-bold text-primary">
                        {friend?.username?.[0]?.toUpperCase() || '?'}
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-text">{friend?.full_name || friend?.username}</p>
                      <p className="text-sm text-text-secondary">@{friend?.username}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 md:col-span-2">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
              <Brain className="h-6 w-6 text-ai" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-text">Your AI Digital Twin</h3>
              <p className="text-sm text-text-secondary">
                Your AI learns from your conversations and can reply on your behalf when you're busy.
              </p>
            </div>
            <Link
              to="/ai-memories"
              className="flex items-center gap-2 rounded-lg bg-ai px-4 py-2 text-sm font-medium text-white hover:bg-purple-600"
            >
              <Brain className="h-4 w-4" />
              Manage
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
