import { motion } from 'framer-motion';
import { fadeInUp } from '../../../utils/animations';
import { useCountUp } from '../../../hooks/useCountUp';

export default function DashboardStatCards({ data = {}, isLoading, darkMode }) {
  const { totalStars = 0, weekStars = 0, streakDays = 0, bestStreak = 0, activitiesDone = 0, todayActivities = 0, avgAccuracy = 0, lastWeekAccuracy = 0 } = data;

  const cb = darkMode ? 'rgba(255,255,255,.04)' : '#fff';
  const brd = darkMode ? 'rgba(255,255,255,.08)' : '#e2e8f0';
  const tc = darkMode ? '#fff' : '#1e293b';
  const sc = darkMode ? 'rgba(255,255,255,.55)' : '#64748b';

  const accDiff = avgAccuracy - lastWeekAccuracy;

  const { count: starsCount } = useCountUp(totalStars);
  const { count: streakCount } = useCountUp(streakDays);
  const { count: doneCount } = useCountUp(activitiesDone);
  const { count: accCount } = useCountUp(avgAccuracy);

  const Skeleton = () => (
    <div style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, height: 140, animation: 'pulse 1.5s ease-in-out infinite' }} />
  );

  const cardStyle = (color, glow = false) => ({
    background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, padding: '24px 20px',
    textAlign: 'center', transition: 'all .2s',
    boxShadow: glow ? `0 0 20px ${color}33` : 'none',
    cursor: 'default'
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Skeleton /><Skeleton /><Skeleton /><Skeleton />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <motion.div variants={fadeInUp} whileHover={{ y: -4, scale: 1.02 }} style={cardStyle('#f59e0b')}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>⭐</div>
        <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 32, color: '#f59e0b' }}>{starsCount}</div>
        <div style={{ fontSize: 13, color: tc, fontWeight: 800 }}>Total Stars</div>
        <div style={{ fontSize: 11, color: sc, fontWeight: 700, marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          {weekStars > 0 && <span style={{ color: '#10b981' }}>▲</span>} +{weekStars} this week
        </div>
      </motion.div>

      <motion.div variants={fadeInUp} whileHover={{ y: -4, scale: 1.02 }} style={cardStyle('#f97316', streakDays >= 7)}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>🔥</div>
        <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 32, color: '#f97316' }}>{streakCount}</div>
        <div style={{ fontSize: 13, color: tc, fontWeight: 800 }}>Day Streak</div>
        <div style={{ fontSize: 11, color: sc, fontWeight: 700, marginTop: 4 }}>
          Best: {bestStreak} days
        </div>
      </motion.div>

      <motion.div variants={fadeInUp} whileHover={{ y: -4, scale: 1.02 }} style={cardStyle('#10b981')}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>✅</div>
        <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 32, color: '#10b981' }}>{doneCount}</div>
        <div style={{ fontSize: 13, color: tc, fontWeight: 800 }}>Activities Done</div>
        <div style={{ fontSize: 11, color: sc, fontWeight: 700, marginTop: 4 }}>
          +{todayActivities} today
        </div>
      </motion.div>

      <motion.div variants={fadeInUp} whileHover={{ y: -4, scale: 1.02 }} style={cardStyle('#3b82f6')}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>🎯</div>
        <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 32, color: '#3b82f6' }}>{accCount}%</div>
        <div style={{ fontSize: 13, color: tc, fontWeight: 800 }}>Avg Accuracy</div>
        <div style={{ fontSize: 11, color: sc, fontWeight: 700, marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          {accDiff > 0 ? <span style={{ color: '#10b981' }}>▲</span> : accDiff < 0 ? <span style={{ color: '#ef4444' }}>▼</span> : <span>—</span>}
          {accDiff > 0 ? `+${accDiff}%` : accDiff < 0 ? `${accDiff}%` : 'Same'} vs last week
        </div>
      </motion.div>
    </div>
  );
}
