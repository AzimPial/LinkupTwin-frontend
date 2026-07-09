import api from './axios'

export const getFriendRequests = (type = 'incoming') =>
  api.get('/friend-requests/', { params: { type } })

export const sendFriendRequest = (username) =>
  api.post('/friend-requests/', { to_username: username })

export const acceptFriendRequest = (id) =>
  api.post(`/friend-requests/${id}/accept/`)

export const rejectFriendRequest = (id) =>
  api.post(`/friend-requests/${id}/reject/`)

export const cancelFriendRequest = (id) =>
  api.delete(`/friend-requests/${id}/`)

export const getFriends = () =>
  api.get('/friends/')

export const unfriend = (id) =>
  api.delete(`/friends/${id}/`)
