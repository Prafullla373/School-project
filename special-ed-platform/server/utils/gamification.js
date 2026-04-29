function starsForAccuracy(accuracy, hintsUsed = 0, isFastCompletion = false) {
  let stars = 1; // Minimum 1 star for effort
  if (accuracy >= 90) stars = 3;
  else if (accuracy >= 70) stars = 2;

  if (hintsUsed >= 1) stars = Math.max(1, stars - 1);
  if (hintsUsed >= 3) stars = Math.max(1, stars - 1);

  if (isFastCompletion && hintsUsed === 0 && accuracy >= 90) {
    stars = Math.min(3, stars + 1);
  }

  return stars;
}

/* ── Star-based levelling (used in game screen) ── */
const LEVEL_THRESHOLDS = [
  { level: 1, name: 'Beginner',       emoji: '🌱', minStars: 0,   maxStars: 50  },
  { level: 2, name: 'Explorer',       emoji: '🚀', minStars: 51,  maxStars: 150 },
  { level: 3, name: 'Thinker',        emoji: '🧠', minStars: 151, maxStars: 300 },
  { level: 4, name: 'Problem Solver', emoji: '🔍', minStars: 301, maxStars: 500 },
  { level: 5, name: 'Master Mind',    emoji: '👑', minStars: 501, maxStars: Infinity },
];

function levelForStars(totalStars) {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalStars >= LEVEL_THRESHOLDS[i].minStars) return LEVEL_THRESHOLDS[i].level;
  }
  return 1;
}

function levelMetaForStars(totalStars) {
  const lvl = levelForStars(totalStars);
  return LEVEL_THRESHOLDS.find(t => t.level === lvl) || LEVEL_THRESHOLDS[0];
}

function getNextLevelStars(totalStars) {
  const current = levelMetaForStars(totalStars);
  if (current.level >= 5) return { current: totalStars, max: totalStars, remaining: 0, percent: 100 };
  const next = LEVEL_THRESHOLDS.find(t => t.level === current.level + 1);
  const progressInLevel = totalStars - current.minStars;
  const levelRange = next.minStars - current.minStars;
  return {
    current: progressInLevel,
    max: levelRange,
    remaining: next.minStars - totalStars,
    percent: Math.min(100, Math.round((progressInLevel / levelRange) * 100)),
    nextLevelName: next.name,
    nextLevelEmoji: next.emoji,
  };
}

/* ── Worksheet-count-based levelling (used in rewards section) ── */
function levelForWorksheets(count) {
  if (count >= 60) return 5;
  if (count >= 45) return 4;
  if (count >= 30) return 3;
  if (count >= 15) return 2;
  return 1;
}

function levelMeta(level) {
  const map = {
    1: { name: 'Beginner', required: '0–39', maxWorksheets: 40, icon: '🌱 Seedling' },
    2: { name: 'Explorer', required: '40–59', maxWorksheets: 60, icon: '🌟 Star' },
    3: { name: 'Thinker', required: '60–149', maxWorksheets: 150, icon: '🧠 Brain' },
    4: { name: 'Problem Solver', required: '150–224', maxWorksheets: 225, icon: '🔍 Magnifier' },
    5: { name: 'Champion', required: '225+', maxWorksheets: 225, icon: '🏆 Trophy' }
  };
  return map[level] || map[1];
}

function calculateStreak(student) {
  const now = new Date();
  if (!student.lastActivityDate) {
    student.streakDays = 1;
  } else {
    // Reset times to midnight to reliably count calendar days
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const lastDay = new Date(student.lastActivityDate.getFullYear(), student.lastActivityDate.getMonth(), student.lastActivityDate.getDate());
    const diffTime = Math.abs(today - lastDay);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

    if (diffDays === 1) {
      // Look at that consecutive day!
      student.streakDays += 1;
    } else if (diffDays > 1) {
      // Missed a day, reset streak
      student.streakDays = 1;
    }
    // if diffDays === 0, they already played today. Keep streak exactly as is.
  }
  
  student.lastActivityDate = now;
  student.bestStreak = Math.max(student.bestStreak || 0, student.streakDays || 0);
  return student;
}

module.exports = {
  starsForAccuracy,
  levelForStars,
  levelMetaForStars,
  getNextLevelStars,
  levelForWorksheets,
  levelMeta,
  LEVEL_THRESHOLDS,
  calculateStreak,
};
