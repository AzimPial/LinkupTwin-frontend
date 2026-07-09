import api from './axios'

// AI Chats (dedicated AI twin conversations)
export const getAIChats = () =>
  api.get('/ai-chats/')

export const createAIChat = () =>
  api.post('/ai-chats/')

export const deleteAIChat = (id) =>
  api.delete(`/ai-chats/${id}/`)

export const getAIChatMessages = (id, page = 1) =>
  api.get(`/ai-chats/${id}/messages/`, { params: { page } })

export const sendAIChatMessage = (id, message) =>
  api.post(`/ai-chats/${id}/messages/`, { message })

// Memories
export const getMemories = (page = 1) =>
  api.get('/core/memories/', { params: { page } })

export const createMemory = (data) =>
  api.post('/core/memories/', data)

export const searchMemories = (query, topK = 10) =>
  api.post('/core/memories/search/', { query, top_k: topK })

export const archiveMemory = (id) =>
  api.post(`/core/memories/${id}/archive/`)

export const restoreMemory = (id) =>
  api.post(`/core/memories/${id}/restore/`)

export const forgetMemories = (memoryType) =>
  api.post('/core/memories/forget/', { memory_type: memoryType })

export const mergeMemories = (memoryIds, content) =>
  api.post('/core/memories/merge/', { memory_ids: memoryIds, content })

export const getArchivedMemories = (page = 1) =>
  api.get('/core/memories/archived/', { params: { page } })

export const getSummaries = (page = 1) =>
  api.get('/core/summaries/', { params: { page } })
