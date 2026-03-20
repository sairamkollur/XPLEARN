import api from './client'

export const generateQuizApi = (subject: string, topic: string, difficulty: string, numQuestions = 5) =>
  api.post('/ai/generate', { subject, topic, difficulty, num_questions: numQuestions })