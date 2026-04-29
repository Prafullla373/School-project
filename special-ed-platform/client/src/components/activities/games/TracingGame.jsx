import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ════════════════════════════════════════════════════════════════
   ✏️ MOTOR & TRACING GAME ENGINE v2 — Premium & Big
   Covers: Writing & Tracing — 37 sub-activities
           Sensory, Motor & Dot-to-Dot — 37 sub-activities
   Features: Real sequence tracking, explicit Named Strategy Themes
════════════════════════════════════════════════════════════════ */

function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
function shuf(arr, r) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Massive Touch Paths (Percentages)
const PATHS = {
  straight: [{x:10,y:50},{x:30,y:50},{x:50,y:50},{x:70,y:50},{x:90,y:50}],
  wave: [{x:10,y:50},{x:25,y:30},{x:50,y:70},{x:75,y:30},{x:90,y:50}],
  zigzag: [{x:10,y:30},{x:30,y:70},{x:50,y:30},{x:70,y:70},{x:90,y:30}],
  square: [{x:20,y:20},{x:50,y:20},{x:80,y:20},{x:80,y:50},{x:80,y:80},{x:50,y:80},{x:20,y:80},{x:20,y:50}],
  triangle: [{x:50,y:20},{x:65,y:50},{x:80,y:80},{x:50,y:80},{x:20,y:80},{x:35,y:50}],
  spiral: [{x:50,y:20}, {x:75,y:25}, {x:80,y:50}, {x:50,y:75}, {x:30,y:50}, {x:50,y:40}],
  circle: [{x:50,y:20}, {x:80,y:50}, {x:50,y:80}, {x:20,y:50}, {x:50,y:20}],
};

const LETTERS = [
  { char: 'A', path: [{x:50,y:20},{x:35,y:50},{x:20,y:80},{x:50,y:20},{x:65,y:50},{x:80,y:80},{x:35,y:50},{x:65,y:50}] },
  { char: 'B', path: [{x:30,y:20},{x:30,y:50},{x:30,y:80},{x:30,y:20},{x:60,y:30},{x:30,y:50},{x:60,y:65},{x:30,y:80}] },
  { char: 'C', path: [{x:70,y:30},{x:50,y:20},{x:30,y:50},{x:50,y:80},{x:70,y:70}] },
  { char: 'L', path: [{x:30,y:20},{x:30,y:50},{x:30,y:80},{x:55,y:80},{x:80,y:80}] }
];

const MAZE_LEVELS = [
  { size: 3, path: [0, 1, 4, 7, 8], obstacles: [2, 5, 3] },
  { size: 4, path: [0, 4, 8, 9, 10, 11, 15], obstacles: [1, 5, 12, 14, 6] }
];

const WORDS = ['CAT', 'BAT', 'DOG', 'SUN'];
const SENTENCES = ['I like to play', 'The sun is hot', 'Dogs can run'];

/* ── EXPLICIT NAMED STRATEGY DICTIONARY ── */
// These map exact words from seed-worksheets.js to unique visual experiences.
const EXPLICIT_THEMES = [
  { match: 'bee path to flower', type: 'trace', path: PATHS.wave, start: '🐝', end: '🌻' },
  { match: 'snail shell', type: 'trace', path: PATHS.spiral, start: '🐌', end: '🐚' },
  { match: 'fish', type: 'trace', path: PATHS.circle, start: '🐟', end: '🫧' },
  { match: 'bunny', type: 'trace', path: PATHS.circle, start: '🐇', end: '🥕' },
  { match: 'squirrel path to acorn', type: 'trace', path: PATHS.zigzag, start: '🐿️', end: '🌰' },
  { match: 'animal help it reach food', type: 'trace', path: PATHS.wave, start: '🐶', end: '🦴' },
  
  { match: 'carrot', type: 'dot', shape: '🥕' },
  { match: 'cat face', type: 'dot', shape: '🐱' },
  { match: 'donut', type: 'dot', shape: '🍩' },
  { match: 'strawberry', type: 'dot', shape: '🍓' },
  
  { match: 'chicken to chick', type: 'maze', start: '🐔', end: '🐥', block: '🌾' },
  
  { match: 'origami', type: 'origami', icon: '📄', end: '🦢' }, // Unique
  { match: 'tear & paste', type: 'paste', icon: '✂️' }, // Unique
  
  // Generic Fallback Broad-matches for Tracing
  { match: 'straight', type: 'trace', path: PATHS.straight, start: '✏️', end: '🏁' },
  { match: 'wave', type: 'trace', path: PATHS.wave, start: '✏️', end: '🏁' },
  { match: 'zigzag', type: 'trace', path: PATHS.zigzag, start: '✏️', end: '🏁' },
  { match: 'triangle', type: 'trace', path: PATHS.triangle, start: '✏️', end: '🏁' },
  { match: 'square', type: 'trace', path: PATHS.square, start: '✏️', end: '🏁' },
  { match: 'circle', type: 'trace', path: PATHS.circle, start: '✏️', end: '🏁' },
];

