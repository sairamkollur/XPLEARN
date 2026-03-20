import api from './client'

export const loginApi = (email: string, password: string) =>
  api.post('/auth/login', { email, password })

export const registerApi = (email: string, password: string, username: string) =>
  api.post('/auth/register', { email, password, username })

export const getProfileApi = (userId: string) =>
  api.get(`/auth/profile/${userId}`)