/**
 * Recommendation engine (transparent, teacher-friendly reasons).
 *
 * Input:
 * - student: Student document (lean ok)
 * - recentProgress: recent Progress rows (latest first)
 * - activityCatalog: array of approved Activity docs to pick from
 *
 * Output: Array of 3–5 activities with { ...activity, reason }
 */
const { DIFFICULTY_LEVELS } = require('../utils/constants');

function avg(arr) {
  if (!arr.length) return 0;
  return arr.reduce((s, x) => s + x, 0) / arr.length;
}

function clampDifficulty(level, direction) {
  const idx = DIFFICULTY_LEVELS.indexOf(level);
  if (idx === -1) return 'easy';
  if (direction === 'down') return DIFFICULTY_LEVELS[Math.max(0, idx - 1)];
  if (direction === 'up') return DIFFICULTY_LEVELS[Math.min(DIFFICULTY_LEVELS.length - 1, idx + 1)];
  return level;
}

module.exports = function recommendationEngine({ student, recentProgress, activityCatalog }) {
  const last5 = recentProgress.slice(0, 5);
  const recentAccuracy = avg(last5.map((p) => Number(p.accuracy || 0)));
  const avgTimeTaken = avg(last5.map((p) => Number(p.timeTaken || 0)));

  const completionRate = recentProgress.length
    ? avg(recentProgress.slice(0, 10).map((p) => Number(p.completionRate || 0)))
    : 0;

  const currentDifficultyLevel =
    recentProgress.find((p) => p.difficultyLevel)?.difficultyLevel || 'easy';

  const skillAgg = new Map();
  for (const p of recentProgress.slice(0, 30)) {
    const s = p.cognitiveSkillPracticed || 'General';
    const prev = skillAgg.get(s) || { sum: 0, n: 0 };
    prev.sum += Number(p.accuracy || 0);
    prev.n += 1;
    skillAgg.set(s, prev);
  }

  const skillAverages = [...skillAgg.entries()].map(([skill, v]) => ({
    skill,
    avgAccuracy: v.n ? v.sum / v.n : 0
  }));
  const weakCognitiveSkills = skillAverages.filter((x) => x.avgAccuracy < 60).map((x) => x.skill);
  const strongCognitiveSkills = skillAverages.filter((x) => x.avgAccuracy > 80).map((x) => x.skill);

  const lastActivityType = (() => {
    const last = recentProgress.find((p) => p.activityId);
    return last?.activityType || null;
  })();

  let targetDifficulty = currentDifficultyLevel;
  const reasons = [];

  if (recentAccuracy < 50) {
    targetDifficulty = clampDifficulty(currentDifficultyLevel, 'down');
    reasons.push('Recent accuracy is low; recommending easier difficulty and reinforcing weak skills.');
  } else if (recentAccuracy >= 50 && recentAccuracy <= 70) {
    targetDifficulty = currentDifficultyLevel;
    reasons.push('Accuracy is developing; keeping difficulty steady with a balanced skill mix.');
  } else if (recentAccuracy > 80 && completionRate > 70) {
    targetDifficulty = clampDifficulty(currentDifficultyLevel, 'up');
    reasons.push('Strong accuracy and completion; introducing higher difficulty and new types.');
  }

  // If timeTaken is very high relative to estimatedTime, prefer shorter items
  const preferShort = (() => {
    const last = last5.find((p) => p.activityId);
    return !!last && avgTimeTaken > 0;
  })();

  const pool = activityCatalog.filter((a) => a.ageGroup.includes(student.ageGroup));

  const ranked = pool
    .map((a) => {
      let score = 0;
      if (a.difficultyLevel === targetDifficulty) score += 30;
      if (weakCognitiveSkills.length && a.cognitiveSkills.some((s) => weakCognitiveSkills.includes(s)))
        score += 25;
      if (!weakCognitiveSkills.length && strongCognitiveSkills.length && a.cognitiveSkills.some((s) => strongCognitiveSkills.includes(s)))
        score += 10;
      if (a.type && lastActivityType && a.type === lastActivityType) score -= 10; // avoid repetition
      if (preferShort && a.estimatedTime <= 120) score += 10;
      return { a, score };
    })
    .sort((x, y) => y.score - x.score)
    .slice(0, 12)
    .map(({ a }) => ({
      ...a,
      reason:
        reasons[0] ||
        'Recommended based on recent performance, skill needs, and variety.'
    }));

  // Return 3–5
  return ranked.slice(0, Math.max(3, Math.min(5, ranked.length)));
};

