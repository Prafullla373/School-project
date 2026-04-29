import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/apiClient';

const STARS = [1, 2, 3, 4, 5];
const STAR_LABELS = { 1: 'Needs Help', 2: 'Basic', 3: 'Average', 4: 'Good', 5: 'Excellent' };
const LEVELS = [
  { value: 'beginner', label: '🔴 Beginner', color: '#f87171' },
  { value: 'medium',   label: '🟡 Medium',   color: '#fbbf24' },
  { value: 'advanced', label: '🟢 Advanced', color: '#34d399' },
];

const SCORE_COLOR = (score) =>
  score >= 71 ? '#34d399' : score >= 41 ? '#fbbf24' : '#f87171';

export default function PerformancePanel({
  progressId,
  cognitiveRating,    onCognitiveRatingChange,
  adjustedLevel,      onAdjustedLevelChange,
  autoPerformance,    onAutoPerformanceLoaded,
}) {
  const [accepted, setAccepted] = useState(false);

  // Fetch auto performance when progressId is provided
  useQuery({ refetchInterval: 1000,
    queryKey: ['perf-preview', progressId],
    queryFn:  () => api.get('/teacher/performance-preview', { params: { progressId } })
                       .then(r => { onAutoPerformanceLoaded?.(r.data.data); return r.data.data; }),
    enabled:  !!progressId,
  });

  return (
    <div className="rounded-xl overflow-hidden"
      style={{ background: '#ffffff08', border: '1px solid #ffffff12' }}>

      <p className="px-4 pt-3 pb-2 text-xs font-black" style={{ color: '#8b8ab8' }}>
        📊 Performance Evaluation
      </p>

      {/* Manual star rating */}
      <div className="px-4 pb-3">
        <p className="text-xs font-bold mb-2" style={{ color: '#6b7280' }}>
          ⭐ Manual Rating
        </p>
        <div className="flex gap-2 items-center">
          {STARS.map(s => (
            <button
              key={s}
              type="button"
              onClick={() => onCognitiveRatingChange(s)}
              className="text-2xl transition-all duration-150"
              style={{
                filter:    cognitiveRating >= s ? 'none' : 'grayscale(1)',
                opacity:   cognitiveRating >= s ? 1 : 0.3,
                transform: cognitiveRating === s ? 'scale(1.3)' : 'scale(1)',
              }}
            >⭐</button>
          ))}
          {cognitiveRating > 0 && (
            <span className="text-xs font-black ml-2" style={{ color: '#fbbf24' }}>
              {STAR_LABELS[cognitiveRating]}
            </span>
          )}
        </div>
      </div>

      {/* Auto-calculated score (shown when progressId provided) */}
      {autoPerformance?.score != null && (
        <div className="mx-4 mb-3 rounded-xl p-3"
          style={{ background: '#0f0c29', border: '1px solid #ffffff10' }}>
          <p className="text-xs font-black mb-2" style={{ color: '#8b8ab8' }}>
            ⚙️ Auto-Calculated Score
          </p>

          {/* score number */}
          <div className="flex items-center gap-3 mb-3">
            <div className="text-3xl font-black"
              style={{ fontFamily: "'Baloo 2',sans-serif", color: SCORE_COLOR(autoPerformance.score) }}>
              {autoPerformance.score}
            </div>
            <div>
              <p className="text-sm font-black" style={{ color: SCORE_COLOR(autoPerformance.score) }}>
                {autoPerformance.label}
              </p>
              <p className="text-xs" style={{ color: '#6b7280' }}>{autoPerformance.meaning}</p>
            </div>
          </div>

          {/* breakdown bars */}
          {autoPerformance.breakdown && (
            <div className="grid grid-cols-2 gap-2 mb-3">
              {[
                { label: '✅ Correct',  val: autoPerformance.breakdown.correctPct   },
                { label: '⚡ Speed',    val: autoPerformance.breakdown.speedScore    },
                { label: '🔁 Attempts', val: autoPerformance.breakdown.attemptScore  },
                { label: '🎯 Accuracy', val: autoPerformance.breakdown.accuracyScore },
              ].map(({ label, val }) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: '#8b8ab8' }}>{label}</span>
                    <span style={{ color: '#d1d5db', fontWeight: 700 }}>{val}%</span>
                  </div>
                  <div className="rounded-full h-1.5 overflow-hidden"
                    style={{ background: '#ffffff10' }}>
                    <div className="h-full rounded-full"
                      style={{ width: `${val}%`, background: SCORE_COLOR(val) }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="text-xs mb-2" style={{ color: '#6b7280' }}>
            Suggested: <strong style={{ color: SCORE_COLOR(autoPerformance.score) }}>
              {autoPerformance.label}
            </strong>
            {autoPerformance.suggestedNextLevel !== autoPerformance.level && (
              <span style={{ color: '#a78bfa' }}>
                {' '}→ Next: {autoPerformance.suggestedNextLevel}
              </span>
            )}
          </p>
        </div>
      )}

      {/* Teacher level override */}
      <div className="px-4 pb-4">
        <p className="text-xs font-bold mb-2" style={{ color: '#6b7280' }}>
          👩🏫 Set Level <span style={{ color: '#4b5563' }}>(accept or modify)</span>
        </p>
        <div className="flex gap-2">
          {LEVELS.map(lv => (
            <button
              key={lv.value}
              type="button"
              onClick={() => { onAdjustedLevelChange(lv.value); setAccepted(true); }}
              className="flex-1 py-2 rounded-xl text-xs font-black transition-all duration-200"
              style={{
                background:  adjustedLevel === lv.value ? `${lv.color}22` : '#ffffff08',
                border:      `1px solid ${adjustedLevel === lv.value ? lv.color + '66' : '#ffffff12'}`,
                color:       adjustedLevel === lv.value ? lv.color : '#6b7280',
                fontFamily:  'Nunito, sans-serif',
              }}
            >
              {lv.label}
            </button>
          ))}
        </div>
        {accepted && adjustedLevel && (
          <p className="text-xs mt-2 font-bold" style={{ color: '#34d399' }}>
            ✓ Level set to {adjustedLevel}
          </p>
        )}
      </div>
    </div>
  );
}
