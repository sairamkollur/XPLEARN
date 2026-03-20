import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Flame, Zap, Crown, Loader2, RefreshCw, 
  Trophy, Medal, Target, TrendingUp, Users 
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { getLeaderboardApi } from '../api/leaderboard'
import toast, { Toaster } from 'react-hot-toast'

// ✅ PROPER TYPES
interface Player {
  id: string
  username: string
  total_xp: number
  level: number
  streak_count: number
  rank: number
  avatar?: string
}

interface LeaderboardState {
  players: Player[]
  loading: boolean
  error: string | null
  refreshing: boolean
}

// Custom Hook
function useLeaderboard() {
  const [state, setState] = useState<LeaderboardState>({
    players: [],
    loading: true,
    error: null,
    refreshing: false
  })

  const fetchLeaderboard = useCallback(async (refresh = false) => {
    try {
      if (refresh) setState(prev => ({ ...prev, refreshing: true }))
      else setState(prev => ({ ...prev, loading: true, error: null }))
      
      const res = await getLeaderboardApi()
      setState({
        players: res.data || [],
        loading: false,
        error: null,
        refreshing: false
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load leaderboard'
      setState(prev => ({ ...prev, loading: false, error: message, refreshing: false }))
      toast.error(message)
    }
  }, [])

  useEffect(() => {
    fetchLeaderboard()
  }, [fetchLeaderboard])

  return { ...state, refetch: () => fetchLeaderboard(true) }
}

function Podium({ players, user }: { players: Player[]; user?: { username: string } | null }) {
  if (!players || players.length < 3) return null

  const podiumPlayers = [players[1], players[0], players[2]]
  const podiumHeights = ['h-40 lg:h-48', 'h-56 lg:h-64', 'h-32 lg:h-40']
  const podiumColors = ['bg-slate-200', 'bg-amber-100', 'bg-orange-100']
  const borderColors = ['border-slate-300', 'border-amber-400', 'border-orange-300']
  const textColors = ['text-slate-600', 'text-amber-600', 'text-orange-600']
  const medals = ['🥈', '🥇', '🥉']

  return (
    <div className="relative w-full max-w-4xl mx-auto pt-20">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-end justify-center gap-3 md:gap-8 mb-16 px-2"
      >
        {podiumPlayers.map((player, index) => {
          const isMe = player.username === user?.username
          const actualRank = index === 0 ? 2 : index === 1 ? 1 : 3
          
          return (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              className="flex flex-col items-center text-center flex-1 min-w-0"
            >
              <motion.div
                className="text-4xl lg:text-6xl mb-4"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                {medals[index]}
              </motion.div>

              <div className="relative group mb-4">
                <div className={`w-16 h-16 lg:w-28 lg:h-28 rounded-full p-1 bg-gradient-to-tr ${index === 1 ? 'from-amber-400 to-yellow-200' : 'from-slate-300 to-white'} shadow-xl`}>
                  <div className={`w-full h-full rounded-full flex items-center justify-center font-black text-2xl lg:text-4xl text-white shadow-inner ${isMe ? 'bg-primary-600' : 'bg-slate-500'}`}>
                    {player.username[0].toUpperCase()}
                  </div>
                </div>
                {isMe && (
                  <div className="absolute -top-2 -right-2 bg-primary-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg border-2 border-white">
                    YOU
                  </div>
                )}
              </div>

              <p className={`font-black text-xs lg:text-xl mb-3 truncate w-full ${isMe ? 'text-primary-600' : 'text-slate-900'}`}>
                {player.username}
              </p>

              <motion.div
                className={`${podiumHeights[index]} w-full rounded-t-[2rem] flex flex-col items-center justify-center p-4 border-x-4 border-t-4 shadow-2xl ${podiumColors[index]} ${borderColors[index]}`}
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                transition={{ delay: 0.5, type: 'spring' }}
              >
                <span className={`text-2xl lg:text-4xl font-black mb-1 ${textColors[index]}`}>#{actualRank}</span>
                <div className="flex items-center gap-1 text-emerald-600 font-bold text-sm lg:text-lg">
                  <Zap size={16} className="fill-current" />
                  {player.total_xp.toLocaleString()}
                </div>
                <span className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-50 mt-1">Points</span>
              </motion.div>
            </motion.div>
          )
        })}
      </motion.div>
    </div>
  )
}

function LeaderboardTable({ players, user }: { players: Player[]; user?: { username: string } | null }) {
  return (
    <div className="w-full max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between px-6 py-4 bg-white/50 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 text-slate-500 font-bold text-sm uppercase tracking-wider">
          <Users size={16} />
          <span>Community Rankings</span>
        </div>
        <div className="text-slate-400 text-sm">
          Showing {players.length} players
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 overflow-hidden border border-slate-100">
        <div className="grid grid-cols-12 px-8 py-5 border-b border-slate-50 bg-slate-50/50 text-xs font-bold text-slate-400 uppercase tracking-widest">
          <div className="col-span-1">Rank</div>
          <div className="col-span-6 lg:col-span-7 text-left pl-4">Learner</div>
          <div className="col-span-5 lg:col-span-4 text-right">Stats</div>
        </div>

        <div className="divide-y divide-slate-50">
          <AnimatePresence>
            {players.slice(3).map((player, index) => {
              const globalRank = index + 4
              const isMe = player.username === user?.username

              return (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.03 }}
                  className={`grid grid-cols-12 items-center px-8 py-6 transition-all hover:bg-slate-50 group ${
                    isMe ? 'bg-primary-50/40 relative' : ''
                  }`}
                >
                  {isMe && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-500" />}
                  
                  <div className="col-span-1 font-black text-slate-300 group-hover:text-slate-500 transition-colors">
                    #{globalRank}
                  </div>

                  <div className="col-span-6 lg:col-span-7 flex items-center gap-4 pl-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-white shadow-lg transition-transform group-hover:scale-110 ${
                      isMe ? 'bg-primary-500 rotate-3' : 'bg-slate-400'
                    }`}>
                      {player.username[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className={`font-bold truncate ${isMe ? 'text-primary-600' : 'text-slate-900'}`}>
                        {player.username}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-bold">LVL {player.level}</span>
                        {player.streak_count > 10 && (
                          <span className="text-[10px] bg-orange-100 text-orange-600 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                            <Flame size={10} className="fill-current" /> ELITE STREAK
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="col-span-5 lg:col-span-4 flex items-center justify-end gap-3 lg:gap-8">
                    <div className="flex flex-col items-end">
                      <div className="flex items-center gap-1.5 text-slate-900 font-black text-lg">
                        <Zap size={16} className="text-emerald-500 fill-current" />
                        {player.total_xp.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Total Experience</span>
                    </div>
                    
                    <div className="hidden md:flex flex-col items-center px-4 py-2 bg-orange-50 rounded-2xl border border-orange-100 min-w-[70px]">
                      <Flame size={18} className="text-orange-500 fill-current" />
                      <span className="text-xs font-black text-orange-600">{player.streak_count}</span>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default function Leaderboard() {
  const { user } = useAuth()
  const { players, loading, error, refreshing, refetch } = useLeaderboard()
  const [filter, setFilter] = useState<'all' | 'weekly' | 'friends'>('all')

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      <Toaster />
      
      {/* Dynamic Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm px-6 py-4 lg:py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-xl shadow-orange-200">
              <Trophy className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">World Leaderboard</h1>
              <p className="text-slate-400 text-sm font-medium">Join the top 1% of active learners</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            {['all', 'weekly', 'friends'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                  filter === f ? 'bg-white text-primary-600 shadow-md ring-1 ring-slate-200' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {f}
              </button>
            ))}
            <div className="w-px h-6 bg-slate-200 mx-2" />
            <button 
              onClick={refetch}
              className="p-2 text-slate-400 hover:text-primary-500 transition-colors"
              title="Refresh Stats"
            >
              <RefreshCw size={20} className={refreshing ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="relative">
              <Loader2 className="w-16 h-16 animate-spin text-primary-500 opacity-20" />
              <Crown className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary-500" size={24} />
            </div>
            <p className="mt-4 font-black text-slate-400 uppercase tracking-widest animate-pulse">Ranking Players...</p>
          </div>
        ) : error ? (
          <div className="max-w-md mx-auto mt-20 p-12 bg-white rounded-[3rem] text-center border-4 border-slate-100 shadow-2xl">
            <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <TrendingUp size={40} className="rotate-45" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Sync Interrupted</h2>
            <p className="text-slate-500 mb-8">{error}</p>
            <button onClick={refetch} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black transition-transform active:scale-95">
              RETRY SYNC
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            <Podium players={players} user={user} />
            
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-100/50 to-transparent pointer-events-none" />
              <LeaderboardTable players={players} user={user} />
            </div>

            {/* Bottom Insight Card */}
            <div className="max-w-5xl mx-auto mt-12 p-8 bg-slate-900 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <Crown size={120} className="text-white" />
              </div>
              <div className="relative z-10 text-center md:text-left">
                <h3 className="text-white text-xl font-bold mb-1">Climb the Ranks!</h3>
                <p className="text-slate-400 text-sm">Completing <span className="text-amber-400 font-bold">Hard Mode</span> quizzes gives you a 25% XP bonus.</p>
              </div>
              <button 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="relative z-10 px-8 py-3 bg-white text-slate-900 rounded-xl font-black text-sm hover:bg-primary-400 hover:text-white transition-all shadow-xl shadow-black/20"
              >
                TAKE A QUIZ
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}