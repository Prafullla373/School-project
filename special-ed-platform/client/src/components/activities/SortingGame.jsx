import { useState, useEffect, useCallback } from 'react';

/* ════════════════════════════════════════════════════════════════
   🗂️ SORTING GAME
   Click-to-sort items into the correct category buckets.
   Difficulty: beginner (6 items, 2 buckets), medium (8 items, 3 buckets),
               advanced (10 items, 3 buckets)
════════════════════════════════════════════════════════════════ */

const SORTING_SETS = {
  animals_habitat: {
    buckets: [
      { name: 'Land 🏔️', color: '#10b981', items: ['🐶','🐱','🐘','🦁','🐻','🐯'] },
      { name: 'Water 🌊', color: '#3b82f6', items: ['🐟','🐙','🐳','🦈','🐢','🐬'] },
      { name: 'Sky 🌤️', color: '#0ea5e9', items: ['🦅','🦜','🕊️','🦆','🐝','🦋'] },
    ],
  },
  fruits_veggies: {
    buckets: [
      { name: 'Fruits 🍎', color: '#ef4444', items: ['🍎','🍐','🍊','🍌','🍇','🍓'] },
      { name: 'Veggies 🥕', color: '#10b981', items: ['🥕','🥦','🌽','🥒','🍆','🌶️'] },
    ],
  },
  colors_warm_cool: {
    buckets: [
      { name: 'Warm 🔥', color: '#ef4444', items: ['🔴','🟠','🟡','❤️','🧡','💛'] },
      { name: 'Cool ❄️', color: '#3b82f6', items: ['🔵','🟢','🟣','💙','💚','💜'] },
    ],
  },
  shapes_sides: {
    buckets: [
      { name: 'Round ⭕', color: '#7c3aed', items: ['⚽','🏀','🌕','🔴','🟣','⚪'] },
      { name: 'Angular 🔺', color: '#f59e0b', items: ['🔺','🔷','🔶','💠','⬛','⬜'] },
      { name: 'Star ⭐', color: '#ec4899', items: ['⭐','🌟','✨','💫','🔯','✴️'] },
    ],
  },
  big_small: {
    buckets: [
      { name: 'Big 🐘', color: '#7c3aed', items: ['🐘','🦒','🐳','🏠','🚌','🌳'] },
      { name: 'Small 🐜', color: '#10b981', items: ['🐜','🐝','🐛','🍎','🔑','🌸'] },
    ],
  },
  emotions: {
    buckets: [
      { name: 'Happy 😊', color: '#f59e0b', items: ['😊','😄','🥳','😍','🤩','🥰'] },
      { name: 'Sad 😢', color: '#3b82f6', items: ['😢','😞','😔','😟','🥺','😿'] },
      { name: 'Angry 😠', color: '#ef4444', items: ['😠','😤','🤬','😡','💢','👿'] },
    ],
  },
};

