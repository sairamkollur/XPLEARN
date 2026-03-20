import { motion } from 'framer-motion'
import { Flame } from 'lucide-react'

export default function StreakBadge({ streak }: { streak: number }) {
  const isActive = streak > 0
  const isHot = streak >= 7

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass card-shine rounded-3xl p-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none"
        style={{
          background: isHot
            ? 'radial-gradient(ellipse at top right, rgba(249,115,22,0.1), transparent 60%)'
            : isActive
            ? 'radial-gradient(ellipse at top right, rgba(236,72,153,0.07), transparent 60%)'
            : 'none'
        }} />

      <div className="flex items-center gap-4 relative z-10">
        <motion.div
          animate={isActive ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl"
          style={{
            background: isHot ? 'rgba(249,115,22,0.15)' : isActive ? 'rgba(236,72,153,0.1)' : 'rgba(255,255,255,0.03)',
            boxShadow: isHot ? '0 0 20px rgba(249,115,22,0.3)' : 'none'
          }}>
          {isActive ? '🔥' : '💤'}
        </motion.div>

        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-widest mb-0.5"
            style={{ color: 'var(--text-muted)' }}>Daily Streak</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>{streak}</span>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>days</span>
          </div>
          <p className="text-xs mt-1" style={{
            color: isHot ? '#fb923c' : isActive ? '#ec4899' : 'var(--text-muted)'
          }}>
            {streak === 0 ? 'Start your streak today!' : isHot ? 'You\'re absolutely on fire! 🎉' : 'Keep the momentum going!'}
          </p>
        </div>

        {/* Streak dots */}
        <div className="flex flex-col gap-1">
          {[...Array(7)].map((_, i) => (
            <motion.div key={i}
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="w-2 h-2 rounded-full"
              style={{
                background: i < streak % 7 ? 'linear-gradient(135deg, #f97316, #ec4899)' : 'rgba(255,255,255,0.05)'
              }} />
          ))}
        </div>
      </div>
    </motion.div>
  )
}