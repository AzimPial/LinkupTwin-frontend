import api from './axios'

export const getInboxes = () =>
  api.get('/inboxes/')

export const createInbox = (username) =>
  api.post('/inboxes/', { username })

export const getMessages = (inboxId, page = 1) =>
  api.get(`/inboxes/${inboxId}/messages/`, { params: { page } })

export const sendMessage = (inboxId, message) =>
  api.post(`/inboxes/${inboxId}/messages/`, { message })

export const markRead = (inboxId) =>
  api.post(`/inboxes/${inboxId}/messages/mark_read/`)

export const toggleAI = (inboxId) =>
  api.post(`/inboxes/${inboxId}/toggle_ai/`)
