import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'

const THRESHOLDS = [0, 100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000]
const LEVEL_NAMES = ['Newbie', 'Learner', 'Student', 'Scholar', 'Expert', 'Master', 'Legend', 'Elite', 'Champion', 'Grandmaster']

interface XPBarProps { currentXP: number; level: number; progressPercent: number }

export default function XPBar({ currentXP, level, progressPercent }: XPBarProps) {
  const nextXP = THRESHOLDS[Math.min(level, THRESHOLDS.length - 1)]
  const levelName = LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)]

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="glass card-shine rounded-3xl p-6 relative overflow-hidden">
      {/* BG decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.1), transparent 70%)', transform: 'translate(30%, -30%)' }} />

      <div className="flex items-center justify-between mb-5 relative z-10">
        <div className="flex items-center gap-4">
          <motion.div whileHover={{ scale: 1.05, rotate: 5 }}
            className="w-14 h-14 gradient-bg rounded-2xl flex items-center justify-center font-black text-white text-xl glow-purple">
            {level}
          </motion.div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-0.5"
              style={{ color: 'var(--text-muted)' }}>Level {level}</p>
            <p className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>{levelName}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1.5 justify-end mb-0.5">
            <Zap size={14} style={{ color: '#8b5cf6' }} />
            <span className="text-2xl font-bold gradient-text-soft">{currentXP.toLocaleString()}</span>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Total XP</p>
        </div>
      </div>

      {/* XP Bar */}
      <div className="relative z-10">
        <div className="w-full rounded-full h-2.5 overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.05)' }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(progressPercent, 100)}%` }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
            className="h-full rounded-full relative"
            style={{ background: 'linear-gradient(90deg, #8b5cf6, #ec4899)' }}>
            <div className="absolute inset-0 animate-shimmer rounded-full" />
          </motion.div>
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {progressPercent.toFixed(0)}% to next level
          </span>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Next: {nextXP.toLocaleString()} XP
          </span>
        </div>
      </div>
    </motion.div>
  )
}