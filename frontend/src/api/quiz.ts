import api from './client'

export const getSubjectsApi = () => api.get('/quiz/subjects')
export const getQuizzesApi = () => api.get('/quiz/')
export const getQuestionsApi = (quizId: string) => api.get(`/quiz/${quizId}/questions`)
export const submitQuizApi = (quizId: string, userId: string, answers: Record<string, string>) =>
  api.post('/quiz/submit', { quiz_id: quizId, user_id: userId, answers })
export const generateQuizApi = (subject: string, topic: string, difficulty: string) =>
  api.post('/ai/generate', { subject, topic, difficulty, num_questions: 5 })