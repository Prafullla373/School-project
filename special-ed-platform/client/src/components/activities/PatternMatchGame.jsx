import { useState, useEffect, useCallback } from 'react';

/* ════════════════════════════════════════════════════════════════
   🔍 PATTERN MATCH GAME
   Visual pattern completion — find what comes next in a sequence.
   Difficulty: beginner (3 items), medium (4 items), advanced (5 items)
   5 rounds per game.
════════════════════════════════════════════════════════════════ */

/* ── Pattern generators by category ── */
const PATTERN_POOLS = {
  shapes: [
    { seq: ['🔴','🔵','🔴','🔵'], answer: '🔴', options: ['🔴','🟢','🔵','🟡'] },
    { seq: ['🟡','🟡','🔵','🟡','🟡'], answer: '🔵', options: ['🔵','🟡','🟢','🔴'] },
    { seq: ['🔺','⬜','🔺','⬜'], answer: '🔺', options: ['🔺','⬛','🔶','🔷'] },
    { seq: ['🟢','🟢','🟡','🟢','🟢'], answer: '🟡', options: ['🟡','🟢','🔴','🔵'] },
    { seq: ['🔷','🔶','🔷','🔶'], answer: '🔷', options: ['🔷','🔴','🟢','🔶'] },
    { seq: ['⬛','⬜','⬛','⬜'], answer: '⬛', options: ['⬛','🔴','⬜','🟡'] },
    { seq: ['🔴','🟡','🔵','🔴','🟡'], answer: '🔵', options: ['🔵','🔴','🟡','🟢'] },
    { seq: ['🟣','🟣','🟠','🟣','🟣'], answer: '🟠', options: ['🟠','🟣','🔵','🟤'] },
  ],
  animals: [
    { seq: ['🐶','🐱','🐶','🐱'], answer: '🐶', options: ['🐶','🐭','🐱','🐰'] },
    { seq: ['🐸','🐸','🐰','🐸','🐸'], answer: '🐰', options: ['🐰','🐸','🐶','🐱'] },
    { seq: ['🦁','🐯','🦁','🐯'], answer: '🦁', options: ['🦁','🐻','🐯','🐼'] },
    { seq: ['🐮','🐷','🐔','🐮','🐷'], answer: '🐔', options: ['🐔','🐮','🐷','🐴'] },
    { seq: ['🐠','🐙','🐠','🐙'], answer: '🐠', options: ['🐠','🦀','🐙','🐢'] },
    { seq: ['🐝','🦋','🐝','🦋'], answer: '🐝', options: ['🐝','🐛','🦋','🐞'] },
    { seq: ['🐘','🐘','🦒','🐘','🐘'], answer: '🦒', options: ['🦒','🐘','🦁','🐯'] },
    { seq: ['🐕','🐈','🐇','🐕','🐈'], answer: '🐇', options: ['🐇','🐕','🐈','🐿️'] },
  ],
  numbers: [
    { seq: ['1️⃣','2️⃣','3️⃣','4️⃣'], answer: '5️⃣', options: ['5️⃣','6️⃣','3️⃣','7️⃣'] },
    { seq: ['2️⃣','4️⃣','6️⃣','8️⃣'], answer: '🔟', options: ['🔟','9️⃣','7️⃣','5️⃣'] },
    { seq: ['1️⃣','1️⃣','2️⃣','2️⃣','3️⃣'], answer: '3️⃣', options: ['3️⃣','4️⃣','1️⃣','2️⃣'] },
    { seq: ['5️⃣','4️⃣','3️⃣','2️⃣'], answer: '1️⃣', options: ['1️⃣','0️⃣','6️⃣','3️⃣'] },
    { seq: ['1️⃣','3️⃣','5️⃣','7️⃣'], answer: '9️⃣', options: ['9️⃣','8️⃣','6️⃣','🔟'] },
    { seq: ['2️⃣','2️⃣','4️⃣','4️⃣','6️⃣'], answer: '6️⃣', options: ['6️⃣','8️⃣','4️⃣','7️⃣'] },
    { seq: ['🔟','8️⃣','6️⃣','4️⃣'], answer: '2️⃣', options: ['2️⃣','3️⃣','1️⃣','5️⃣'] },
    { seq: ['3️⃣','6️⃣','9️⃣'], answer: '🔟', options: ['🔟','8️⃣','7️⃣','5️⃣'] },
  ],
  colors: [
    { seq: ['❤️','🧡','💛','💚'], answer: '💙', options: ['💙','💜','❤️','🤍'] },
    { seq: ['🟥','🟧','🟨','🟩'], answer: '🟦', options: ['🟦','🟥','🟪','🟧'] },
    { seq: ['🌸','🌸','🌼','🌸','🌸'], answer: '🌼', options: ['🌼','🌸','🌹','🌻'] },
    { seq: ['🍎','🍊','🍎','🍊'], answer: '🍎', options: ['🍎','🍋','🍊','🍇'] },
    { seq: ['💜','💜','💛','💜','💜'], answer: '💛', options: ['💛','💜','💚','❤️'] },
    { seq: ['🔴','🔴','🔵','🔵','🔴'], answer: '🔴', options: ['🔴','🔵','🟡','🟢'] },
    { seq: ['🌈','☀️','🌈','☀️'], answer: '🌈', options: ['🌈','⭐','☀️','🌙'] },
    { seq: ['🩵','🩷','🩵','🩷'], answer: '🩵', options: ['🩵','❤️','🩷','💚'] },
  ],
  general: [
    { seq: ['⭐','🌙','⭐','🌙'], answer: '⭐', options: ['⭐','☀️','🌙','💫'] },
    { seq: ['🌞','🌞','🌛','🌞','🌞'], answer: '🌛', options: ['🌛','🌞','⭐','☁️'] },
    { seq: ['🎵','🎶','🎵','🎶'], answer: '🎵', options: ['🎵','🎸','🎶','🥁'] },
    { seq: ['🏠','🏫','🏥','🏠','🏫'], answer: '🏥', options: ['🏥','🏠','🏫','🏪'] },
    { seq: ['✅','❌','✅','❌'], answer: '✅', options: ['✅','⭕','❌','➡️'] },
    { seq: ['🔑','🔒','🔑','🔒'], answer: '🔑', options: ['🔑','🔓','🔒','🗝️'] },
    { seq: ['📱','💻','📱','💻'], answer: '📱', options: ['📱','⌨️','💻','🖥️'] },
    { seq: ['🎁','🎁','🎈','🎁','🎁'], answer: '🎈', options: ['🎈','🎁','🎉','🎊'] },
  ],
};

