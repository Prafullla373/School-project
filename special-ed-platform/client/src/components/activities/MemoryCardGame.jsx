import { useState, useEffect, useRef, useCallback } from 'react';

/* ════════════════════════════════════════════════════════════════
   🃏 MEMORY CARD GAME
   Interactive card matching game with 3D flip animations.
   Difficulty: beginner (3×4=6 pairs), medium (4×4=8 pairs), advanced (5×4=10 pairs)
════════════════════════════════════════════════════════════════ */

const CARD_SETS = {
  animals: ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸'],
  fruits:  ['🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🍒','🍑','🥭','🍍','🥝','🫐'],
  shapes:  ['🔴','🟠','🟡','🟢','🔵','🟣','🟤','⬛','🔶','🔷','💠','🔺','♦️','♥️'],
  nature:  ['🌸','🌻','🌹','🌺','🌷','🍀','🌿','🦋','🐝','🌈','☀️','🌙','⭐','🍄'],
  vehicles:['🚗','🚕','🚌','🚎','🚑','🚒','🏎️','🚓','🚐','🛻','✈️','🚀','🛸','⛵'],
  food:    ['🍕','🍔','🌮','🍟','🌭','🍿','🧁','🍩','🍪','🎂','🍰','🧀','🥐','🥨'],
};

