import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getUserProfile } from '../api/users'
import { updateMe } from '../api/auth'
import { sendFriendRequest, getFriends } from '../api/friends'
import { createInbox } from '../api/chat'
import { useNavigate } from 'react-router-dom'
import { UserPlus, MessageCircle, Settings, X, Loader2 } from 'lucide-react'

export default function ProfilePage() {
  const { username } = useParams()
  const { user: currentUser, setUser } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [isFriend, setIsFriend] = useState(false)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({ full_name: '', bio: '' })
  const [saving, setSaving] = useState(false)

  const isOwn = currentUser?.username === username

  useEffect(() => {
    if (isOwn) {
      setProfile(currentUser)
      setLoading(false)
      return
    }
    setLoading(true)
    getUserProfile(username)
      .then((res) => {
        setProfile(res.data)
        return getFriends().catch(() => ({ data: [] }))
      })
      .then((res) => {
        const friends = res.data?.results || res.data || []
        const found = friends.some((f) => {
          const other = f.from_user?.username === currentUser?.username ? f.to_user : f.from_user
          return other?.username === username
        })
        setIsFriend(found)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [username, currentUser])

  const handleAddFriend = async () => {
    await sendFriendRequest(username)
    setIsFriend(false)
  }

  const handleStartChat = async () => {
    try {
      const res = await createInbox(username)
      navigate(`/chat/${res.data.id}`)
    } catch {}
  }

  const openEdit = () => {
    setEditForm({ full_name: profile?.full_name || '', bio: profile?.bio || '' })
    setEditing(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await updateMe(editForm)
      setUser(res.data)
      setProfile(res.data)
      setEditing(false)
    } catch {}
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center text-text-secondary">
        User not found
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="h-32 bg-gradient-to-r from-primary to-purple-500" />
        <div className="px-6 pb-6">
          <div className="-mt-12 flex items-end gap-4">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt=""
                className="h-24 w-24 rounded-2xl border-4 border-white object-cover shadow-md"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-primary-light text-3xl font-bold text-primary shadow-md">
                {profile.username?.[0]?.toUpperCase()}
              </div>
            )}
            <div className="mb-1 flex-1">
              <h1 className="text-2xl font-bold text-text">
                {profile.full_name || profile.username}
              </h1>
              <p className="text-text-secondary">@{profile.username}</p>
            </div>
          </div>

          {profile.bio && (
            <p className="mt-4 text-text-secondary">{profile.bio}</p>
          )}

          <div className="mt-6 flex gap-3">
            {isOwn ? (
              <button
                onClick={openEdit}
                className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-gray-50"
              >
                <Settings className="h-4 w-4" />
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  onClick={handleStartChat}
                  className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
                >
                  <MessageCircle className="h-4 w-4" />
                  Message
                </button>
                <button
                  onClick={handleAddFriend}
                  className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-gray-50"
                >
                  <UserPlus className="h-4 w-4" />
                  {isFriend ? 'Friend' : 'Add Friend'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-text">Edit Profile</h2>
              <button onClick={() => setEditing(false)} className="rounded-lg p-1 text-text-secondary hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-text">Full Name</label>
                <input
                  type="text"
                  value={editForm.full_name}
                  onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                  className="w-full rounded-lg border border-border px-4 py-2 text-sm text-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text">Bio</label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  rows={3}
                  className="w-full rounded-lg border border-border px-4 py-2 text-sm text-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