function getSortingSet(category) {
  const cat = (category || '').toLowerCase();
  if (cat.includes('animal') || cat.includes('science') || cat.includes('nature')) return SORTING_SETS.animals_habitat;
  if (cat.includes('fruit') || cat.includes('food') || cat.includes('knowledge')) return SORTING_SETS.fruits_veggies;
  if (cat.includes('colour') || cat.includes('color')) return SORTING_SETS.colors_warm_cool;
  if (cat.includes('shape') || cat.includes('geometry')) return SORTING_SETS.shapes_sides;
  if (cat.includes('emotion') || cat.includes('social') || cat.includes('sel')) return SORTING_SETS.emotions;
  if (cat.includes('count') || cat.includes('odd') || cat.includes('number') || cat.includes('math')) return SORTING_SETS.big_small;
  return SORTING_SETS.fruits_veggies;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function SortingGame({ difficulty, category, onComplete, onCorrect, darkMode, actColor }) {
  const D = darkMode;
  const sortSet = getSortingSet(category);
  const bucketCount = difficulty === 'beginner' ? Math.min(sortSet.buckets.length, 2) : sortSet.buckets.length;
  const itemsPerBucket = difficulty === 'advanced' ? 4 : difficulty === 'medium' ? 3 : 3;

  const [buckets, setBuckets] = useState([]);
  const [items, setItems] = useState([]);
  const [currentItem, setCurrentItem] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [feedback, setFeedback] = useState(null); // { type: 'correct'|'wrong', bucketIdx }
  const [sorted, setSorted] = useState([]);
  const [hovBucket, setHovBucket] = useState(null);
  const [itemAnim, setItemAnim] = useState('');

  // Initialize game
  useEffect(() => {
    const usedBuckets = sortSet.buckets.slice(0, bucketCount).map(b => ({
      ...b,
      items: shuffleArray(b.items).slice(0, itemsPerBucket),
    }));
    setBuckets(usedBuckets);

    // Create item list with correct bucket reference
    const allItems = [];
    usedBuckets.forEach((bucket, bIdx) => {
      bucket.items.forEach(item => {
        allItems.push({ emoji: item, correctBucket: bIdx });
      });
    });
    setItems(shuffleArray(allItems));
    setCurrentItem(0);
    setCorrect(0);
    setWrong(0);
    setSorted([]);
  }, [difficulty]);

  const handleBucketClick = (bucketIdx) => {
    if (feedback || currentItem >= items.length) return;
    const item = items[currentItem];
    const isCorrect = item.correctBucket === bucketIdx;

    if (isCorrect) {
      setCorrect(c => c + 1);
      onCorrect?.();
      setFeedback({ type: 'correct', bucketIdx });
      setItemAnim('sgCorrect');
    } else {
      setWrong(w => w + 1);
      setFeedback({ type: 'wrong', bucketIdx });
      setItemAnim('sgWrong');
    }

    setSorted(s => [...s, { ...item, placedIn: bucketIdx, isCorrect }]);

    setTimeout(() => {
      setFeedback(null);
      setItemAnim('');
      const next = currentItem + 1;
      if (next >= items.length) {
        // Game complete
        const totalCorrect = correct + (isCorrect ? 1 : 0);
        const totalAttempts = totalCorrect + wrong + (!isCorrect ? 1 : 0);
        const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
        setTimeout(() => {
          onComplete?.({
            accuracy,
            correct: totalCorrect,
            total: totalAttempts,
            completionRate: 100,
          });
        }, 300);
      } else {
        setCurrentItem(next);
      }
    }, 800);
  };

  const totalItems = items.length;
  const progressPct = totalItems > 0 ? (currentItem / totalItems) * 100 : 0;

  return (
    <div style={{ maxWidth: 640, width: '100%' }}>
      {/* Stats bar */}
      <div style={{
        display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 20,
        animation: 'aeSlideUp .4s ease',
      }}>
        <div style={{
          background: D ? 'rgba(255,255,255,.06)' : '#fff',
          borderRadius: 14, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6,
          border: `1.5px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`,
        }}>
          <span style={{ fontSize: 14 }}>✅</span>
          <span style={{ fontFamily: "'Fredoka One',cursive", fontSize: 14, color: '#10b981' }}>{correct}</span>
        </div>
        <div style={{
          background: D ? 'rgba(255,255,255,.06)' : '#fff',
          borderRadius: 14, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6,
          border: `1.5px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`,
        }}>
          <span style={{ fontSize: 14 }}>❌</span>
          <span style={{ fontFamily: "'Fredoka One',cursive", fontSize: 14, color: '#ef4444' }}>{wrong}</span>
        </div>
        <div style={{
          background: D ? 'rgba(255,255,255,.06)' : '#fff',
          borderRadius: 14, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6,
          border: `1.5px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`,
        }}>
          <span style={{ fontSize: 14 }}>📦</span>
          <span style={{ fontFamily: "'Fredoka One',cursive", fontSize: 14, color: D ? '#fff' : '#1e293b' }}>
            {currentItem}/{totalItems}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{
        background: D ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)',
        borderRadius: 99, height: 10, marginBottom: 24, overflow: 'hidden',
      }}>
        <div style={{
          width: `${progressPct}%`,
          height: '100%', borderRadius: 99, transition: 'width .5s ease',
          background: `linear-gradient(90deg,${actColor},#a855f7)`,
          boxShadow: `0 0 14px ${actColor}44`,
        }} />
      </div>

      {/* Current Item to sort */}
      {currentItem < totalItems && (
        <div style={{
          textAlign: 'center', marginBottom: 32,
          animation: 'aeSlideUp .4s ease',
        }}>
          <div style={{
            fontSize: 13, fontWeight: 800, color: D ? 'rgba(255,255,255,.5)' : '#64748b',
            fontFamily: "'Fredoka One',cursive", marginBottom: 12,
          }}>
            🗂️ Where does this belong?
          </div>
          <div key={currentItem} style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 100, height: 100, borderRadius: 28,
            background: D ? 'rgba(255,255,255,.06)' : '#fff',
            border: `3px solid ${actColor}44`,
            boxShadow: `0 12px 40px ${actColor}20`,
            fontSize: 56,
            animation: itemAnim === 'sgCorrect' ? 'sgBounce .5s ease'
              : itemAnim === 'sgWrong' ? 'sgShake .4s ease'
              : 'aeSlideUp .3s ease',
          }}>
            {items[currentItem]?.emoji}
          </div>
        </div>
      )}

      {/* Sorting Buckets */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${buckets.length}, 1fr)`,
        gap: 14,
        animation: 'aeSlideUp .4s ease .1s both',
      }}>
        {buckets.map((bucket, bIdx) => {
          const isHov = hovBucket === bIdx;
          const isFeedbackBucket = feedback?.bucketIdx === bIdx;
          const feedbackType = isFeedbackBucket ? feedback.type : null;

          // Count items sorted into this bucket
          const sortedInto = sorted.filter(s => s.placedIn === bIdx);

          return (
            <div
              key={bIdx}
              onClick={() => handleBucketClick(bIdx)}
              onMouseEnter={() => setHovBucket(bIdx)}
              onMouseLeave={() => setHovBucket(null)}
              style={{
                background: feedbackType === 'correct' ? '#10b98118'
                  : feedbackType === 'wrong' ? '#ef444418'
                  : isHov ? bucket.color + '18'
                  : D ? 'rgba(255,255,255,.04)' : '#fff',
                borderRadius: 24, padding: '24px 16px',
                border: `3px solid ${
                  feedbackType === 'correct' ? '#10b981'
                  : feedbackType === 'wrong' ? '#ef4444'
                  : isHov ? bucket.color
                  : D ? 'rgba(255,255,255,.08)' : '#e2e8f0'
                }`,
                cursor: currentItem < totalItems ? 'pointer' : 'default',
                transition: 'all .25s cubic-bezier(.4,0,.2,1)',
                transform: isHov && currentItem < totalItems ? 'translateY(-6px) scale(1.03)' : feedbackType === 'wrong' ? 'translateX(0)' : 'none',
                boxShadow: isHov ? `0 12px 36px ${bucket.color}25` : feedbackType === 'correct' ? '0 0 24px rgba(16,185,129,.3)' : '0 4px 16px rgba(0,0,0,.05)',
                textAlign: 'center',
                animation: feedbackType === 'wrong' ? 'sgShake .4s ease' : 'none',
                minHeight: 160,
                display: 'flex', flexDirection: 'column', alignItems: 'center',
              }}
            >
              {/* Bucket header */}
              <div style={{
                fontFamily: "'Fredoka One',cursive", fontSize: 18, color: bucket.color,
                marginBottom: 12, transition: 'all .3s',
                transform: isHov ? 'scale(1.1)' : 'none',
              }}>
                {bucket.name}
              </div>

              {/* Bucket drop zone */}
              <div style={{
                flex: 1, width: '100%',
                background: D ? 'rgba(255,255,255,.03)' : bucket.color + '08',
                borderRadius: 16, padding: '12px 8px', minHeight: 70,
                border: `2px dashed ${isHov ? bucket.color + '66' : bucket.color + '22'}`,
                display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6,
                alignContent: 'flex-start',
                transition: 'all .3s',
              }}>
                {sortedInto.map((item, i) => (
                  <div key={i} style={{
                    fontSize: 28, animation: 'sgItemDrop .4s ease',
                    filter: item.isCorrect ? 'none' : 'grayscale(.5) opacity(.5)',
                  }}>
                    {item.emoji}
                  </div>
                ))}
                {sortedInto.length === 0 && currentItem < totalItems && (
                  <div style={{
                    color: D ? 'rgba(255,255,255,.2)' : bucket.color + '44',
                    fontSize: 12, fontWeight: 700, padding: '16px 0',
                  }}>
                    Drop here
                  </div>
                )}
              </div>

              {/* Feedback indicator */}
              {feedbackType && (
                <div style={{
                  marginTop: 8, fontSize: 20,
                  animation: 'aeSlideUp .2s ease',
                }}>
                  {feedbackType === 'correct' ? '✅' : '❌'}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Keyframe animations */}
      <style>{`
        @keyframes sgBounce {
          0% { transform: scale(1); }
          40% { transform: scale(1.2) translateY(-10px); }
          60% { transform: scale(0.9); }
          80% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
        @keyframes sgShake {
          0%,100% { transform: translateX(0); }
          20% { transform: translateX(-10px); }
          40% { transform: translateX(10px); }
          60% { transform: translateX(-6px); }
          80% { transform: translateX(6px); }
        }
        @keyframes sgItemDrop {
          from { opacity: 0; transform: translateY(-20px) scale(.5); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}