function getPool(category) {
  const cat = (category || '').toLowerCase();
  if (cat.includes('shape') || cat.includes('geometry')) return PATTERN_POOLS.shapes;
  if (cat.includes('animal') || cat.includes('science') || cat.includes('nature')) return PATTERN_POOLS.animals;
  if (cat.includes('number') || cat.includes('math') || cat.includes('count')) return PATTERN_POOLS.numbers;
  if (cat.includes('colour') || cat.includes('color')) return PATTERN_POOLS.colors;
  return PATTERN_POOLS.general;
}

function shuffleOptions(options) {
  const a = [...options];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function PatternMatchGame({ difficulty, category, onComplete, onCorrect, darkMode, actColor }) {
  const totalRounds = difficulty === 'advanced' ? 7 : difficulty === 'medium' ? 6 : 5;
  const pool = getPool(category);

  const [rounds, setRounds] = useState([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);

  const D = darkMode;

  // Initialize rounds
  useEffect(() => {
    const shuffled = [...pool].sort(() => Math.random() - .5).slice(0, totalRounds);
    setRounds(shuffled.map(r => ({
      ...r,
      shuffledOptions: shuffleOptions(r.options),
    })));
    setCurrentRound(0);
    setCorrect(0);
    setWrong(0);
    setStreak(0);
  }, [difficulty]);

  const handleSelect = (option) => {
    if (showResult || !rounds[currentRound]) return;
    const isCorrect = option === rounds[currentRound].answer;
    setSelected(option);
    setShowResult(true);

    if (isCorrect) {
      setCorrect(c => c + 1);
      setStreak(s => s + 1);
      onCorrect?.();
    } else {
      setWrong(w => w + 1);
      setStreak(0);
    }

    // Advance after delay
    setTimeout(() => {
      if (currentRound + 1 >= rounds.length) {
        // Game over
        const totalCorrect = correct + (isCorrect ? 1 : 0);
        const totalAttempts = totalCorrect + wrong + (!isCorrect ? 1 : 0);
        const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
        onComplete?.({
          accuracy,
          correct: totalCorrect,
          total: totalAttempts,
          completionRate: 100,
        });
      } else {
        setCurrentRound(r => r + 1);
        setSelected(null);
        setShowResult(false);
      }
    }, 1200);
  };

  if (rounds.length === 0) return null;
  const round = rounds[currentRound];
  if (!round) return null;

  return (
    <div style={{ maxWidth: 580, width: '100%' }}>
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
          <span style={{ fontSize: 14 }}>🎯</span>
          <span style={{ fontFamily: "'Fredoka One',cursive", fontSize: 14, color: '#10b981' }}>{correct} ✓</span>
        </div>
        <div style={{
          background: D ? 'rgba(255,255,255,.06)' : '#fff',
          borderRadius: 14, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6,
          border: `1.5px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`,
        }}>
          <span style={{ fontSize: 14 }}>❌</span>
          <span style={{ fontFamily: "'Fredoka One',cursive", fontSize: 14, color: '#ef4444' }}>{wrong}</span>
        </div>
        {streak >= 2 && (
          <div style={{
            background: 'linear-gradient(135deg,#f59e0b,#fbbf24)',
            borderRadius: 14, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6,
            boxShadow: '0 4px 16px rgba(245,158,11,.3)',
            animation: 'aePulse 1.5s ease-in-out infinite',
          }}>
            <span style={{ fontSize: 14 }}>🔥</span>
            <span style={{ fontFamily: "'Fredoka One',cursive", fontSize: 14, color: '#fff' }}>{streak} Streak!</span>
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24,
      }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: D ? 'rgba(255,255,255,.5)' : '#64748b' }}>
          Round {currentRound + 1}/{rounds.length}
        </div>
        <div style={{ flex: 1, background: D ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)', borderRadius: 99, height: 10 }}>
          <div style={{
            width: `${((currentRound + (showResult ? 1 : 0)) / rounds.length) * 100}%`,
            height: '100%', borderRadius: 99, transition: 'width .5s ease',
            background: `linear-gradient(90deg,${actColor},#a855f7)`,
            boxShadow: `0 0 12px ${actColor}44`,
          }} />
        </div>
        <div style={{ fontSize: 14, fontWeight: 900, color: actColor }}>
          {Math.round(((currentRound + (showResult ? 1 : 0)) / rounds.length) * 100)}%
        </div>
      </div>

      {/* Pattern display */}
      <div key={currentRound} style={{
        background: D ? 'rgba(255,255,255,.05)' : '#fff',
        borderRadius: 24, padding: '32px 24px',
        border: `2px solid ${D ? 'rgba(255,255,255,.08)' : '#f1f5f9'}`,
        boxShadow: '0 8px 32px rgba(0,0,0,.06)',
        animation: 'aeSlideUp .4s ease',
        marginBottom: 24,
      }}>
        {/* Title */}
        <div style={{
          textAlign: 'center', marginBottom: 24,
          fontSize: 16, fontWeight: 800, color: D ? 'rgba(255,255,255,.6)' : '#64748b',
          fontFamily: "'Fredoka One',cursive",
        }}>
          🔍 What comes next?
        </div>

        {/* Sequence */}
        <div style={{
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          gap: 12, marginBottom: 32, flexWrap: 'wrap',
        }}>
          {round.seq.map((item, i) => (
            <div key={i} style={{
              width: 64, height: 64, borderRadius: 18,
              background: D ? 'rgba(255,255,255,.06)' : '#f8fafc',
              border: `2px solid ${D ? 'rgba(255,255,255,.1)' : '#e2e8f0'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 32, animation: `aeSlideUp .3s ease ${i * 0.08}s both`,
            }}>
              {item}
            </div>
          ))}
          {/* Missing piece */}
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: showResult ? (selected === round.answer ? '#10b98118' : '#ef444418') : actColor + '12',
            border: `2px dashed ${showResult ? (selected === round.answer ? '#10b981' : '#ef4444') : actColor}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: showResult ? 32 : 24,
            animation: showResult ? 'none' : 'aePulse 1.5s ease-in-out infinite',
            color: actColor,
          }}>
            {showResult ? round.answer : '❓'}
          </div>
        </div>

        {/* Options */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12,
        }}>
          {round.shuffledOptions.map((opt, i) => {
            const isCorrectOpt = opt === round.answer;
            const isSelected = selected === opt;
            let bg, bd, shadow;

            if (showResult && isSelected && isCorrectOpt) {
              bg = '#10b98120'; bd = '#10b981'; shadow = '0 4px 20px rgba(16,185,129,.3)';
            } else if (showResult && isSelected && !isCorrectOpt) {
              bg = '#ef444420'; bd = '#ef4444'; shadow = '0 4px 20px rgba(239,68,68,.3)';
            } else if (showResult && isCorrectOpt) {
              bg = '#10b98110'; bd = '#10b98155'; shadow = 'none';
            } else {
              bg = D ? 'rgba(255,255,255,.05)' : '#f8fafc';
              bd = D ? 'rgba(255,255,255,.1)' : '#e2e8f0';
              shadow = 'none';
            }

            return (
              <button key={i} onClick={() => handleSelect(opt)}
                disabled={showResult}
                style={{
                  padding: '18px', borderRadius: 18,
                  border: `2.5px solid ${bd}`, background: bg,
                  cursor: showResult ? 'default' : 'pointer',
                  fontSize: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all .2s', boxShadow: shadow,
                  animation: `aeSlideUp .3s ease ${0.3 + i * 0.08}s both`,
                  transform: showResult && isSelected ? (isCorrectOpt ? 'scale(1.1)' : 'scale(0.95)') : 'none',
                }}
                onMouseEnter={e => { if (!showResult) { e.currentTarget.style.transform = 'translateY(-4px) scale(1.08)'; e.currentTarget.style.boxShadow = `0 8px 24px ${actColor}20`; e.currentTarget.style.borderColor = actColor; }}}
                onMouseLeave={e => { if (!showResult) { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = bd; }}}>
                {opt}
                {showResult && isCorrectOpt && <span style={{ position: 'absolute', fontSize: 14, top: 4, right: 8 }}>✓</span>}
              </button>
            );
          })}
        </div>

        {/* Feedback message */}
        {showResult && (
          <div style={{
            textAlign: 'center', marginTop: 20,
            animation: 'aeSlideUp .3s ease',
          }}>
            <div style={{
              fontSize: 18, fontWeight: 900,
              fontFamily: "'Fredoka One',cursive",
              color: selected === round.answer ? '#10b981' : '#ef4444',
            }}>
              {selected === round.answer
                ? (streak >= 3 ? '🔥 On Fire!' : streak >= 2 ? '⭐ Great!' : '✅ Correct!')
                : '❌ Not quite!'
              }
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
