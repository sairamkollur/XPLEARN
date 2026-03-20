import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Zap, Sparkles, ChevronRight } from 'lucide-react'

interface QuizCardProps {
  id: string; title: string; difficulty: string
  xpReward: number; isAiGenerated?: boolean; subjectColor?: string
}

const diff: Record<string, { label: string; color: string; bg: string }> = {
  easy: { label: 'Easy', color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  medium: { label: 'Medium', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  hard: { label: 'Hard', color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
}

export default function QuizCard({ id, title, difficulty, xpReward, isAiGenerated, subjectColor }: QuizCardProps) {
  const navigate = useNavigate()
  const d = diff[difficulty] || diff.easy

  return (
    <motion.div whileHover={{ y: -4, scale: 1.01 }} whileTap={{ scale: 0.98 }}
      onClick={() => navigate(`/quiz/${id}`)}
      className="glass card-shine rounded-2xl p-5 cursor-pointer group relative overflow-hidden"
      style={{ borderColor: 'rgba(139,92,246,0.1)' }}>
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at top left, rgba(139,92,246,0.06), transparent 60%)' }} />

      <div className="flex items-start justify-between mb-3 relative z-10">
        <h3 className="font-semibold text-sm leading-snug pr-2 flex-1"
          style={{ color: 'var(--text-primary)' }}>
          {title}
        </h3>
        {isAiGenerated && (
          <div className="flex items-center gap-1 shrink-0"
            style={{ background: 'rgba(139,92,246,0.15)', borderRadius: '99px', padding: '2px 8px' }}>
            <Sparkles size={10} style={{ color: '#a78bfa' }} />
            <span className="text-xs font-semibold" style={{ color: '#a78bfa' }}>AI</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between relative z-10">
        <span className="tag text-xs" style={{ background: d.bg, color: d.color }}>
          {d.label}
        </span>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Zap size={13} style={{ color: '#8b5cf6' }} />
            <span className="text-sm font-bold" style={{ color: '#a78bfa' }}>+{xpReward}</span>
          </div>
          <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ color: '#8b5cf6' }} />
        </div>
      </div>
    </motion.div>
  )
}