function getTheme(title) {
  const t = title.toLowerCase();
  for (const theme of EXPLICIT_THEMES) {
    if (t.includes(theme.match)) return theme;
  }
  return null;
}

function detect(title, cat) {
  const t = (title + ' ' + cat).toLowerCase();
  if (t.includes('dot')) return 'dot-to-dot';
  if (t.includes('maze') || t.includes('path') || t.includes('obstacle')) return 'maze';
  if (t.includes('letter') || t.includes('alphabet') || t.includes('cvc') || t.includes('name')) return 'letter-trace';
  if (t.includes('word') || t.includes('sentence') || t.includes('paragraph') || t.includes('essay')) return 'writing';
  if (t.includes('pattern') || t.includes('grid') || t.includes('pixel') || t.includes('copy')) return 'grid-copy';
  if (t.includes('mirror')) return 'mirror-draw';
  return 'path-trace'; // Fallback
}

function genRounds(title, diff, cat) {
  const theme = getTheme(title);
  const v = theme ? theme.type : detect(title, cat);
  const r = rng(title.split('').reduce((a,c)=>a+c.charCodeAt(0),0));
  const counts = diff === 'beginner' ? 4 : diff === 'medium' ? 5 : 6;
  const rounds = [];

  for (let i = 0; i < counts; i++) {
    if (theme && (theme.type === 'trace' || theme.type === 'dot' || theme.type === 'maze' || theme.type === 'origami' || theme.type === 'paste')) {
      // Use EXPLICIT THEME
      if (theme.type === 'trace') {
        const shapePath = theme.path || PATHS.wave;
        rounds.push({ type: 'trace', path: shapePath, q: `Help the ${theme.start} reach the ${theme.end}!`, start: theme.start, end: theme.end, isLetter: false });
      } else if (theme.type === 'dot') {
        rounds.push({ type: 'dot', path: PATHS.square, shapeTarget: theme.shape, q: `Connect the dots to draw the ${theme.shape}!` });
      } else if (theme.type === 'maze') {
        const lvl = MAZE_LEVELS[0];
        rounds.push({ type: 'maze', size: lvl.size, valid: lvl.path, blocks: lvl.obstacles, q: "Find the safe path!", start: theme.start, end: theme.end, block: theme.block });
      } else if (theme.type === 'origami' || theme.type === 'paste') {
        rounds.push({ type: 'special-action', icon: theme.icon, end: theme.end, action: theme.type, q: theme.type === 'origami' ? "Fold the paper!" : "Tear and paste the shapes!" });
      }
    } else {
      // Use standard fallback detection
      switch (v) {
        case 'path-trace': {
          const types = Object.keys(PATHS);
          const p = types[Math.floor(r() * types.length)];
          rounds.push({ type: 'trace', path: PATHS[p], q: `Follow the path!`, start: '🚗', end: '🏠', isLetter: false });
          break;
        }
        case 'letter-trace': {
          const l = LETTERS[Math.floor(r() * LETTERS.length)];
          rounds.push({ type: 'trace', path: l.path, q: `Trace the letter ${l.char}`, start: '✏️', end: '🏁', isLetter: true, char: l.char });
          break;
        }
        case 'dot-to-dot': {
          rounds.push({ type: 'dot', path: PATHS.square, shapeTarget: '⭐', q: `Connect the dots!` });
          break;
        }
        case 'maze': {
          const lvl = diff === 'beginner' ? MAZE_LEVELS[0] : MAZE_LEVELS[1];
          rounds.push({ type: 'maze', size: lvl.size, valid: lvl.path, blocks: lvl.obstacles, q: "Find the safe path to the Star! ⭐", start: '🏃', end: '⭐', block: '🧱' });
          break;
        }
        case 'grid-copy': {
          const size = diff==='beginner'? 3 : 4;
          const total = size * size;
          const target = new Set();
          while(target.size < Math.floor(total * 0.4)) target.add(Math.floor(r() * total));
          rounds.push({ type: 'grid', size, target: [...target], q: "Copy the exact pattern to the empty box!" });
          break;
        }
        case 'mirror-draw': {
          rounds.push({ type: 'mirror', size: 4, target: [0,4,8, 1,5], q: "Draw the mirror image on the right side!" });
          break;
        }
        case 'writing': {
          const str = (diff === 'beginner' || diff === 'medium') ? WORDS[Math.floor(r()*WORDS.length)] : SENTENCES[Math.floor(r()*SENTENCES.length)];
          rounds.push({ type: 'write', target: str, q: `Type the characters: "${str}"` });
          break;
        }
      }
    }
  }
  return rounds;
}

