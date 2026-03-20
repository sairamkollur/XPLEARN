import { useState, useEffect, useCallback, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, CheckCircle, XCircle, Clock, Award, Home, Trophy, Loader2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { getQuestionsApi, submitQuizApi } from '../api/quiz'

// ✅ PROPER TYPES
interface Question {
  id: string
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  correct_answer: 'a' | 'b' | 'c' | 'd'
}

interface Quiz {
  id: string
  title: string
  subject: string
  total_questions: number
}

interface QuizResult {
  score: number
  correct: number
  total: number
  xp_earned: number
  badges_earned: Array<{ id: string; name: string; icon: string }>
  time_taken: number
}

type QuizState = 'loading' | 'active' | 'completed' | 'error'

const OPTION_KEYS = ['a', 'b', 'c', 'd'] as const
type OptionKey = (typeof OPTION_KEYS)[number]
const OPTION_LABELS: Record<OptionKey, string> = { a: 'A', b: 'B', c: 'C', d: 'D' }

// Custom Hook
function useQuizSession(quizId: string | undefined, userId: string | undefined) {
  const [state, setState] = useState<QuizState>('loading')
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<string, OptionKey>>({})
  const [result, setResult] = useState<QuizResult | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<OptionKey | null>(null)
  const [startTime] = useState(Date.now())

  const loadQuiz = useCallback(async () => {
    if (!quizId || !userId) return
    
    try {
      setState('loading')
      const res = await getQuestionsApi(quizId)
      setQuiz(res.data.quiz)
      setQuestions(res.data.questions)
      setState('active')
    } catch (error) {
      console.error('Failed to load quiz:', error)
      setState('error')
    }
  }, [quizId, userId])

  const submitQuiz = useCallback(async () => {
    if (!quizId || !userId || Object.keys(answers).length !== questions.length) return

    try {
      setState('loading')
      const timeTaken = Math.round((Date.now() - startTime) / 1000)
      const res = await submitQuizApi(quizId, userId, answers, timeTaken)
      setResult(res.data)
      setState('completed')
    } catch (error) {
      console.error('Failed to submit quiz:', error)
      setState('error')
    }
  }, [quizId, userId, answers, questions.length, startTime])

  const selectAnswer = useCallback((answer: OptionKey) => {
    if (!questions[currentIndex]?.id) return
    setSelectedAnswer(answer)
    
    // Auto-advance after selection (Typeform style)
    setTimeout(() => {
      const newAnswers = {
        ...answers,
        [questions[currentIndex].id]: answer
      }
      setAnswers(newAnswers)
      
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex(currentIndex + 1)
        setSelectedAnswer(null)
      } else {
        submitQuiz()
      }
    }, 800)
  }, [currentIndex, answers, questions, submitQuiz])

  useEffect(() => {
    loadQuiz()
  }, [loadQuiz])

  const progress = ((currentIndex + 1) / questions.length) * 100

  return {
    state,
    quiz,
    questions,
    currentIndex,
    questionsLength: questions.length,
    progress,
    selectedAnswer,
    result,
    selectAnswer,
    retry: loadQuiz
  }
}

