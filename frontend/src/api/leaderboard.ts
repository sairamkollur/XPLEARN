import api from './client'

export const getLeaderboardApi = () => api.get('/leaderboard/')
export const getProgressApi = (userId: string) => api.get(`/progress/${userId}`)