export default function TracingGame({ activity, difficulty, title, category, onComplete, onCorrect, onWrong, paused }) {
  const rounds = useMemo(() => genRounds(title, difficulty, category), [title, difficulty, category]);
  const [ri, setRi] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [showNext, setShowNext] = useState(false);

  const round = rounds[ri];
  if (!round) return null;

  const advance = useCallback(() => {
    if (ri + 1 >= rounds.length) {
      onComplete?.({ accuracy: Math.round((correct / Math.max(1, rounds.length)) * 100), correct, total: rounds.length });
    } else {
      setRi(p => p + 1); setShowNext(false);
    }
  }, [ri, rounds.length, correct, onComplete]);

  const handleWin = useCallback(() => {
    if (paused) return;
    setCorrect(p => p + 1);
    onCorrect?.();
    setShowNext(true);
    setTimeout(() => {
      if (ri + 1 >= rounds.length) {
        onComplete?.({ accuracy: 100, correct: correct + 1, total: rounds.length });
      }
    }, 800);
  }, [paused, ri, rounds.length, correct, onCorrect, onComplete]);

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', overflow: 'hidden', padding: '8px 12px' }}>
      
      {/* HUD Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexShrink: 0 }}>
        <div style={{ flex: 1, height: 12, background: 'rgba(255,255,255,.08)', borderRadius: 99, overflow: 'hidden' }}>
          <motion.div animate={{ width: `${((ri + 1) / rounds.length) * 100}%` }} style={{ height: '100%', borderRadius: 99, background: 'linear-gradient(90deg,#10b981,#34d399)' }} />
        </div>
        <div style={{ fontSize: 18, fontWeight: 900, color: 'rgba(255,255,255,.6)' }}>{ri + 1}/{rounds.length}</div>
      </div>

      {/* Question Text */}
      <div style={{ fontSize: 26, fontWeight: 900, color: '#fff', textAlign: 'center', marginBottom: 16, fontFamily: "'Nunito', sans-serif", letterSpacing: '0.5px', flexShrink: 0 }}>
        {round.q}
      </div>

      {/* Main Play Area */}
      <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', minHeight: 0 }}>
        <AnimatePresence mode="wait">
          <motion.div key={ri} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            
            {round.type === 'trace' && <TraceInteractive round={round} onWin={handleWin} />}
            {round.type === 'dot' && <DotToDotInteractive round={round} onWin={handleWin} />}
            {round.type === 'grid' && <GridCopyInteractive round={round} onWin={handleWin} />}
            {round.type === 'mirror' && <MirrorInteractive round={round} onWin={handleWin} />}
            {round.type === 'maze' && <MazeInteractive round={round} onWin={handleWin} />}
            {round.type === 'write' && <WriteInteractive round={round} onWin={handleWin} />}
            {round.type === 'special-action' && <SpecialInteractive round={round} onWin={handleWin} />}

          </motion.div>
        </AnimatePresence>
      </div>

      {/* Next Button */}
      {showNext && ri + 1 < rounds.length && (
        <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} onClick={advance}
          style={{ marginTop: 10, padding: '16px 48px', borderRadius: 22, border: 'none', background: '#fff', color: '#10b981', fontSize: 20, fontWeight: 900, cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,.2)', alignSelf: 'center', flexShrink: 0 }}>Next ➡️</motion.button>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   🎮 INTERACTIVE ENGINES
═══════════════════════════════════════════════════════════ */

/* ── 1. Trace engine: Bee to Flower, Squirrel to Acorn ── */
function TraceInteractive({ round, onWin }) {
  const [idx, setIdx] = useState(0);

  const hit = (i) => {
    if (i === idx) {
      setIdx(p => p + 1);
      if (i === round.path.length - 1) onWin();
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 450, aspectRatio: '1.2/1', background: 'rgba(255,255,255,.05)', borderRadius: 24 }}>
      {round.isLetter && (
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize: 280, fontWeight: 900, color: 'rgba(255,255,255,.04)', fontFamily: "'Nunito', sans-serif", zIndex:0 }}>{round.char}</div>
      )}
      <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none' }}>
        {round.path.map((p, i) => {
          if (i === 0) return null;
          return <line key={i} x1={`${round.path[i-1].x}%`} y1={`${round.path[i-1].y}%`} x2={`${p.x}%`} y2={`${p.y}%`} stroke="rgba(255,255,255,.1)" strokeWidth="12" strokeLinecap="round" strokeDasharray="16 16" />;
        })}
        {idx > 0 && round.path.slice(0, idx+1).map((p, i) => {
          if (i === 0) return null;
          return <line key={`t${i}`} x1={`${round.path[i-1].x}%`} y1={`${round.path[i-1].y}%`} x2={`${p.x}%`} y2={`${p.y}%`} stroke="#10b981" strokeWidth="12" strokeLinecap="round" />;
        })}
      </svg>
      
      {round.path.map((p, i) => {
        const isEnd = i === round.path.length - 1;
        const icon = i === 0 ? round.start : isEnd ? round.end : '👆';
        const displayIcon = (i === idx && i !== 0 && !isEnd) ? '👆' : (i < idx && i !== 0 && !isEnd) ? '' : icon;
        
        return (
          <motion.div key={i}
            onMouseEnter={() => hit(i)}
            onTouchStart={() => hit(i)}
            animate={i === idx ? { scale: [1, 1.2, 1], boxShadow: '0 0 20px #10b981' } : { scale: 1, boxShadow: 'none' }}
            transition={{ repeat: i === idx ? Infinity : 0, duration: 1 }}
            style={{
              position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%,-50%)',
              width: (i===0 || isEnd) ? 64 : 56, height: (i===0 || isEnd) ? 64 : 56, borderRadius: '50%',
              background: (i===0 || isEnd) ? 'transparent' : i < idx ? '#10b981' : i === idx ? '#fbbf24' : 'rgba(255,255,255,.15)',
              border: (i===0 || isEnd) ? 'none' : i === idx ? '4px solid #fff' : 'none',
              zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: (i===0 || isEnd) ? 48 : 24, cursor: i === idx ? 'pointer' : 'default', fontWeight: 900
            }}>
              {displayIcon}
          </motion.div>
        );
      })}
    </div>
  );
}

