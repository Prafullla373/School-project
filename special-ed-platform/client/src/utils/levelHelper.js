/* ═══════════════════════════════════════════════════════════
   🎮 Level Helper — Client-side gamification utilities
   Star-based levelling for game screen (separate from
   the reward section's worksheet-based levelling).
═══════════════════════════════════════════════════════════ */

export const LEVEL_THRESHOLDS = [
  { level: 1, name: 'Beginner',       emoji: '🌱', minStars: 0,   maxStars: 50  },
  { level: 2, name: 'Explorer',       emoji: '🚀', minStars: 51,  maxStars: 150 },
  { level: 3, name: 'Thinker',        emoji: '🧠', minStars: 151, maxStars: 300 },
  { level: 4, name: 'Problem Solver', emoji: '🔍', minStars: 301, maxStars: 500 },
  { level: 5, name: 'Master Mind',    emoji: '👑', minStars: 501, maxStars: Infinity },
];

/** Get level info for a given star count */
export function getLevel(totalStars) {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalStars >= LEVEL_THRESHOLDS[i].minStars) return LEVEL_THRESHOLDS[i];
  }
  return LEVEL_THRESHOLDS[0];
}

/** Get progress towards next level */
export function getLevelProgress(totalStars) {
  const current = getLevel(totalStars);
  if (current.level >= 5) {
    return { current: totalStars, max: totalStars, percent: 100, remaining: 0, nextName: 'Master Mind', nextEmoji: '👑' };
  }
  const next = LEVEL_THRESHOLDS.find(t => t.level === current.level + 1);
  const progressInLevel = totalStars - current.minStars;
  const levelRange = next.minStars - current.minStars;
  return {
    current: progressInLevel,
    max: levelRange,
    percent: Math.min(100, Math.round((progressInLevel / levelRange) * 100)),
    remaining: next.minStars - totalStars,
    nextName: next.name,
    nextEmoji: next.emoji,
  };
}

/** Get stars needed for next level */
export function getNextLevelStars(totalStars) {
  const current = getLevel(totalStars);
  if (current.level >= 5) return 0;
  const next = LEVEL_THRESHOLDS.find(t => t.level === current.level + 1);
  return next.minStars - totalStars;
}
