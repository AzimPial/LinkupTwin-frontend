import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { logout } from '../api/auth'
import {
  MessageCircle,
  Users,
  Brain,
  Home,
  LogOut,
  User,
} from 'lucide-react'


const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/chat', icon: MessageCircle, label: 'Chat' },
  { to: '/friends', icon: Users, label: 'Friends' },
  { to: '/ai-memories', icon: Brain, label: 'AI Twin' },
]

export default function Navbar() {
  const { user, logoutUser } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
    } catch {}
    logoutUser()
    navigate('/login')
  }

  return (
    <nav className="fixed left-0 top-0 z-50 flex h-16 w-full items-center border-b  border-border bg-white px-6">
      <Link to="/" className="mr-8 flex items-center gap-2 text-xl font-bold text-primary">
        <Brain className="h-6 w-6" />
        LinkupTwin
      </Link>

      <div className="flex flex-1 items-center gap-1">
        {navItems.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to || (to !== '/' && location.pathname.startsWith(to))
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-primary-light text-primary'
                  : 'text-text-secondary hover:bg-gray-100 hover:text-text'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          )
        })}
      </div>

      <div className="flex items-center gap-3">
        <Link
          to={`/profile/${user?.username}`}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary hover:bg-gray-100 hover:text-text"
        >
          {user?.avatar ? (
            <img src={user.avatar} alt="" className="h-6 w-6 rounded-full object-cover" />
          ) : (
            <User className="h-4 w-4" />
          )}
          {user?.username}
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary hover:bg-red-50 hover:text-danger"
        >
          <LogOut className="h-4 w-4" /> 
        </button>
      </div>
    </nav>
  )
}