/* ── 2. Dot-to-Dot: Explicit shape reveal ── */
function DotToDotInteractive({ round, onWin }) {
  const [idx, setIdx] = useState(0);

  const hit = (i) => {
    if (i === idx) {
      setIdx(p => p + 1);
      if (i === round.path.length - 1) onWin();
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 450, aspectRatio: '1/1', background: 'rgba(255,255,255,.02)', borderRadius: 24, display:'flex', alignItems: 'center', justifyContent: 'center' }}>
      
      {/* Target Shape (Revealed as logic completes) */}
      <motion.div animate={{ opacity: idx >= round.path.length - 1 ? 1 : 0.1, scale: idx >= round.path.length - 1 ? 1.2 : 1 }} transition={{ duration: 1 }} style={{ position: 'absolute', fontSize: 240, zIndex: 0 }}>
        {round.shapeTarget}
      </motion.div>

      <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none' }}>
        {idx > 0 && round.path.slice(0, Math.min(idx+1, round.path.length)).map((_, i) => {
          if (i === 0) return null;
          return <line key={i} x1={`${round.path[i-1].x}%`} y1={`${round.path[i-1].y}%`} x2={`${round.path[i].x}%`} y2={`${round.path[i].y}%`} stroke="#3b82f6" strokeWidth="6" strokeLinecap="round" strokeDasharray="10 5" />;
        })}
      </svg>
      {round.path.map((p, i) => (
        <motion.div key={i} onClick={() => hit(i)}
          style={{
            position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%,-50%)',
            width: 48, height: 48, borderRadius: '50%', background: i < idx ? 'transparent' : '#fff',
            color: i < idx ? 'transparent' : '#000', fontSize: 24, fontWeight: 900,
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 10,
            border: i === idx ? '4px solid #fbbf24' : 'none',
            boxShadow: i === idx ? '0 0 16px rgba(251,191,36,.5)' : 'none'
          }}>{i + 1}</motion.div>
      ))}
    </div>
  );
}

