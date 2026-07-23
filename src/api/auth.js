import api from './axios'

export const login = (usernameOrEmail, password) =>
  api.post('/auth/jwt/create/', { email: usernameOrEmail, username: usernameOrEmail, password })

export const register = (data) =>
  api.post('/auth/users/', data)

export const getMe = () =>
  api.get('/auth/users/me/')

export const updateMe = (data) =>
  api.patch('/auth/users/me/', data)

export const logout = () =>
  api.post('/users/logout/')
