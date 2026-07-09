import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getFriendRequests,
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  cancelFriendRequest,
  getFriends,
  unfriend,
} from '../api/friends'
import { searchUsers } from '../api/users'
import UserCard from '../components/UserCard'
import { Search, UserPlus, Check, X, Users } from 'lucide-react'

export default function FriendsPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState('friends')
  const [friends, setFriends] = useState([])
  const [incomingRequests, setIncomingRequests] = useState([])
  const [outgoingRequests, setOutgoingRequests] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [loading, setLoading] = useState(true)

  const loadData = () => {
    setLoading(true)
    Promise.all([
      getFriends().catch(() => ({ data: [] })),
      getFriendRequests('incoming').catch(() => ({ data: [] })),
      getFriendRequests('outgoing').catch(() => ({ data: [] })),
    ]).then(([friendsRes, incomingRes, outgoingRes]) => {
      setFriends(friendsRes.data?.results || friendsRes.data || [])
      setIncomingRequests(incomingRes.data?.results || incomingRes.data || [])
      setOutgoingRequests(outgoingRes.data?.results || outgoingRes.data || [])
      setLoading(false)
    })
  }

  useEffect(() => { loadData() }, [])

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

  const handleAccept = async (request) => {
    await acceptFriendRequest(request.id)
    loadData()
  }

  const handleReject = async (request) => {
    await rejectFriendRequest(request.id)
    loadData()
  }

  const handleCancel = async (request) => {
    await cancelFriendRequest(request.id)
    loadData()
  }

  const handleUnfriend = async (friendRequest) => {
    await unfriend(friendRequest.id)
    loadData()
  }

  const handleAddFriend = async (username) => {
    await sendFriendRequest(username)
    setSearchQuery('')
    setSearchResults([])
    loadData()
  }

  const tabs = [
    { key: 'friends', label: 'Friends', count: friends.length },
    { key: 'incoming', label: 'Requests', count: incomingRequests.length },
    { key: 'outgoing', label: 'Sent', count: outgoingRequests.length },
    { key: 'search', label: 'Find People' },
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-text">Friends</h1>

      <div className="mb-6 flex gap-2 border-b border-border">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
              tab === t.key
                ? 'border-primary text-primary'
                : 'border-transparent text-text-secondary hover:text-text'
            }`}
          >
            {t.label}
            {t.count > 0 && (
              <span className="rounded-full bg-primary-light px-2 py-0.5 text-xs font-bold text-primary">
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === 'search' && (
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-text-secondary" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by username or name..."
              className="w-full rounded-xl border border-border bg-card py-3 pl-10 pr-4 text-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              autoFocus
            />
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-text-secondary">Loading...</div>
      ) : (
        <div className="space-y-3">
          {tab === 'friends' && (
            <>
              {friends.length === 0 ? (
                <EmptyState icon={Users} message="No friends yet" />
              ) : (
                friends.map((f) => {
                  const friend = f.from_user?.username === user?.username ? f.to_user : f.from_user
                  return (
                    <UserCard
                      key={f.id}
                      user={friend}
                      action="remove"
                      onAction={() => handleUnfriend(f)}
                      actionLabel="Unfriend"
                    />
                  )
                })
              )}
            </>
          )}

          {tab === 'incoming' && (
            <>
              {incomingRequests.length === 0 ? (
                <EmptyState icon={Check} message="No pending requests" />
              ) : (
                incomingRequests.map((r) => (
                  <UserCard
                    key={r.id}
                    user={r.from_user}
                    action="accept"
                    onAction={handleAccept}
                    actionLabel="Accept"
                  />
                ))
              )}
            </>
          )}

          {tab === 'outgoing' && (
            <>
              {outgoingRequests.length === 0 ? (
                <EmptyState icon={X} message="No sent requests" />
              ) : (
                outgoingRequests.map((r) => (
                  <UserCard
                    key={r.id}
                    user={r.to_user}
                    action="reject"
                    onAction={handleCancel}
                    actionLabel="Cancel"
                  />
                ))
              )}
            </>
          )}

          {tab === 'search' && searchResults.length > 0 && (
            searchResults.map((u) => (
              <UserCard
                key={u.username}
                user={u}
                onAction={() => handleAddFriend(u.username)}
                actionLabel="Add Friend"
              />
            ))
          )}

          {tab === 'search' && searchQuery.length >= 2 && searchResults.length === 0 && (
            <EmptyState icon={Search} message="No users found" />
          )}
        </div>
      )}
    </div>
  )
}

function EmptyState({ icon: Icon, message }) {
  return (
    <div className="flex flex-col items-center py-12 text-text-secondary">
      <Icon className="mb-3 h-12 w-12 opacity-30" />
      <p>{message}</p>
    </div>
  )
}
