import api from './axios'

export const searchUsers = (query) =>
  api.get('/users/', { params: { q: query } })

export const getUserProfile = async (username) => {
  const res = await api.get('/users/', { params: { q: username } })
  const users = res.data?.results || res.data || []
  const found = users.find((u) => u.username === username)
  if (!found) throw new Error('User not found')
  return { data: found }
}
