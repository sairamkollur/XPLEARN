import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Sparkles, Loader2, Target } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import XPBar from '../components/XPBar'
import StreakBadge from '../components/StreakBadge'
import BadgeCard from '../components/BadgeCard'
import QuizCard from '../components/QuizCard'
import {
  getProfileApi,
  getQuizzesApi, 
  getSubjectsApi, 
  generateQuizApi,
  getProgressApi 
} from '../api/quiz'

// ✅ PROPER TYPES
interface Profile {
  id: string
  username: string
  total_xp: number
  level: number
  streak_count: number
}

interface Subject {
  id: string
  name: string
  icon: string
  color: string
}

interface Quiz {
  id: string
  title: string
  difficulty: 'easy' | 'medium' | 'hard'
  xp_reward: number
  subject_id: string
  is_ai_generated: boolean
}

interface Badge {
  id: string
  name: string
  icon: string
  description: string
  earned_at: string
}

// Custom Hooks (Extracted Logic)
const useDashboardData = (userId: string) => {
  const [data, setData] = useState<{
    profile: Profile | null
    quizzes: Quiz[]
    subjects: Subject[]
    badges: Badge[]
    loading: boolean
    error: string | null
  }>({
    profile: null, quizzes: [], subjects: [], badges: [], loading: true, error: null
  })

  useEffect(() => {
    const loadData = async () => {
      try {
        setData(prev => ({ ...prev, loading: true, error: null }))
        const [profileRes, quizzesRes, subjectsRes, progressRes] = await Promise.all([
          getProfileApi(userId),
          getQuizzesApi(),
          getSubjectsApi(),
          getProgressApi(userId)
        ])
        
        setData({
          profile: profileRes.data,
          quizzes: quizzesRes.data,
          subjects: subjectsRes.data,
          badges: progressRes.data.badges || [],
          loading: false,
          error: null
        })
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to load dashboard'
        setData(prev => ({ ...prev, loading: false, error: message }))
        toast.error(message)
      }
    }

    if (userId) loadData()
  }, [userId])

  return data
}

const useQuizGenerator = () => {
  const [generating, setGenerating] = useState(false)
  
  const generateQuiz = async (subject: string, topic: string, difficulty: Quiz['difficulty']) => {
    setGenerating(true)
    try {
      const res = await generateQuizApi(subject, topic, difficulty)
      toast.success('Quiz generated! 🎉')
      return res.data.quiz_id
    } catch (error) {
      toast.error('Failed to generate quiz')
      throw error
    } finally {
      setGenerating(false)
    }
  }

  return { generating, generateQuiz }
}

