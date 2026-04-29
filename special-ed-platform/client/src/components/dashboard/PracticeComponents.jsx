import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const LEVEL_STYLES = {
  easy:     { color: '#34d399', bg: '#34d39922', label: '🟢 Easy'    },
  medium:   { color: '#fbbf24', bg: '#fbbf2422', label: '🟡 Medium'  },
  advanced: { color: '#f87171', bg: '#f8717122', label: '🔴 Advanced' },
};

export function StartPracticeButton({ worksheet, feedbackId }) {
  const navigate = useNavigate();

  if (!worksheet) return null;

  const lvl = LEVEL_STYLES[worksheet.difficultyLevel] ?? LEVEL_STYLES.easy;

  const handleClick = () => {
    navigate(`/student/worksheets/${worksheet._id}?fromFeedback=${feedbackId}`);
  };

  return (
    <div className="mx-4 mb-3 rounded-xl p-3 flex items-center gap-3"
      style={{ background: '#7c3aed12', border: '1px solid #7c3aed33' }}>
      {worksheet.thumbnailUrl ? (
        <img src={worksheet.thumbnailUrl} alt=""
          className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
      ) : (
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
          style={{ background: '#7c3aed22' }}>📄</div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold mb-0.5" style={{ color: '#8b8ab8' }}>
          👉 Practice Assigned by Teacher
        </p>
        <p className="text-sm font-black truncate" style={{ color: '#e2e8f0' }}>
          {worksheet.title}
        </p>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full"
          style={{ background: lvl.bg, color: lvl.color }}>{lvl.label}</span>
      </div>

      <button
        onClick={handleClick}
        className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-black
                   text-white flex-shrink-0 transition-all duration-200"
        style={{
          background:  'linear-gradient(135deg,#7c3aed,#a78bfa)',
          fontFamily:  'Nunito, sans-serif',
          whiteSpace:  'nowrap',
        }}
      >
        ▶ Start Practice
      </button>
    </div>
  );
}

export function LevelBadge({ finalLevel, autoScore }) {
  if (!finalLevel) return null;

  const STYLES = {
    beginner: { color: '#f87171', bg: '#f8717118', border: '#f8717133', icon: '🔴' },
    medium:   { color: '#fbbf24', bg: '#fbbf2418', border: '#fbbf2433', icon: '🟡' },
    advanced: { color: '#34d399', bg: '#34d39918', border: '#34d39933', icon: '🟢' },
  };
  const s = STYLES[finalLevel] ?? STYLES.beginner;

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
      style={{ background: s.bg, border: `1px solid ${s.border}`, display: 'inline-flex' }}>
      <span className="text-sm">{s.icon}</span>
      <div>
        <p className="text-xs font-black capitalize" style={{ color: s.color }}>
          {finalLevel} Level
        </p>
        {autoScore != null && (
          <p className="text-xs" style={{ color: '#6b7280', fontSize: '10px' }}>
            Score: {autoScore}/100
          </p>
        )}
      </div>
    </div>
  );
}

export function LevelProgressBanner({ history = [] }) {
  const improved = history.filter(h => h.improved);
  if (improved.length === 0) return null;

  return (
    <div className="mx-4 mb-3">
      {improved.map((h, i) => (
        <motion.div
          key={h.subject}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className="flex items-center gap-2 rounded-xl px-3 py-2 mb-2"
          style={{ background: '#34d39912', border: '1px solid #34d39933' }}
        >
          <span className="text-lg">🎉</span>
          <p className="text-xs font-black" style={{ color: '#34d399' }}>
            You improved in <strong>{h.subject}</strong>:{' '}
            <span className="capitalize">{h.firstLevel}</span>
            {' → '}
            <span className="capitalize">{h.lastLevel}</span>!
          </p>
        </motion.div>
      ))}
    </div>
  );
}

export function RetryButton({ worksheetId }) {
  const navigate = useNavigate();
  if (!worksheetId) return null;

  return (
    <button
      onClick={() => navigate(`/student/worksheets/${worksheetId}?retry=true`)}
      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black"
      style={{
        background:  '#60a5fa18',
        border:      '1px solid #60a5fa33',
        color:       '#60a5fa',
        fontFamily:  'Nunito, sans-serif',
      }}
    >
      🔁 Try Again
    </button>
  );
}
