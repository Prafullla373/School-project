import { motion } from 'framer-motion';

function StarDots({ count, max = 3 }) {
  return (
    <span className="flex gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} style={{ fontSize: '14px', opacity: i < count ? 1 : 0.15, filter: i < count ? 'drop-shadow(0 0 4px rgba(251,191,36,0.6))' : 'none' }}>⭐</span>
      ))}
    </span>
  );
}

export default function StarsHistory({ history = [] }) {
  if (!history.length) {
    return (
      <div className="text-center py-12" style={{ background: '#ffffff08', borderRadius: 28, border: '1px dashed #ffffff22' }}>
        <p className="text-4xl mb-3" style={{ animation: 'pulse 2s infinite' }}>⭐</p>
        <p className="text-sm font-bold text-gray-400" style={{ fontFamily: "Nunito, sans-serif" }}>No stars earned yet — start an activity!</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {history.map((item, i) => (
        <motion.div
          key={item._id ?? i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.06, duration: 0.35 }}
          className="flex items-center gap-4 p-4"
          whileHover={{ scale: 1.02, y: -2, background: '#1e1b3a', boxShadow: '0 8px 24px rgba(124,58,237,0.15)', cursor: 'pointer' }}
          style={{ background: '#15132b', border: '1px solid #ffffff10', borderRadius: 20, transition: 'all 0.2s ease-out' }}
        >
          <motion.div 
            whileHover={{ rotate: [-5, 5, -5, 0] }}
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
            style={{ background: `${item.color ?? '#a78bfa'}22`, border: `1px solid ${item.color ?? '#a78bfa'}44`, boxShadow: `0 4px 12px ${item.color ?? '#a78bfa'}22` }}>
            {item.icon ?? '🎯'}
          </motion.div>

          <div className="flex-1 min-w-0" style={{ fontFamily: "Nunito, sans-serif" }}>
            <p className="text-sm font-black truncate text-slate-200" style={{ letterSpacing: 0.5 }}>{item.activityName}</p>
            <p className="text-xs mt-1" style={{ color: '#94a3b8', fontWeight: 600 }}>
              {new Date(item.sessionDate).toLocaleString('en-IN', {
                day: 'numeric', month: 'short',
                hour: '2-digit', minute: '2-digit',
              })}
            </p>
          </div>

          <div className="text-right flex-shrink-0 bg-black bg-opacity-20 px-4 py-2 rounded-xl border border-white border-opacity-5">
            <StarDots count={item.starsEarned} />
            <p className="text-xs font-black mt-1.5 flex justify-end items-center gap-1" style={{ color: '#fbbf24' }}>
              <span className="text-[10px] text-amber-500/70">+</span>{item.starsEarned} <span className="text-[9px] uppercase tracking-wider text-amber-500/50">XP</span>
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
