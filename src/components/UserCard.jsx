import { Link } from 'react-router-dom'
import { UserPlus, UserMinus, Check, X } from 'lucide-react'

export default function UserCard({ user, action, onAction, actionLabel }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-md">
      <Link to={`/profile/${user.username}`} className="flex items-center gap-3">
        {user.avatar ? (
          <img src={user.avatar} alt="" className="h-12 w-12 rounded-full object-cover" />
        ) : (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-lg font-bold text-primary">
            {user.username?.[0]?.toUpperCase()}
          </div>
        )}
        <div>
          <p className="font-semibold text-text">{user.full_name || user.username}</p>
          <p className="text-sm text-text-secondary">@{user.username}</p>
        </div>
      </Link>
      {onAction && (
        <button
          onClick={() => onAction(user)}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
            action === 'accept'
              ? 'bg-green-50 text-success hover:bg-green-100'
              : action === 'reject' || action === 'remove'
              ? 'bg-red-50 text-danger hover:bg-red-100'
              : 'bg-primary-light text-primary hover:bg-indigo-100'
          }`}
        >
          {action === 'accept' && <Check className="h-4 w-4" />}
          {action === 'reject' && <X className="h-4 w-4" />}
          {action === 'remove' && <UserMinus className="h-4 w-4" />}
          {!action && <UserPlus className="h-4 w-4" />}
          {actionLabel || action}
        </button>
      )}
    </div>
  )
}
