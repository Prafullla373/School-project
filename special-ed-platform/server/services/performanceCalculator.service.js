// services/performanceCalculator.service.js
// ─── Score Formula ────────────────────────────────────────────────────────────
// Performance Score =
//   (Correct Answers % * 0.5) +
//   (Speed Score      * 0.2) +
//   (Attempts Score   * 0.2) +
//   (Accuracy         * 0.1)
//
// Score → Level:
//   0  – 40  → beginner  🔴
//   41 – 70  → medium    🟡
//   71 – 100 → advanced  🟢

const LEVEL_THRESHOLDS = [
  { min: 0,  max: 40,  level: 'beginner',  label: '🔴 Beginner',  meaning: 'Needs support'  },
  { min: 41, max: 70,  level: 'medium',    label: '🟡 Medium',    meaning: 'Improving'       },
  { min: 71, max: 100, level: 'advanced',  label: '🟢 Advanced',  meaning: 'Strong'          },
];

/**
 * Calculate performance score from raw activity/worksheet data.
 * @param {object} params
 * @param {number} params.correctAnswers   - number of correct answers
 * @param {number} params.totalQuestions   - total questions in activity
 * @param {number} params.timeTaken        - seconds taken
 * @param {number} params.estimatedTime    - expected seconds for activity
 * @param {number} params.attempts         - number of attempts made
 * @param {number} params.maxAttempts      - max allowed attempts
 * @param {number} params.mistakes         - number of mistakes
 * @returns {{ score, level, label, meaning, breakdown }}
 */
function calculatePerformance({
  correctAnswers = 0,
  totalQuestions = 1,
  timeTaken      = 0,
  estimatedTime  = 60,
  attempts       = 1,
  maxAttempts    = 3,
  mistakes       = 0,
}) {
  // 1. Correct answers percentage (0–100)
  const correctPct = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;

  // 2. Speed score — faster than estimated = higher score (0–100)
  const speedRatio = estimatedTime > 0 ? timeTaken / estimatedTime : 1;
  const speedScore = Math.max(0, Math.min(100, (1 - (speedRatio - 1)) * 100));

  // 3. Attempts score — fewer attempts = higher score (0–100)
  const attemptScore = maxAttempts > 1
    ? Math.max(0, ((maxAttempts - attempts + 1) / maxAttempts) * 100)
    : attempts === 1 ? 100 : 50;

  // 4. Accuracy — inverse of mistake rate (0–100)
  const accuracyScore = totalQuestions > 0
    ? Math.max(0, ((totalQuestions - mistakes) / totalQuestions) * 100)
    : 100;

  // Weighted formula
  const score = Math.round(
    (correctPct   * 0.5) +
    (speedScore   * 0.2) +
    (attemptScore * 0.2) +
    (accuracyScore* 0.1)
  );

  const levelObj = LEVEL_THRESHOLDS.find(l => score >= l.min && score <= l.max)
    ?? LEVEL_THRESHOLDS[0];

  return {
    score,
    level:   levelObj.level,
    label:   levelObj.label,
    meaning: levelObj.meaning,
    breakdown: {
      correctPct:    Math.round(correctPct),
      speedScore:    Math.round(speedScore),
      attemptScore:  Math.round(attemptScore),
      accuracyScore: Math.round(accuracyScore),
    },
  };
}

/**
 * Get suggested next level worksheet based on current performance.
 */
function getSuggestedLevel(currentLevel, score) {
  if (score >= 80 && currentLevel === 'beginner') return 'medium';
  if (score >= 80 && currentLevel === 'medium')   return 'advanced';
  if (score < 40 && currentLevel === 'medium')    return 'beginner';
  if (score < 40 && currentLevel === 'advanced')  return 'medium';
  return currentLevel; // stay at same level
}

module.exports = { calculatePerformance, getSuggestedLevel, LEVEL_THRESHOLDS };
