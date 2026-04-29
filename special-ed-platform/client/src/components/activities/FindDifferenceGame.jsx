import { useState, useEffect } from 'react';

/* ════════════════════════════════════════════════════════════════
   🔍 FIND THE DIFFERENCE GAME
   Visual attention game where students find the odd/different emoji
   in a grid of identical emojis.
   Difficulty scales the grid size: 2x2 (easy), 3x3 (medium), 4x4 (advanced)
════════════════════════════════════════════════════════════════ */

const PAIRS = [
  { p: '🐶', d: '🐺' }, { p: '🍎', d: '🍅' }, { p: '🚗', d: '🚙' },
  { p: '⚽', d: '🏀' }, { p: '🌞', d: '🌝' }, { p: '😀', d: '😃' },
  { p: '🌲', d: '🌳' }, { p: '🍔', d: '🥪' }, { p: '🐼', d: '🐻' },
  { p: '⏰', d: '🕰️' }, { p: '🍓', d: '🍒' }, { p: '✈️', d: '🚁' }
];

export default function FindDifferenceGame({ difficulty, category, onComplete, onCorrect, darkMode, actColor }) {
  const gridSize = difficulty === 'advanced' ? 4 : difficulty === 'medium' ? 3 : 2;
  const totalItems = gridSize * gridSize;
  const totalRounds = difficulty === 'advanced' ? 6 : difficulty === 'medium' ? 5 : 4;
  
  const [rounds, setRounds] = useState([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(null);
  
  const D = darkMode;

  useEffect(() => {
    const shuffledPairs = [...PAIRS].sort(() => Math.random() - 0.5).slice(0, totalRounds);
    const generatedRounds = shuffledPairs.map(pair => {
      const oddIndex = Math.floor(Math.random() * totalItems);
      return { ...pair, oddIndex };
    });
    setRounds(generatedRounds);
    setCurrentRound(0);
    setCorrect(0);
    setWrong(0);
    setShowFeedback(false);
    setSelectedIndex(null);
  }, [difficulty, totalItems, totalRounds]);

  const handleSelect = (idx) => {
    if (showFeedback) return;
    setSelectedIndex(idx);
    setShowFeedback(true);
    
    const isCorrect = idx === rounds[currentRound].oddIndex;
    if (isCorrect) {
      setCorrect(c => c + 1);
      onCorrect?.();
    } else {
      setWrong(w => w + 1);
    }

    setTimeout(() => {
      if (currentRound + 1 >= totalRounds) {
        const totalCorrect = correct + (isCorrect ? 1 : 0);
        const totalAttempts = totalCorrect + wrong + (!isCorrect ? 1 : 0);
        onComplete?.({
          accuracy: totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0,
          correct: totalCorrect,
          total: totalAttempts,
          completionRate: 100
        });
      } else {
        setCurrentRound(r => r + 1);
        setShowFeedback(false);
        setSelectedIndex(null);
      }
    }, 1000);
  };

  if (rounds.length === 0) return null;
  const round = rounds[currentRound];
  if (!round) return null;

  const itemSize = difficulty === 'advanced' ? 60 : difficulty === 'medium' ? 80 : 100;

  return (
    <div style={{ maxWidth: 500, width: '100%', textAlign: 'center' }}>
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
          <span style={{ fontSize: 14 }}>🎯</span>
          <span style={{ fontFamily: "'Fredoka One',cursive", fontSize: 14, color: D ? '#fff' : '#1e293b' }}>
            Round {currentRound + 1}/{totalRounds}
          </span>
        </div>
      </div>

      <div style={{
        background: D ? 'rgba(255,255,255,.05)' : '#fff',
        borderRadius: 24, padding: '32px',
        border: `2px solid ${D ? 'rgba(255,255,255,.08)' : '#f1f5f9'}`,
        boxShadow: '0 8px 32px rgba(0,0,0,.06)',
        animation: 'aeSlideUp .4s ease',
        display: 'inline-block'
      }}>
        <h3 style={{
          fontFamily: "'Fredoka One',cursive", fontSize: 20, color: D ? '#fff' : '#1e293b',
          marginBottom: 24
        }}>Find the odd one out!</h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${gridSize}, ${itemSize}px)`,
          gap: 12,
          justifyContent: 'center',
          margin: '0 auto'
        }}>
          {Array.from({ length: totalItems }).map((_, idx) => {
            const isOdd = idx === round.oddIndex;
            const emoji = isOdd ? round.d : round.p;
            const isSelected = selectedIndex === idx;
            
            let bg = D ? 'rgba(255,255,255,.06)' : '#f8fafc';
            let bd = D ? 'rgba(255,255,255,.1)' : '#e2e8f0';
            
            if (showFeedback) {
              if (isSelected && isOdd) { bg = '#10b98120'; bd = '#10b981'; }
              else if (isSelected && !isOdd) { bg = '#ef444420'; bd = '#ef4444'; }
              else if (isOdd) { bg = '#10b98110'; bd = '#10b98155'; }
            }

            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                disabled={showFeedback}
                style={{
                  width: itemSize, height: itemSize,
                  fontSize: itemSize * 0.5,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: bg, border: `3px solid ${bd}`, borderRadius: 16,
                  cursor: showFeedback ? 'default' : 'pointer',
                  transition: 'all .2s',
                  transform: showFeedback && isSelected ? (isOdd ? 'scale(1.1)' : 'scale(0.95)') : 'none',
                }}
                onMouseEnter={e => { if(!showFeedback) { e.currentTarget.style.transform = 'scale(1.05)'; e.currentTarget.style.borderColor = actColor; } }}
                onMouseLeave={e => { if(!showFeedback) { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = bd; } }}
              >
                {emoji}
                {showFeedback && isOdd && <span style={{ position: 'absolute', top: 4, right: 6, fontSize: 14 }}>✓</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
