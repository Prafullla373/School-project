import { useState, useEffect } from 'react';

/* ════════════════════════════════════════════════════════════════
   🔤 WORD PUZZLE GAME
   Fill in the missing letter or spell the word based on an image.
════════════════════════════════════════════════════════════════ */

const WORDS = [
  { w: 'CAT', e: '🐱', opts: ['C','A','T','B','D','O'] },
  { w: 'DOG', e: '🐶', opts: ['D','O','G','B','P','C'] },
  { w: 'SUN', e: '🌞', opts: ['S','U','N','M','R','F'] },
  { w: 'CAR', e: '🚗', opts: ['C','A','R','B','T','M'] },
  { w: 'HAT', e: '🎩', opts: ['H','A','T','M','B','C'] },
  { w: 'COW', e: '🐮', opts: ['C','O','W','M','P','D'] },
  { w: 'PIG', e: '🐷', opts: ['P','I','G','D','O','T'] },
  { w: 'FOX', e: '🦊', opts: ['F','O','X','B','D','Z'] }
];

export default function WordPuzzleGame({ difficulty, category, onComplete, onCorrect, darkMode, actColor }) {
  const totalRounds = difficulty === 'advanced' ? 6 : difficulty === 'medium' ? 5 : 4;
  
  const [rounds, setRounds] = useState([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [spelled, setSpelled] = useState([]); // array of char
  const [completed, setCompleted] = useState(false);
  
  const D = darkMode;

  useEffect(() => {
    const shuffled = [...WORDS].sort(() => Math.random() - 0.5).slice(0, totalRounds);
    setRounds(shuffled.map(r => ({
      ...r,
      opts: [...r.opts].sort(() => Math.random() - 0.5)
    })));
    setCurrentRound(0);
    setCorrect(0);
    setWrong(0);
    setSpelled([]);
    setCompleted(false);
  }, [difficulty, totalRounds]);

  const handleLetterClick = (letter) => {
    if (completed) return;
    
    setSpelled(prev => {
      const next = [...prev, letter];
      const targetWord = rounds[currentRound].w;
      
      // Check if current spelling is correct prefix
      const isCorrectPrefix = targetWord.startsWith(next.join(''));
      
      if (!isCorrectPrefix) {
        setWrong(w => w + 1);
        return prev; // don't add incorrect letter
      }

      // If word is completely spelled
      if (next.join('') === targetWord) {
        setCorrect(c => c + 1);
        onCorrect?.();
        setCompleted(true);
        
        setTimeout(() => {
          if (currentRound + 1 >= totalRounds) {
            const totalCorrect = correct + 1;
            const totalAttempts = totalCorrect + wrong;
            onComplete?.({
              accuracy: totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0,
              correct: totalCorrect,
              total: totalAttempts,
              completionRate: 100
            });
          } else {
            setCurrentRound(r => r + 1);
            setSpelled([]);
            setCompleted(false);
          }
        }, 1200);
      }
      return next;
    });
  };

  const handleUndo = () => {
    if (spelled.length > 0 && !completed) {
      setSpelled(prev => prev.slice(0, -1));
    }
  };

  if (rounds.length === 0) return null;
  const round = rounds[currentRound];
  if (!round) return null;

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
            Word {currentRound + 1}/{totalRounds}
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
        <div style={{ fontSize: 80, marginBottom: 20, animation: completed ? 'aeBounce 1s ease' : 'none' }}>
          {round.e}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 30 }}>
          {Array.from({ length: round.w.length }).map((_, i) => (
            <div key={i} style={{
              width: 50, height: 60,
              borderBottom: `4px solid ${spelled[i] ? actColor : (D ? 'rgba(255,255,255,.2)' : '#cbd5e1')}`,
              display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
              fontSize: 40, fontFamily: "'Fredoka One',cursive", color: completed ? '#10b981' : (D ? '#fff' : '#1e293b'),
              textTransform: 'uppercase', paddingBottom: 4,
              animation: spelled[i] ? 'aeSlideUp .2s ease' : 'none'
            }}>
              {spelled[i] || ''}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {round.opts.map((letter, i) => (
            <button
              key={i}
              onClick={() => handleLetterClick(letter)}
              disabled={completed}
              style={{
                background: D ? 'rgba(255,255,255,.08)' : '#f8fafc',
                border: `2px solid ${D ? 'rgba(255,255,255,.1)' : '#e2e8f0'}`,
                borderRadius: 12, padding: 16, fontSize: 24,
                fontFamily: "'Fredoka One',cursive", color: D ? '#fff' : '#1e293b',
                cursor: completed ? 'default' : 'pointer',
                transition: 'all .2s'
              }}
              onMouseEnter={e => { if(!completed) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = actColor; } }}
              onMouseLeave={e => { if(!completed) { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = D ? 'rgba(255,255,255,.1)' : '#e2e8f0'; } }}
            >
              {letter}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