export default function Quiz() {
  const { quizId } = useParams<{ quizId: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const {
    state,
    quiz,
    questions,
    currentIndex,
    questionsLength,
    progress,
    selectedAnswer,
    result,
    selectAnswer,
    retry
  } = useQuizSession(quizId, user?.id)

  const currentQuestion = questions[currentIndex]

  // Loading State
  if (state === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-gradient-to-br from-slate-50 to-zinc-50">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass p-12 rounded-3xl shadow-2xl text-center max-w-sm w-full"
        >
          <Loader2 className="w-16 h-16 text-primary-500 animate-spin-slow mx-auto mb-6" />
          <h2 className="text-2xl font-black text-slate-900 mb-2">Loading Quiz</h2>
          <p className="text-slate-500">Getting your questions ready...</p>
        </motion.div>
      </div>
    )
  }

  // Error State
  if (state === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-gradient-to-br from-slate-50 to-zinc-50">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass p-12 rounded-3xl shadow-2xl text-center max-w-sm w-full"
        >
          <XCircle className="w-16 h-16 text-rose-500 mx-auto mb-6" />
          <h2 className="text-2xl font-black text-slate-900 mb-2">Something went wrong</h2>
          <p className="text-slate-500 mb-8">Failed to load quiz questions</p>
          <div className="space-x-3">
            <button 
              onClick={retry}
              className="btn-primary px-8 py-4"
            >
              Retry
            </button>
            <button 
              onClick={() => navigate('/dashboard')}
              className="btn-secondary px-8 py-4"
            >
              Back to Dashboard
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  // Results Screen
  if (state === 'completed' && result) {
    const isExcellent = result.score >= 80
    const isGood = result.score >= 60

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-zinc-50 to-slate-100 flex flex-col">
        {/* Minimal top bar */}
        <div className="glass backdrop-blur-xl border-b border-slate-100/50 p-4 sticky top-0 z-10">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
              aria-label="Back to dashboard"
            >
              <Home className="w-5 h-5 text-slate-600" />
            </button>
            <h1 className="text-xl font-black text-slate-900 truncate max-w-xs">
              {quiz?.title}
            </h1>
            <div className="w-10" />
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass p-12 rounded-3xl shadow-2xl text-center max-w-2xl w-full mx-auto"
          >
            {/* Celebration Icon */}
            <motion.div
              key={result.score.toString()}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="text-8xl mb-8 mx-auto"
            >
              {isExcellent ? (
                <Award className="text-emerald-500 drop-shadow-lg" />
              ) : isGood ? (
                <CheckCircle className="text-amber-500 drop-shadow-lg" />
              ) : (
                <XCircle className="text-rose-500 drop-shadow-lg" />
              )}
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl lg:text-5xl font-black bg-gradient-to-r from-slate-900 via-emerald-900 to-slate-900 bg-clip-text text-transparent mb-4"
            >
              {isExcellent ? 'Outstanding!' : isGood ? 'Great Work!' : 'Keep Going!'}
            </motion.h1>

            <p className="text-xl text-slate-500 mb-12 max-w-md mx-auto leading-relaxed">
              You scored {result.score}% on <strong>{quiz?.title}</strong>
            </p>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-2xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass p-6 rounded-2xl text-center hover:shadow-xl hover:shadow-emerald-500/10"
              >
                <div className="text-3xl font-black text-emerald-600 mb-2">{result.score}%</div>
                <div className="text-sm text-slate-500 font-semibold uppercase tracking-wide">Score</div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass p-6 rounded-2xl text-center hover:shadow-xl hover:shadow-emerald-500/10"
              >
                <div className="text-3xl font-black text-emerald-600 mb-2">
                  {result.correct}/{result.total}
                </div>
                <div className="text-sm text-slate-500 font-semibold uppercase tracking-wide">Correct</div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass p-6 rounded-2xl text-center hover:shadow-xl hover:shadow-emerald-500/10"
              >
                <div className="text-3xl font-black bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent mb-2">
                  +{result.xp_earned}
                </div>
                <div className="text-sm text-slate-500 font-semibold uppercase tracking-wide">XP Earned</div>
              </motion.div>
            </div>

            {/* Badges */}
            {result.badges_earned?.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="glass p-8 rounded-2xl mb-12 border border-emerald-200/50"
              >
                <h3 className="text-2xl font-black text-emerald-600 mb-6 flex items-center gap-3 justify-center">
                  <Award className="w-8 h-8" />
                  New Achievements!
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {result.badges_earned.map((badge, i) => (
                    <motion.div
                      key={badge.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 + i * 0.1 }}
                      className="flex items-center gap-4 p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200"
                    >
                      <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                        <span className="text-xl font-bold text-white">{badge.icon}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{badge.name}</h4>
                        <p className="text-sm text-slate-500">Newly unlocked!</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/dashboard')}
                className="btn-secondary flex-1 h-16 text-lg"
              >
                <Home className="w-5 h-5 mr-2" />
                Continue Learning
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/leaderboard')}
                className="btn-primary flex-1 h-16 text-lg gradient-xp"
              >
                <Trophy className="w-5 h-5 mr-2" />
                View Leaderboard
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    )
  }

  // Active Quiz
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-zinc-50 to-slate-100 flex flex-col">
      {/* Minimal Progress Header */}
      <div className="glass backdrop-blur-xl border-b border-slate-100/50 p-6 sticky top-0 z-20 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332-.477-4.5-1.253" />
              </svg>
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-600 truncate max-w-xs">{quiz?.title}</div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock className="w-3 h-3" />
                Q{currentIndex + 1} / {questionsLength}
              </div>
            </div>
          </div>
          
          <div className="w-20 bg-slate-100/50 rounded-full h-2 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary-500 to-indigo-600 rounded-full shadow-sm"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
       