/* ── 3. Grid Copy ── */
function GridCopyInteractive({ round, onWin }) {
  const [fill, setFill] = useState(new Set());
  const toggle = (i) => {
    const next = new Set(fill);
    if(next.has(i)) next.delete(i); else next.add(i);
    setFill(next);
    if (next.size === round.target.length && round.target.every(t => next.has(t))) onWin();
  };
  return (
    <div style={{ display: 'flex', gap: 24, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${round.size}, 1fr)`, gap: 6, background: 'rgba(255,255,255,.05)', padding: 12, borderRadius: 20 }}>
        {Array.from({length: round.size * round.size}).map((_, i) => <div key={i} style={{ width: 56, height: 56, background: round.target.includes(i) ? '#a855f7' : 'rgba(255,255,255,.1)', borderRadius: 12 }} />)}
      </div>
      <div style={{ fontSize: 36, color: '#fbbf24', fontWeight: 900 }}>→</div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${round.size}, 1fr)`, gap: 6, background: 'rgba(255,255,255,.05)', padding: 12, borderRadius: 20 }}>
        {Array.from({length: round.size * round.size}).map((_, i) => <motion.div key={i} whileTap={{ scale: 0.9 }} onClick={() => toggle(i)} style={{ width: 56, height: 56, background: fill.has(i) ? '#10b981' : 'rgba(255,255,255,.1)', borderRadius: 12, cursor: 'pointer' }} />)}
      </div>
    </div>
  );
}

