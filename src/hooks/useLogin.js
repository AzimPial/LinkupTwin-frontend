import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { login as loginApi, getMe } from '../api/auth'

export function useLogin() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { setUser } = useAuth()

  const login = async (username, password) => {
    setLoading(true)
    setError('')
    try {
      const res = await loginApi(username, password)
      localStorage.setItem('access_token', res.data.access)
      localStorage.setItem('refresh_token', res.data.refresh)
      const userRes = await getMe()
      setUser(userRes.data)
      return { success: true }
    } catch (err) {
      const message = err.response?.data?.detail || 'Invalid credentials'
      setError(message)
      return { success: false, error: message }
    } finally {
      setLoading(false)
    }
  }

  return { login, loading, error, setError }
}
