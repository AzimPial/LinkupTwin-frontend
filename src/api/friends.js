import api from './axios'

export const followUser = (followingId) =>
  api.post('/follows/', { following: followingId })

export const unfollowUser = (followId) =>
  api.delete(`/follows/${followId}/`)

export const getFollowers = (userId) =>
  api.get('/follows/followers/', { params: userId ? { user_id: userId } : {} })

export const getFollowing = (userId) =>
  api.get('/follows/following/', { params: userId ? { user_id: userId } : {} })

// Compatibility helpers for UI components
export const getFriends = () => getFollowing()
export const getFriendRequests = (type = 'incoming') => api.get('/follows/')
export const sendFriendRequest = (followingId) => followUser(followingId)
export const acceptFriendRequest = (id) => Promise.resolve({ data: {} })
export const rejectFriendRequest = (id) => unfollowUser(id)
export const cancelFriendRequest = (id) => unfollowUser(id)
export const unfriend = (id) => unfollowUser(id)
