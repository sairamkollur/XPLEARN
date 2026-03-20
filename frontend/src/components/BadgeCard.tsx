import { motion } from 'framer-motion'

interface BadgeCardProps {
  name: string; icon: string; description: string
  earned?: boolean; earnedAt?: string
}

export default function BadgeCard({ name, icon, description, earned = false, earnedAt }: BadgeCardProps) {
  return (
    <motion.div whileHover={earned ? { scale: 1.02, y: -2 } : {}}
      className="glass rounded-2xl p-4 flex items-center gap-3 transition-all relative overflow-hidden"
      style={{
        border: earned ? '1px solid rgba(139,92,246,0.4)' : '1px solid rgba(255,255,255,0.04)',
        opacity: earned ? 1 : 0.35,
        boxShadow: earned ? '0 0 20px rgba(139,92,246,0.1)' : 'none'
      }}>
      {earned && (
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at top left, rgba(139,92,246,0.08), transparent 60%)' }} />
      )}
      <div className="text-2xl w-10 h-10 flex items-center justify-center rounded-xl relative z-10"
        style={{ background: earned ? 'rgba(139,92,246,0.1)' : 'rgba(255,255,255,0.02)' }}>
        {icon}
      </div>
      <div className="relative z-10">
        <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{name}</p>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{description}</p>
        {earned && earnedAt && (
          <p className="text-xs mt-0.5" style={{ color: '#8b5cf6' }}>
            ✓ {new Date(earnedAt).toLocaleDateString()}
          </p>
        )}
      </div>
    </motion.div>
  )
}