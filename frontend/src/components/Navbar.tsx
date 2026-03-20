import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import { 
  LayoutDashboard, 
  Trophy, 
  User, 
  LogOut, 
  ChevronLeft,
  X 
} from 'lucide-react'

const NAV_LINKS = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
] as const

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-50 glass border-b border-slate-100/50 shadow-xl shadow-slate-200/50 backdrop-blur-xl"
    >
      {/* Desktop + Mobile Container */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Logo - Premium Branding */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => navigate('/dashboard')}
        >
          <div className="w-12 h-12 bg-gradient-to-br from-primary-500 via-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-glow shadow-purple-500/20">
            <LayoutDashboard className="w-6 h-6 text-white drop-shadow-sm" />
          </div>
          <div>
            <h1 className="text-2xl font-black bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 bg-clip-text text-transparent tracking-tight">
              XPLearn
            </h1>
            <p className="text-xs text-slate-500 font-medium tracking-wide">Level Up</p>
          </div>
        </motion.div>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-1 p-2 rounded-3xl bg-white/20 backdrop-blur-sm border border-slate-100/50">
          {NAV_LINKS.map(({ path, icon: Icon, label }) => {
            const active = isActive(path)
            return (
              <motion.button
                key={path}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(path)}
                className={`group relative flex items-center gap-2.5 px-5 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-r from-primary-500 to-indigo-600 text-white shadow-2xl shadow-primary-500/25'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
                {active && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 bg-gradient-to-r from-primary-400 to-indigo-500 rounded-2xl -z-10 blur-sm"
                    transition={{ duration: 0.2 }}
                  />
                )}
              </motion.button>
            )
          })}
        </div>

        {/* Right Side - User + Mobile Menu */}
        <div className="flex items-center gap-3">
          {/* User Profile */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="glass p-2 rounded-2xl border border-slate-100/50 hidden lg:flex items-center gap-2.5"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-slate-400 to-slate-500 rounded-2xl flex items-center justify-center font-bold text-white text-lg shadow-lg">
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-900 leading-tight">
                {user?.username || 'User'}
              </p>
              <p className="text-xs text-emerald-600 font-medium">1,247 XP</p>
            </div>
          </motion.div>

          {/* Mobile Menu Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            className="md:hidden p-2.5 glass rounded-2xl border border-slate-100/50"
            onClick={() => setMobileOpen(true)}
          >
            <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </motion.button>

          {/* Logout (Desktop) */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="glass p-2.5 rounded-2xl border border-slate-100/50 hover:bg-rose-50 hover:text-rose-600 hidden lg:flex"
            title="Sign out"
          >
            <LogOut className="w-5 h-5" />
          </motion.button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="md:hidden fixed top-20 right-0 w-80 h-[calc(100vh-5rem)] glass backdrop-blur-2xl shadow-2xl shadow-slate-900/10 border-l border-slate-100/50"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-slate-900">Menu</h2>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setMobileOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-xl"
                >
                  <X className="w-5 h-5 text-slate-500" />
                </motion.button>
              </div>
              
              <div className="space-y-4">
                {NAV_LINKS.map(({ path, icon: Icon, label }) => {
                  const active = isActive(path)
                  return (
                    <motion.button
                      key={path}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        navigate(path)
                        setMobileOpen(false)
                      }}
                      className={`w-full flex items-center gap-3 p-4 rounded-2xl text-left transition-all duration-200 ${
                        active
                          ? 'bg-gradient-to-r from-primary-500 to-indigo-600 text-white shadow-xl shadow-primary-500/25'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      <span className="font-semibold">{label}</span>
                    </motion.button>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}