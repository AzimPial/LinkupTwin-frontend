import api from './axios'

export const login = (username, password) =>
  api.post('/auth/jwt/create/', { username, password })

export const register = (data) =>
  api.post('/auth/registration/', data)

export const getMe = () =>
  api.get('/users/me/')

export const updateMe = (data) =>
  api.patch('/users/me/', data)

export const logout = () =>
  api.post('/users/logout/')
