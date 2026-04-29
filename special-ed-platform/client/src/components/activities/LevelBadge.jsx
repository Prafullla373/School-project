import { motion, AnimatePresence } from 'framer-motion';
import { getLevel, getLevelProgress } from '../../utils/levelHelper';

/* ═══════════════════════════════════════════════════════════
   🏅 LEVEL BADGE + PROGRESS BAR — Premium Game Screen Top Bar
   Glassmorphic cards with gradient borders, glow effects,
   animated fills, and shimmer highlights.
═══════════════════════════════════════════════════════════ */

const LEVEL_COLORS = {
  1: { bg: 'rgba(52,211,153,.08)', border: 'rgba(52,211,153,.3)', glow: 'rgba(52,211,153,.2)', text: '#34d399', gradient: 'linear-gradient(135deg, #34d399, #10b981)' },
  2: { bg: 'rgba(96,165,250,.08)', border: 'rgba(96,165,250,.3)', glow: 'rgba(96,165,250,.2)', text: '#60a5fa', gradient: 'linear-gradient(135deg, #60a5fa, #3b82f6)' },
  3: { bg: 'rgba(167,139,250,.08)', border: 'rgba(167,139,250,.3)', glow: 'rgba(167,139,250,.2)', text: '#a78bfa', gradient: 'linear-gradient(135deg, #a78bfa, #7c3aed)' },
  4: { bg: 'rgba(251,191,36,.08)', border: 'rgba(251,191,36,.3)', glow: 'rgba(251,191,36,.2)', text: '#fbbf24', gradient: 'linear-gradient(135deg, #fbbf24, #f59e0b)' },
  5: { bg: 'rgba(251,191,36,.12)', border: 'rgba(251,191,36,.4)', glow: 'rgba(251,191,36,.3)', text: '#fbbf24', gradient: 'linear-gradient(135deg, #fbbf24, #ef4444)' },
};

/* ── Premium Level Badge ── */
export function LevelBadge({ totalStars = 0 }) {
  const lvl = getLevel(totalStars);
  const c = LEVEL_COLORS[lvl.level] || LEVEL_COLORS[1];
  return (
    <motion.div
      initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 16 }}
      whileHover={{
        scale: 1.08, y: -3,
        boxShadow: `0 0 0 1.5px ${c.border}, 0 8px 24px ${c.glow}`,
      }}
      style={{
        display: 'flex', alignItems: 'center', gap: 7, padding: '6px 14px',
        background: c.bg, backdropFilter: 'blur(12px)',
        border: `1.5px solid ${c.border}`, borderRadius: 14,
        cursor: 'default', flexShrink: 0, position: 'relative', overflow: 'hidden',
        boxShadow: `0 2px 12px ${c.glow}`,
        transition: 'box-shadow 0.3s, border-color 0.3s',
      }}>
      {/* Shimmer highlight */}
      <div style={{
        position: 'absolute', top: 0, left: '-100%', width: '200%', height: '100%',
        background: `linear-gradient(90deg, transparent 0%, ${c.border} 50%, transparent 100%)`,
        opacity: 0.08, animation: 'lvlShimmer 4s ease-in-out infinite', pointerEvents: 'none',
      }} />
      {/* Level emoji */}
      <motion.span
        animate={{ rotate: [0, 8, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        style={{ fontSize: 18, filter: `drop-shadow(0 0 6px ${c.glow})`, lineHeight: 1 }}>{lvl.emoji}</motion.span>
      {/* Level number */}
      <span style={{
        fontSize: 12, fontWeight: 900, color: c.text, whiteSpace: 'nowrap',
        fontFamily: "'Baloo 2', cursive", letterSpacing: 0.5,
        textShadow: `0 0 8px ${c.glow}`,
      }}>Lv.{lvl.level}</span>
      {/* Divider */}
      <div style={{ width: 1, height: 14, background: `${c.border}`, borderRadius: 1 }} />
      {/* Level name */}
      <span style={{
        fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,.7)', whiteSpace: 'nowrap',
      }}>{lvl.name}</span>
      <style>{KEYFRAMES}</style>
    </motion.div>
  );
}