// Main Component
export default function Dashboard() {
  const { user } = useAuth()
  const { profile, quizzes, subjects, badges, loading, error } = useDashboardData(user?.id || '')
  const { generating, generateQuiz } = useQuizGenerator()
  
  const [activeSubject, setActiveSubject] = useState<string | null>(null)
  const [topic, setTopic] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [difficulty, setDifficulty] = useState<Quiz['difficulty']>('medium')

  const filteredQuizzes = activeSubject 
    ? quizzes.filter(q => q.subject_id === activeSubject) 
    : quizzes

  const progressPercent = profile?.total_xp 
    ? Math.min(((profile.total_xp % 500) / 500) * 100, 100) 
    : 0

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} 
          animate={{ opacity: 1, scale: 1 }}
          className="glass p-12 rounded-3xl text-center max-w-md w-full shadow-2xl"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-indigo-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-primary-500/25">
            <Sparkles className="w-10 h-10 text-white drop-shadow-lg" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Loading Dashboard</h2>
          <p className="text-slate-500">Getting your personalized learning path...</p>
        </motion.div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} 
          animate={{ opacity: 1, scale: 1 }}
          className="glass p-12 rounded-3xl text-center max-w-md w-full shadow-2xl"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-rose-400 to-rose-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-rose-500/25">
            <Sparkles className="w-10 h-10 text-white drop-shadow-lg" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Something went wrong</h2>
          <p className="text-slate-500 mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="btn-primary px-8 py-3 w-full rounded-2xl font-semibold"
          >
            Retry
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <>
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: 'hsl(252 70% 98%)',
            color: 'hsl(224 71% 14%)',
            border: '1px solid hsl(252 70% 90%)',
            backdropFilter: 'blur(10px)'
          }
        }}
      />
      
      {/* Hero Stats */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-8 rounded-3xl mb-12 shadow-2xl shadow-slate-200/50 border border-slate-100/50"
      >
        <div className="flex flex-col lg:flex-row gap-8 items-start lg:items-center justify-between">
          <div>
            <h1 className="text-4xl lg:text-5xl font-black bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 bg-clip-text text-transparent mb-2 leading-tight">
              Welcome back, <span className="text-primary-600">{profile?.username}</span>
            </h1>
            <p className="text-xl text-slate-500 font-medium">Continue your learning journey</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto">
            <XPBar 
              currentXP={profile?.total_xp || 0} 
              level={profile?.level || 1}
              progressPercent={progressPercent}
              className="flex-1 sm:w-auto"
            />
            <StreakBadge streak={profile?.streak_count || 0} className="flex-shrink-0" />
          </div>
        </div>
      </motion.section>

      {/* AI Quiz Generator */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass p-8 lg:p-10 rounded-3xl mb-12 shadow-2xl shadow-slate-200/50 relative overflow-hidden border border-slate-100/50"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500/5 via-transparent to-indigo-500/5" />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-primary-500/25">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-1">AI Quiz Generator</h2>
              <p className="text-lg text-slate-500">Create personalized quizzes instantly</p>
            </div>
            <div className="ml-auto px-4 py-2 bg-primary-500/10 text-primary-600 rounded-2xl text-sm font-semibold border border-primary-500/20">
              ✨ AI Powered
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter topic (React Hooks, Calculus...)"
              className="input-field lg:col-span-2 h-14 px-5 rounded-2xl border-2 border-slate-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 text-lg placeholder-slate-400"
              disabled={generating}
            />
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="input-field h-14 px-5 rounded-2xl border-2 border-slate-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 text-lg"
              disabled={generating}
            >
              <option value="">Select Subject</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.name}>
                  {subject.icon} {subject.name}
                </option>
              ))}
            </select>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Quiz['difficulty'])}
              className="input-field h-14 px-5 rounded-2xl border-2 border-slate-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 text-lg"
              disabled={generating}
            >
              <option value="easy">🟢 Easy (10 XP)</option>
              <option value="medium">🟡 Medium (20 XP)</option>
              <option value="hard">🔴 Hard (35 XP)</option>
            </select>
          </div>

          <motion.button
            onClick={async () => {
              if (!topic || !selectedSubject) {
                toast.error('Please fill topic and subject')
                return
              }
              await generateQuiz(selectedSubject, topic, difficulty)
            }}
            disabled={generating || !topic || !selectedSubject}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-primary mt-8 w-full lg:w-auto px-10 py-4 text-lg font-semibold shadow-2xl shadow-primary-500/25 h-16 rounded-3xl flex items-center justify-center gap-3"
          >
            {generating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Quiz
              </>
            )}
          </motion.button>
        </div>
      </motion.section>

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        {/* Quizzes (Main Content) */}
        <motion.section 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 space-y-8"
        >
          <div className="flex items-center gap-3">
            <BookOpen className="w-7 h-7 text-primary-600" />
            <h2 className="text-2xl font-black text-slate-900">Available Quizzes</h2>
            <div className="ml-auto px-3 py-1.5 bg-emerald-500/10 text-emerald-600 rounded-xl text-sm font-semibold border border-emerald-500/20">
              {filteredQuizzes.length} quizzes
            </div>
          </div>

          {/* Subject Filters */}
          <div className="flex flex-wrap gap-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveSubject(null)}
              className={`px-6 py-3 rounded-2xl text-sm font-semibold transition-all shadow-sm ${
                !activeSubject
                  ? 'bg-gradient-to-r from-primary-500 to-indigo-600 text-white shadow-primary-500/25'
                  : 'bg-white/50 backdrop-blur-sm border border-slate-200 hover:bg-white hover:shadow-md text-slate-700'
              }`}
            >
              All Quizzes
            </motion.button>
            {subjects.slice(0, 4).map((subject) => (
              <motion.button
                key={subject.id}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveSubject(activeSubject === subject.id ? null : subject.id)}
                className={`px-6 py-3 rounded-2xl text-sm font-semibold transition-all shadow-sm flex items-center gap-2 ${
                  activeSubject === subject.id
                    ? `bg-[${subject.color}] text-white shadow-[${subject.color}40]`
                    : 'bg-white/50 backdrop-blur-sm border border-slate-200 hover:bg-white hover:shadow-md text-slate-700'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-current" />
                {subject.name}
              </motion.button>
            ))}
          </div>

          {/* Quiz Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredQuizzes.length > 0 ? (
              filteredQuizzes.map((quiz, index) => (
                <motion.div
                  key={quiz.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <QuizCard
                    id={quiz.id}
                    title={quiz.title}
                    difficulty={quiz.difficulty}
                    xpReward={quiz.xp_reward}
                    isAiGenerated={quiz.is_ai_generated}
                  />
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="col-span-full glass p-16 rounded-3xl text-center shadow-2xl border border-slate-100/50"
              >
                <div className="w-24 h-24 mx-auto mb-6 p-6 bg-gradient-to-br from-slate-100 to-slate-200 rounded-3xl flex items-center justify-center shadow-xl">
                  <BookOpen className="w-12 h-12 text-slate-400" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">No Quizzes Yet</h3>
                <p className="text-lg text-slate-500 mb-8 max-w-md mx-auto">
                  Generate your first quiz using the AI generator above!
                </p>
                <div className="h-px bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 my-8" />
                <p className="text-sm text-slate-400">💡 Tip: Try "React Hooks" or "Python Basics"</p>
              </motion.div>
            )}
          </div>
        </motion.section>
        {/* Stats Sidebar */}
        <motion.aside
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-8"
        >
          {/* Badges Section */}
          <div className="glass p-8 rounded-3xl border border-slate-100/50 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <Target className="w-6 h-6 text-primary-600" />
              <h3 className="text-xl font-bold text-slate-900">Your Badges</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {badges.length > 0 ? (
                badges.map((badge) => (
                  <BadgeCard 
                    key={badge.id}
                    name={badge.name}
                    icon={badge.icon}
                    description={badge.description}
                  />
                ))
              ) : (
                <div className="col-span-2 py-8 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-sm text-slate-500">Complete quizzes to earn badges!</p>
                </div>
              )}
            </div>
          </div>

          {/* Leaderboard Preview / Quick Stats */}
          <div className="glass p-8 rounded-3xl border border-slate-100/50 shadow-xl bg-gradient-to-br from-white to-indigo-50/30">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Weekly Rank</h3>
            <div className="flex items-end gap-2 mb-2">
              <span className="text-5xl font-black text-primary-600">#12</span>
              <span className="text-slate-400 font-medium mb-1">top 5%</span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '85%' }}
                className="h-full bg-primary-500"
              />
            </div>
            <p className="mt-4 text-sm text-slate-500">
              You need <b>120 XP</b> to reach the top 10 this week.
            </p>
          </div>
        </motion.aside>
      </section> {/* End of Main Content Grid */}
    </>
  )
}       