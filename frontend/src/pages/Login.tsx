import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { loginApi, registerApi } from '../api/auth'
import toast from 'react-hot-toast'
import { z } from 'zod'

// ✅ FORM VALIDATION SCHEMAS
const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const registerSchema = loginSchema.extend({
  username: z.string().min(3, 'Username must be at least 3 characters').max(20),
})

type LoginForm = z.infer<typeof loginSchema>
type RegisterForm = z.infer<typeof registerSchema>

// Background Particles Component
function BackgroundParticles() {
  return (
    <>
      <motion.div
        className="absolute top-20 left-10 w-72 h-72 rounded-full bg-gradient-to-r from-primary-500/20 via-transparent to-indigo-500/20 blur-3xl"
        animate={{ 
          scale: [1, 1.1, 1], 
          opacity: [0.4, 0.6, 0.4],
          x: [0, 10, 0]
        }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-gradient-to-r from-emerald-500/15 via-transparent to-rose-500/15 blur-3xl"
        animate={{ 
          scale: [1, 1.15, 1], 
          opacity: [0.3, 0.5, 0.3],
          y: [0, -10, 0]
        }}
        transition={{ duration: 10, repeat: Infinity, delay: 2 }}
      />
    </>
  )
}

export default function Login() {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  // Form state
  const [formData, setFormData] = useState<LoginForm | RegisterForm>({
    email: '',
    password: '',
    ...(isLogin ? {} : { username: '' }),
  })

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (isLogin) {
        const validated = loginSchema.parse(formData)
        const res = await loginApi(validated.email, validated.password)
        login(res.data.user, res.data.access_token)
        toast.success('Welcome back! 🎉')
        navigate('/dashboard', { replace: true })
      } else {
        const validated = registerSchema.parse(formData)
        await registerApi(validated.email, validated.password, validated.username)
        toast.success('Account created! Please sign in.')
        setIsLogin(true)
        setFormData({ email: validated.email, password: validated.password })
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message)
      } else {
        toast.error('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }, [isLogin, formData, login, navigate])

  const updateForm = (field: keyof LoginForm | keyof RegisterForm, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-zinc-50 to-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      
      {/* Animated Background Particles */}
      <BackgroundParticles />
      
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            backdropFilter: 'blur(20px)',
            background: 'hsl(0 0% 100% / 0.95)',
            border: '1px solid hsl(210 40% 96%)',
            boxShadow: '0 25px 50px -12px hsl(0 0% 0% / 0.1)'
          }
        }}
      />

      <div className="w-full max-w-4xl flex flex-col lg:flex-row gap-12 lg:gap-16 items-center justify-center z-10">
        
        {/* Left: Hero Content */}
        <motion.div 
          initial={{ opacity: 0, x: -40 }} 
          animate={{ opacity: 1, x: 0 }} 
          className="w-full lg:w-1/2 lg:max-w-md text-center lg:text-left"
        >
          {/* Logo */}
          <motion.div 
            whileHover={{ scale: 1.02 }}
            className="flex items-center justify-center lg:justify-start gap-3 mb-8 lg:mb-12"
          >
            <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-primary-500/25">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl lg:text-4xl font-black bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 bg-clip-text text-transparent tracking-tight">
                XPLearn
              </h1>
              <p className="text-sm text-slate-500 mt-1 font-medium">Mastery through gamification</p>
            </div>
          </motion.div>

          {/* Headline */}
          <h2 className="text-3xl lg:text-4xl font-black text-slate-900 mb-6 leading-tight">
            Learn with&nbsp;
            <span className="bg-gradient-to-r from-primary-500 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              purpose
            </span>
          </h2>

          {/* Features */}
          <div className="space-y-4 mb-12">
            {[
              { icon: Sparkles, label: 'AI-powered quizzes', color: 'from-primary-500 to-indigo-600' },
              { icon: Trophy, label: 'Global leaderboards', color: 'from-emerald-500 to-teal-600' },
              { icon: Flame, label: 'Daily streaks & XP', color: 'from-rose-500 to-pink-600' },
            ].map(({ icon: Icon, label, color }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="flex items-center gap-4 p-4 bg-white/50 backdrop-blur-sm rounded-2xl border border-slate-100/50 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300"
              >
                <div className={`w-12 h-12 bg-gradient-to-r ${color} rounded-xl flex items-center justify-center shadow-lg shadow-[${color}]/25 flex-shrink-0`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="font-semibold text-slate-900 text-lg">{label}</span>
              </motion.div>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 hidden lg:grid">
            {[
              { value: '10K+', label: 'Active Learners' },
              { value: '50+', label: 'Subjects' },
              { value: '99%', label: 'Satisfaction' },
            ].map(({ value, label }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + i * 0.1 }}
                className="glass p-4 rounded-2xl text-center border border-slate-100/50 shadow-sm hover:shadow-md transition-shadow"
              >
                <p className="text-xl font-black bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                  {value}
                </p>
                <p className="text-xs text-slate-500 font-medium mt-1">{label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right: Auth Form */}
        <motion.div 
          initial={{ opacity: 0, x: 40 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full lg:w-1/2 lg:max-w-md"
        >
          <div className="glass p-8 lg:p-10 rounded-3xl shadow-2xl shadow-slate-200/50 border border-slate-100/50 backdrop-blur-xl relative overflow-hidden">
            {/* Subtle glow overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-primary-500/3 via-transparent to-transparent pointer-events-none" />
            
            <div className="relative z-10">
              {/* Tab Switcher */}
              <div className="flex bg-white/20 backdrop-blur-sm rounded-2xl p-1 mb-8 border border-white/30 shadow-inner">
                {[
                  { label: 'Sign In', active: isLogin },
                  { label: 'Sign Up', active: !isLogin },
                ].map(({ label, active }, i) => (
                  <motion.button
                    key={label}
                    onClick={() => setIsLogin(i === 0)}
                    whileHover={{ scale: active ? 1 : 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`flex-1 py-4 px-6 rounded-xl text-sm font-bold transition-all duration-300 relative ${
                      active
                        ? 'bg-gradient-to-r from-primary-500 to-indigo-600 text-white shadow-2xl shadow-primary-500/25'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                    }`}
                  >
                    {label}
                  </motion.button>
                ))}
              </div>

              {/* Form */}
              <AnimatePresence mode="wait">
                <motion.form
                  key={isLogin ? 'login' : 'register'}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >
                  {/* Username (Register only) */}
                  {!isLogin && (
                    <div className="form-group">
                      <label htmlFor="username" className="form-label">
                        Username
                      </label>
                      <div className="input-wrapper">
                        <User className="input-icon" />
                        <input
                          id="username"
                          type="text"
                          value={formData.username as string}
                          onChange={(e) => updateForm('username', e.target.value)}
                          placeholder="Enter your username"
                          className="input-field"
                          required
                          autoComplete="username"
                        />
                      </div>
                    </div>
                  )}

                  {/* Email */}
                  <div className="form-group">
                    <label htmlFor="email" className="form-label">
                      Email Address
                    </label>
                    <div className="input-wrapper">
                      <Mail className="input-icon" />
                      <input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => updateForm('email', e.target.value)}
                        placeholder="you@example.com"
                        className="input-field"
                        required
                        autoComplete={isLogin ? "email" : "email"}
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="form-group">
                    <label htmlFor="password" className="form-label">
                      Password
                    </label>
                    <div className="input-wrapper">
                      <Lock className="input-icon" />
                      <input
                        id="password"
                        type="password"
                        value={formData.password}
                        onChange={(e) => updateForm('password', e.target.value)}
                        placeholder="••••••••"
                        className="input-field"
                        required
                        autoComplete={isLogin ? "current-password" : "new-password"}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="input-action"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-primary w-full h-14 rounded-2xl text-lg font-bold shadow-2xl shadow-primary-500/25 flex items-center justify-center gap-3 uppercase tracking-wide"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        {isLogin ? 'Sign In' : 'Create Account'}
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </motion.button>
                </motion.form>
              </AnimatePresence>

              {/* Toggle Link */}
              <p className="text-center text-sm mt-8 pt-8 border-t border-slate-100/50">
                {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
                <button
                  onClick={() => setIsLogin(!isLogin)}
                  className="font-bold text-primary-600 hover:text-primary-700 transition-colors font-semibold"
                  type="button"
                >
                  {isLogin ? 'Sign up free' : 'Sign in'}
                </button>
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <style jsx>{`
        .form-group {
          @apply space-y-2 w-full;
        }
        .form-label {
          @apply text-sm font-semibold text-slate-900 tracking-wide;
        }
        .input-wrapper {
          @apply relative;
        }
        .input-field {
          @apply w-full h-14 px-4 pl-12 rounded-2xl bg-white/80 backdrop-blur-sm border-2 border-slate-200 shadow-sm 
                focus:border-primary-400 focus:ring-4 focus:ring-primary-500/20 focus:outline-none 
                transition-all duration-200 text-lg placeholder-slate-400 peer;
        }
        .input-field:focus ~ .input-action,
        .input-field:not(:placeholder-shown) ~ .input-action {
          @apply opacity-100 scale-100;
        }
        .input-icon {
          @apply absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none transition-colors;
        }
        .input-action {
          @apply absolute right-4 top-1/2 -translate-y-1/2 opacity-0 scale-75 transition-all duration-200 text-slate-400 hover:text-slate-900;
        }
      `}</style>
    </div>
  )
}