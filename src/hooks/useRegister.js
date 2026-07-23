import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { register as registerApi, login as loginApi, getMe } from '../api/auth'

export function useRegister() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { setUser } = useAuth()

  const register = async (data) => {
    setLoading(true)
    setError('')
    try {
      await registerApi(data)
      const loginRes = await loginApi(data.email || data.username, data.password)
      localStorage.setItem('access_token', loginRes.data.access)
      localStorage.setItem('refresh_token', loginRes.data.refresh)
      const userRes = await getMe()
      setUser(userRes.data)
      return { success: true }
    } catch (err) {
      const data = err.response?.data
      if (data) {
        const messages = Object.entries(data)
          .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
          .join('. ')
        setError(messages)
      } else if (err.code === 'ERR_NETWORK' || !err.response) {
        setError('Unable to connect to backend server (http://127.0.0.1:8000). Please ensure backend is running.')
      } else {
        setError('Registration failed')
      }
      return { success: false }
    } finally {
      setLoading(false)
    }
  }

  return { register, loading, error, setError }
}