/* ── Premium Total Stars + Progress Bar ── */
export function LevelProgressBar({ totalStars = 0 }) {
  const progress = getLevelProgress(totalStars);
  const lvl = getLevel(totalStars);
  const c = LEVEL_COLORS[lvl.level] || LEVEL_COLORS[1];
  const isMax = lvl.level >= 5;
  return (
    <motion.div
      initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.08, type: 'spring', stiffness: 400, damping: 16 }}
      whileHover={{
        scale: 1.06, y: -2,
        boxShadow: `0 0 0 1.5px ${c.border}, 0 8px 20px ${c.glow}`,
      }}
      style={{
        display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px',
        background: 'rgba(255,255,255,.04)', backdropFilter: 'blur(12px)',
        border: '1.5px solid rgba(255,255,255,.08)', borderRadius: 14,
        cursor: 'default', flexShrink: 0, minWidth: 120, position: 'relative', overflow: 'hidden',
        boxShadow: '0 2px 10px rgba(0,0,0,.15)',
        transition: 'box-shadow 0.3s, border-color 0.3s',
      }}
      title={isMax ? 'Max level reached!' : `${progress.remaining} stars to ${progress.nextName}`}>
      {/* Star icon + count */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
        <motion.span
          animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ fontSize: 14, lineHeight: 1, filter: 'drop-shadow(0 0 4px rgba(251,191,36,.4))' }}>⭐</motion.span>
        <motion.span key={totalStars}
          initial={{ scale: 1.4, color: '#fff' }}
          animate={{ scale: 1, color: '#fbbf24' }}
          transition={{ type: 'spring', stiffness: 400, damping: 12 }}
          style={{
            fontSize: 13, fontWeight: 900, fontFamily: "'Baloo 2', cursive",
            textShadow: '0 0 8px rgba(251,191,36,.3)',
          }}>{totalStars}</motion.span>
      </div>
      {/* Divider */}
      <div style={{ width: 1, height: 14, background: 'rgba(255,255,255,.1)', borderRadius: 1, flexShrink: 0 }} />
      {/* Progress bar */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 50 }}>
        <div style={{
          height: 7, borderRadius: 99, background: 'rgba(255,255,255,.06)',
          overflow: 'hidden', position: 'relative',
          border: '0.5px solid rgba(255,255,255,.06)',
        }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress.percent}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            style={{
              height: '100%', borderRadius: 99,
              background: c.gradient,
              boxShadow: `0 0 10px ${c.glow}, inset 0 1px 0 rgba(255,255,255,.2)`,
              position: 'relative',
            }}>
            {/* Animated shine */}
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: '50%',
              background: 'linear-gradient(180deg, rgba(255,255,255,.25), transparent)',
              borderRadius: '99px 99px 0 0', pointerEvents: 'none',
            }} />
          </motion.div>
        </div>
      </div>
      {/* Percent */}
      <span style={{
        fontSize: 10, fontWeight: 800, color: 'rgba(255,255,255,.4)', whiteSpace: 'nowrap',
        minWidth: 28, textAlign: 'right',
      }}>{progress.percent}%</span>
      <style>{KEYFRAMES}</style>
    </motion.div>
  );
}

/* ── Level-Up Popup Overlay ── */
export function LevelUpPopup({ show, newLevel, onClose }) {
  const lvl = newLevel ? getLevel(newLevel.minStars || 0) : null;
  return (
    <AnimatePresence>
      {show && lvl && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          style={{
            position: 'fixed', inset: 0, zIndex: 99999,
            background: 'rgba(0,0,0,.85)', backdropFilter: 'blur(12px)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          }}
          onClick={onClose}>
          {/* Confetti */}
          {Array.from({ length: 40 }, (_, i) => (
            <motion.div key={i}
              initial={{ y: -20, x: (Math.random() - 0.5) * 200, opacity: 1, scale: 1 }}
              animate={{ y: '100vh', x: (Math.random() - 0.5) * 400, opacity: 0, rotate: Math.random() * 720 }}
              transition={{ duration: 2 + Math.random(), delay: Math.random() * 0.5 }}
              style={{
                position: 'absolute', top: 0,
                width: 6 + Math.random() * 8, height: 6 + Math.random() * 8,
                borderRadius: 2, pointerEvents: 'none',
                background: ['#7c3aed','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#a855f7','#fbbf24'][i % 8],
              }}
            />
          ))}
          <motion.div
            initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 12 }}
            style={{ fontSize: 80, marginBottom: 16, filter: 'drop-shadow(0 0 30px rgba(251,191,36,.5))' }}>
            {newLevel?.emoji || '🚀'}
          </motion.div>
          <motion.div
            initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: "'Baloo 2', cursive", fontSize: 36, color: '#fbbf24', marginBottom: 4 }}>Level Up! 🎉</div>
            <div style={{ fontSize: 20, color: '#fff', fontWeight: 800, marginBottom: 8 }}>
              You reached Level {newLevel?.level} — {newLevel?.name}!
            </div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,.5)', fontWeight: 600 }}>
              Tap anywhere to continue
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const KEYFRAMES = `
  @keyframes lvlShimmer {
    0% { transform: translateX(-100%); }
    50% { transform: translateX(100%); }
    100% { transform: translateX(100%); }
  }
`;
