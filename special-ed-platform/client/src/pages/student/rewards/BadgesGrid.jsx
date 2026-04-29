import { motion } from 'framer-motion';

// All possible badges — merged with earned data from API
const ALL_BADGES = [
  { key: 'first_step', emoji: '🎯', name: 'First Step', desc: 'Complete your first activity', color: '#a78bfa' },
  { key: 'explorer_badge', emoji: '🧭', name: 'Explorer Badge', desc: 'Complete 15 activities/worksheets', color: '#60a5fa' },
  { key: 'thinker_badge', emoji: '🧠', name: 'Thinker Badge', desc: 'Complete 30 activities/worksheets', color: '#8b5cf6' },
  { key: 'solver_badge', emoji: '🧩', name: 'Solver Badge', desc: 'Complete 45 activities/worksheets', color: '#f472b6' },
  { key: 'champion_trophy', emoji: '🏆', name: 'Champion Trophy', desc: 'Complete 60 activities/worksheets', color: '#f59e0b' },
  { key: 'star_gatherer', emoji: '⭐', name: 'Star Gatherer', desc: 'Earn 50 total stars', color: '#fbbf24' },
  { key: 'elite_100', emoji: '💯', name: 'Elite 100', desc: 'Earn 250 total stars', color: '#f97316' },
  { key: 'legendary_learner', emoji: '🌟', name: 'Legendary Learner', desc: 'Earn 500 total stars', color: '#ec4899' },
  { key: 'streak_starter', emoji: '🔥', name: 'Streak Starter', desc: 'Maintain a 3-day streak', color: '#ef4444' },
  { key: 'streak_champion', emoji: '🚀', name: 'Streak Champion', desc: 'Maintain a 7-day streak', color: '#10b981' },
  { key: 'streak_legend', emoji: '👑', name: 'Streak Legend', desc: 'Reach 14 best streak days', color: '#06b6d4' },
  { key: 'accuracy_pro', emoji: '🎖️', name: 'Accuracy Pro', desc: 'Keep 85%+ average across 10 sessions', color: '#34d399' },
  { key: 'perfect_start', emoji: '✨', name: 'Perfect Start', desc: 'Score 100% in any session', color: '#eab308' },
];

const toSlug = (value = '') =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

function BadgeCard({ badge, earned, earnedAt, isNew, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05, type: 'spring', stiffness: 300, damping: 20 }}
      whileHover={earned ? { y: -8, scale: 1.06, cursor: 'pointer', boxShadow: `0 16px 32px ${badge.color}44` } : { y: -3, scale: 1.02, cursor: 'not-allowed', boxShadow: '0 8px 16px rgba(255,255,255,0.05)' }}
      className="relative p-3 text-center transition-opacity"
      style={{
        background: earned ? `${badge.color}1f` : '#ffffff08',
        border: `1px solid ${earned ? badge.color + '44' : '#ffffff10'}`,
        borderRadius: 22,
        filter: earned ? 'none' : 'grayscale(0.9) blur(0.2px)',
        opacity: earned ? 1 : 0.25,
        fontFamily: "Nunito, sans-serif"
      }}
    >
      {isNew && (
        <span className="absolute top-2 right-2 text-white font-black px-2 py-0.5 rounded-full"
          style={{ background: '#f472b6', fontSize: '9px', letterSpacing: 0.5, boxShadow: '0 2px 8px rgba(244,114,182,0.5)' }}>NEW!</span>
      )}
      {earned && (
        <span className="absolute top-2 left-2 text-white font-black px-2 py-0.5 rounded-full"
          style={{ background: badge.color, fontSize: '9px', letterSpacing: 0.5 }}>UNLOCKED</span>
      )}
      {!earned && (
        <span className="absolute top-2 right-2 text-lg opacity-40">🔒</span>
      )}

      <span className="text-4xl block mb-2" style={{ filter: earned ? `drop-shadow(0 4px 12px ${badge.color}66)` : 'none' }}>{badge.emoji}</span>
      <p className="font-black leading-tight"
        style={{ color: earned ? badge.color : '#6b7280', fontSize: 13 }}>
        {badge.name}
      </p>
      <p className="mt-1 leading-snug" style={{ color: '#94a3b8', fontSize: '10px', minHeight: 28 }}>
        {badge.desc}
      </p>
      {earned && earnedAt && (
        <p className="font-bold mt-1.5" style={{ color: badge.color, fontSize: '10px' }}>
          {new Date(earnedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </p>
      )}
      {!earned && (
        <p className="mt-1.5" style={{ color: '#ffffff20', fontSize: '9px', textTransform: 'uppercase', letterSpacing: 1 }}>Locked</p>
      )}
    </motion.div>
  );
}

export default function BadgesGrid({ badges = [] }) {
  const earnedMap = {};
  badges.forEach((b) => {
    const badgeName = b?.badgeId?.name || b?.name || '';
    const badgeKey = b?.badgeKey || b?.key || toSlug(badgeName);
    if (badgeKey) earnedMap[badgeKey] = b;
  });

  const earnedCount = badges.length;
  const totalCount  = ALL_BADGES.length;

  return (
    <div>
      <div className="flex items-center justify-between mb-4" style={{ fontFamily: "Nunito, sans-serif" }}>
        <p className="text-sm font-black text-slate-300">
          <span style={{ color: '#a78bfa', fontSize: 16 }}>{earnedCount}</span> earned · <span style={{ color: '#64748b' }}>{totalCount - earnedCount}</span> locked
        </p>
        <p className="text-xs font-bold" style={{ color: '#a78bfa', background: '#a78bfa22', padding: '4px 10px', borderRadius: 12 }}>
          {Math.round((earnedCount / totalCount) * 100)}% complete
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
        {ALL_BADGES.map((badge, i) => {
          const earned = earnedMap[badge.key] || earnedMap[toSlug(badge.name)];
          const isNew  = earned
            ? Date.now() - new Date(earned.earnedAt).getTime() < 48 * 60 * 60 * 1000
            : false;
          return (
            <BadgeCard
              key={badge.key}
              badge={badge}
              earned={!!earned}
              earnedAt={earned?.earnedAt}
              isNew={isNew}
              index={i}
            />
          );
        })}
      </div>
    </div>
  );
}