function getCardPool(category) {
  const cat = (category || '').toLowerCase();
  if (cat.includes('animal') || cat.includes('science') || cat.includes('nature')) return CARD_SETS.animals;
  if (cat.includes('fruit') || cat.includes('food') || cat.includes('knowledge')) return CARD_SETS.fruits;
  if (cat.includes('shape') || cat.includes('geometry') || cat.includes('math') || cat.includes('number')) return CARD_SETS.shapes;
  if (cat.includes('colour') || cat.includes('color') || cat.includes('sensory')) return CARD_SETS.nature;
  if (cat.includes('motor') || cat.includes('movement')) return CARD_SETS.vehicles;
  return CARD_SETS.food;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function MemoryCardGame({ difficulty, category, onComplete, onCorrect, darkMode, actColor }) {
  const pairCount = difficulty === 'advanced' ? 10 : difficulty === 'medium' ? 8 : 6;
  const cols = difficulty === 'advanced' ? 5 : 4;
  const pool = getCardPool(category);

  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [totalFlips, setTotalFlips] = useState(0);
  const [matchCount, setMatchCount] = useState(0);
  const [locked, setLocked] = useState(false);
  const [shakeIds, setShakeIds] = useState([]);

  const D = darkMode;

  // Initialize cards
  useEffect(() => {
    const selected = shuffleArray(pool).slice(0, pairCount);
    const deck = shuffleArray([...selected, ...selected].map((emoji, idx) => ({
      id: idx,
      emoji,
      pairId: selected.indexOf(emoji),
    })));
    setCards(deck);
    setFlipped([]);
    setMatched([]);
    setTotalFlips(0);
    setMatchCount(0);
  }, [difficulty]);

  // Check for match
  useEffect(() => {
    if (flipped.length !== 2) return;
    setLocked(true);
    const [a, b] = flipped;
    const cardA = cards[a];
    const cardB = cards[b];

    if (cardA.emoji === cardB.emoji) {
      // Match!
      setTimeout(() => {
        setMatched(m => [...m, a, b]);
        setMatchCount(c => c + 1);
        setFlipped([]);
        setLocked(false);
        onCorrect?.();

        // Check completion
        if (matched.length + 2 === cards.length) {
          const acc = Math.round((pairCount / ((totalFlips + 1) / 2)) * 100);
          const clampedAcc = Math.min(100, acc);
          setTimeout(() => {
            onComplete?.({
              accuracy: clampedAcc,
              correct: pairCount,
              total: Math.ceil((totalFlips + 1) / 2),
              completionRate: 100,
            });
          }, 500);
        }
      }, 500);
    } else {
      // No match
      setTimeout(() => {
        setShakeIds([a, b]);
        setTimeout(() => {
          setFlipped([]);
          setShakeIds([]);
          setLocked(false);
        }, 600);
      }, 800);
    }
  }, [flipped]);

  const handleClick = (index) => {
    if (locked || flipped.includes(index) || matched.includes(index)) return;
    setTotalFlips(f => f + 1);
    setFlipped(f => [...f, index]);
  };

  const isFlipped = (index) => flipped.includes(index) || matched.includes(index);
  const isMatched = (index) => matched.includes(index);
  const isShaking = (index) => shakeIds.includes(index);

  const cardSize = difficulty === 'advanced' ? 72 : difficulty === 'medium' ? 82 : 90;

  return (
    <div style={{ maxWidth: 640, width: '100%' }}>
      {/* Stats bar */}
      <div style={{
        display: 'flex', justifyContent: 'center', gap: 20, marginBottom: 24,
        animation: 'aeSlideUp .4s ease',
      }}>
        <div style={{
          background: D ? 'rgba(255,255,255,.06)' : '#fff',
          borderRadius: 14, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 8,
          border: `1.5px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`,
        }}>
          <span style={{ fontSize: 18 }}>🃏</span>
          <span style={{ fontFamily: "'Fredoka One',cursive", fontSize: 16, color: D ? '#fff' : '#1e293b' }}>
            {matchCount}/{pairCount} Pairs
          </span>
        </div>
        <div style={{
          background: D ? 'rgba(255,255,255,.06)' : '#fff',
          borderRadius: 14, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 8,
          border: `1.5px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`,
        }}>
          <span style={{ fontSize: 18 }}>👆</span>
          <span style={{ fontFamily: "'Fredoka One',cursive", fontSize: 16, color: D ? '#fff' : '#1e293b' }}>
            {totalFlips} Flips
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{
        background: D ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)',
        borderRadius: 99, height: 10, marginBottom: 24, overflow: 'hidden',
      }}>
        <div style={{
          width: `${cards.length > 0 ? (matched.length / cards.length) * 100 : 0}%`,
          height: '100%', borderRadius: 99, transition: 'width .5s ease',
          background: `linear-gradient(90deg,${actColor},#a855f7)`,
          boxShadow: `0 0 14px ${actColor}44`,
        }} />
      </div>

      {/* Card Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, ${cardSize}px)`,
        gap: difficulty === 'advanced' ? 8 : 10,
        justifyContent: 'center',
      }}>
        {cards.map((card, idx) => (
          <div
            key={card.id}
            onClick={() => handleClick(idx)}
            style={{
              width: cardSize, height: cardSize, perspective: 600,
              cursor: isFlipped(idx) ? 'default' : 'pointer',
              animation: `aeSlideUp .4s ease ${idx * 0.03}s both`,
            }}
          >
            <div style={{
              width: '100%', height: '100%', position: 'relative',
              transformStyle: 'preserve-3d',
              transition: 'transform .5s cubic-bezier(.4,0,.2,1)',
              transform: isFlipped(idx) ? 'rotateY(180deg)' : 'rotateY(0deg)',
              animation: isShaking(idx) ? 'mcShake .4s ease' : isMatched(idx) ? 'mcMatch .4s ease' : 'none',
            }}>
              {/* Card Back */}
              <div style={{
                position: 'absolute', inset: 0, backfaceVisibility: 'hidden',
                borderRadius: 16,
                background: `linear-gradient(135deg,${actColor},${actColor}cc)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: `0 4px 16px ${actColor}30`,
                border: `2px solid ${actColor}44`,
                fontSize: cardSize * 0.35,
                transition: 'all .2s',
              }}>
                <span style={{ filter: 'brightness(2)', opacity: 0.6 }}>❓</span>
              </div>

              {/* Card Front */}
              <div style={{
                position: 'absolute', inset: 0, backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)', borderRadius: 16,
                background: isMatched(idx)
                  ? (D ? 'rgba(16,185,129,.15)' : '#10b98118')
                  : (D ? 'rgba(255,255,255,.08)' : '#fff'),
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: `2px solid ${isMatched(idx) ? '#10b98166' : D ? 'rgba(255,255,255,.15)' : '#e2e8f0'}`,
                boxShadow: isMatched(idx) ? '0 0 20px rgba(16,185,129,.3)' : '0 4px 16px rgba(0,0,0,.08)',
                fontSize: cardSize * 0.45,
              }}>
                {card.emoji}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Keyframe animations */}
      <style>{`
        @keyframes mcShake {
          0%,100% { transform: rotateY(180deg) translateX(0); }
          25% { transform: rotateY(180deg) translateX(-8px); }
          50% { transform: rotateY(180deg) translateX(8px); }
          75% { transform: rotateY(180deg) translateX(-4px); }
        }
        @keyframes mcMatch {
          0% { transform: rotateY(180deg) scale(1); }
          50% { transform: rotateY(180deg) scale(1.15); }
          100% { transform: rotateY(180deg) scale(1); }
        }
      `}</style>
    </div>
  );
}
