import api from './client'
export const getProgressApi = (userId: string) => api.get(`/progress/${userId}`)