/* ── 4. Mirror Draw ── */
function MirrorInteractive({ round, onWin }) {
  const [fill, setFill] = useState(new Set());
  const toggle = (i) => {
    const col = i % round.size;
    if (col < round.size / 2) return;
    const next = new Set(fill);
    if(next.has(i)) next.delete(i); else next.add(i);
    setFill(next);
    const correctSize = round.target.length;
    let correctMatches = 0;
    round.target.forEach(t => {
      const r = Math.floor(t / round.size), c = t % round.size;
      const mirrorI = r * round.size + (round.size - 1 - c);
      if (next.has(mirrorI)) correctMatches++;
    });
    if (correctMatches === correctSize && next.size === correctSize) onWin();
  };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${round.size}, 1fr)`, gap: 6, background: 'rgba(255,255,255,.05)', padding: 16, borderRadius: 24 }}>
      {Array.from({length: round.size * round.size}).map((_, i) => {
        const col = i % round.size;
        const isLeft = col < round.size / 2;
        const isTarget = round.target.includes(i), isFilled = fill.has(i);
        return <motion.div key={i} whileTap={isLeft ? {} : { scale: 0.9 }} onClick={() => toggle(i)} style={{ width: 56, height: 56, borderRadius: 12, cursor: isLeft ? 'default' : 'pointer', background: isLeft ? (isTarget ? '#3b82f6' : 'rgba(255,255,255,.05)') : (isFilled ? '#10b981' : 'rgba(255,255,255,.1)'), borderRight: col === Math.floor(round.size / 2) - 1 ? '4px dashed rgba(255,255,255,.3)' : 'none' }} />;
      })}
    </div>
  );
}

/* ── 5. Maze: Dynamic Emjois ── */
function MazeInteractive({ round, onWin }) {
  const [curr, setCurr] = useState(0);
  const move = (i) => {
    if (round.blocks.includes(i)) return;
    const r1 = Math.floor(curr / round.size), c1 = curr % round.size;
    const r2 = Math.floor(i / round.size), c2 = i % round.size;
    if (Math.abs(r1-r2) + Math.abs(c1-c2) !== 1) return;
    setCurr(i);
    if (i === round.valid[round.valid.length - 1]) onWin();
  };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${round.size}, 1fr)`, gap: 8, background: 'rgba(255,255,255,.05)', padding: 16, borderRadius: 24 }}>
      {Array.from({length: round.size * round.size}).map((_, i) => {
        const isBlock = round.blocks.includes(i);
        const isEnd = i === round.valid[round.valid.length - 1];
        return (
          <motion.div key={i} onClick={() => move(i)} animate={{ scale: i === curr ? [1, 1.1, 1] : 1 }} transition={{ repeat: i === curr ? Infinity : 0, duration: 1 }} style={{ width: 64, height: 64, borderRadius: 16, cursor: isBlock ? 'not-allowed' : 'pointer', background: isBlock ? 'rgba(239,68,68,.1)' : i === curr ? '#3b82f6' : 'rgba(255,255,255,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>
             {isBlock ? round.block : i === curr ? round.start : isEnd ? round.end : ''}
          </motion.div>
        );
      })}
    </div>
  );
}

/* ── 6. Writing ── */
function WriteInteractive({ round, onWin }) {
  const [typed, setTyped] = useState("");
  
  const press = useCallback((char) => {
    setTyped(prev => {
      const next = prev + char;
      if (next === round.target.toUpperCase()) {
        onWin();
        return next;
      } else if (!round.target.toUpperCase().startsWith(next)) {
        setTimeout(() => setTyped(""), 400);
        return next;
      }
      return next;
    });
  }, [round.target, onWin]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Backspace') {
        setTyped(p => p.slice(0, -1));
      } else if (e.key.length === 1 && /[a-zA-Z ]/.test(e.key)) {
        press(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [press]);

  return (
    <div style={{ width: '100%', maxWidth: 500, textAlign: 'center' }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: 'rgba(255,255,255,.3)', letterSpacing: 8, marginBottom: 8 }}>{round.target.toUpperCase()}</div>
      <div style={{ fontSize: 56, fontWeight: 900, color: '#10b981', letterSpacing: 8, minHeight: 80, borderBottom: '4px solid #fff', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{typed}<motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.8 }}>|</motion.span></div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
        {"ABCDEFGHIJKLMNOPQRSTUVWXYZ ".split("").map((key) => <motion.button key={key} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => press(key)} style={{ width: key === ' ' ? 200 : 42, height: 48, borderRadius: 10, border: 'none', background: 'rgba(255,255,255,.15)', color: '#fff', fontSize: 20, fontWeight: 900, cursor: 'pointer' }}>{key === ' ' ? 'SPACE' : key}</motion.button>)}
      </div>
    </div>
  );
}

/* ── 7. Special Logic (Origami / Tear/Paste) ── */
function SpecialInteractive({ round, onWin }) {
  const [val, setVal] = useState(0);
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 130, marginBottom: 30 }}>{val >= 3 ? (round.end || '🎉') : round.icon}</div>
      <motion.button onClick={() => { if(val>=3) onWin(); else setVal(p=>p+1); }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{ padding: '16px 40px', background: val >= 3 ? '#10b981' : '#3b82f6', color: '#fff', fontSize: 24, fontWeight: 900, borderRadius: 20, border: 'none', cursor: 'pointer' }}>
        {val >= 3 ? 'Done!' : `${round.action === 'origami' ? 'Fold' : 'Paste'} Step ${val + 1}`}
      </motion.button>
    </div>
  );
}
