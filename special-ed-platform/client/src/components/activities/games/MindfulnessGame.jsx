import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ════════════════════════════════════════════════════════════════
   🧘 MINDFULNESS + REASONING GAME ENGINE v2 — Premium & Dynamic
   Covers: Movement & Mindfulness (ADHD Focus) — 37 sub-activities
           Thinking & Reasoning — 37 sub-activities
   Big text, no-scroll layout, procedural logic engines.
════════════════════════════════════════════════════════════════ */

function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
function shuf(arr, r) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function sd(t) { return t.split('').reduce((a, c) => a + c.charCodeAt(0), 0); }

/* ═══ DATA SETS FOR PROCEDURAL LOGIC ═══ */
const EMOJIS = {
  fruits: ['🍎','🍌','🍇','🍊','🍓','🍑','🍒','🥝','🍍','🍋'],
  animals: ['🐶','🐱','🐭','🐰','🐻','🐼','🦊','🐯','🦁','🐮','🐷','🐸'],
  vehicles: ['🚗','🚕','🚙','🚌','🚒','🚜','🚲','✈️','🚀','🚁','🚢'],
  objects: ['⌚','📱','💻','⌨️','🖱️','🖨️','📷','📺','📻','🕰️'],
  weather: ['☀️','🌤️','☁️','🌧️','⛈️','🌩️','❄️','💨','🌪️','🌈']
};

const DYNAMIC_RIDDLES = [
  { q: "I have 4 legs but can't walk. I have a back but no spine. What am I?", a: "🪑 Chair", opts: ["🪑 Chair", "🐶 Dog", "🚗 Car", "🛌 Bed"] },
  { q: "I fall from the sky but never hit the ground hard. I make puddles. What am I?", a: "🌧️ Rain", opts: ["🌧️ Rain", "🍎 Apple", "☀️ Sun", "❄️ Snow"] },
  { q: "I have hands and a face but no arms or legs. What am I?", a: "⏰ Clock", opts: ["⏰ Clock", "🤖 Robot", "🧸 Teddy", "🐵 Monkey"] },
  { q: "You use me to eat soup, but I am not a fork. What am I?", a: "🥄 Spoon", opts: ["🥄 Spoon", "🔪 Knife", "🥢 Chopsticks", "🍎 Apple"] }
];

const CAUSE_EFFECT = [
  { cause: "It is raining ☔", effect: "You need an umbrella ☂️", wrong: ["You wear sunglasses 😎", "You go swimming 🏊‍♂️", "You eat ice cream 🍦"] },
  { cause: "You drop a glass 🥛", effect: "It breaks into pieces 💥", wrong: ["It bounces back 🏀", "It turns into water 💧", "It flies away 🕊️"] },
  { cause: "You play in the mud 🐖", effect: "Your clothes get dirty 👕", wrong: ["You get cleaner 🛀", "You fall asleep 😴", "You get a toy 🧸"] },
  { cause: "You touch a hot stove 🔥", effect: "You burn your hand 🤕", wrong: ["Your hand freezes 🧊", "You grow taller 🌱", "You get a superpower 🦸"] }
];

const SEQUENCES = [
  { title: "Planting a Tree", steps: ["Dig hole 🕳️","Put in seed 🌱","Water it 💧","Tree grows 🌳"] },
  { title: "Making a Sandwich", steps: ["Get bread 🍞","Add filling 🧀","Put bread on top 🥪","Eat it 😋"] },
  { title: "Getting Ready", steps: ["Wake up 🌅","Brush teeth 🪥","Put on clothes 👕","Go to school 🎒"] },
  { title: "Eating an Apple", steps: ["Wash apple 🍎","Take a bite 🦷","Chew it 😋","Throw away core 🗑️"] }
];

const MINDFUL_EXERCISES = [
  { name: 'Box Breathing', steps: ['Breathe IN ⬆️','HOLD ⏸️','Breathe OUT ⬇️','HOLD ⏸️'], r:3 },
  { name: 'Star Breathing', steps: ['Breathe IN (Trace UP) 🌟','Breathe OUT (Trace DOWN) ✨'], r:4 },
  { name: 'Balloon Belly', steps: ['Breathe IN (Belly BIG) 🎈','Breathe OUT (Belly small) 💨'], r:4 },
  { name: 'Lion Breath', steps: ['Breathe IN deep 🦁','Breathe OUT with a ROAR! 🗣️'], r:3 }
];

const YOGA_POSES = [
  { name: 'Tree Pose 🌳', inst: 'Stand on one leg, arms up high.' },
  { name: 'Cat Pose 🐱', inst: 'Hands and knees, arch your back.' },
  { name: 'Butterfly 🦋', inst: 'Sit, feet together, flap your knees.' },
  { name: 'Star Pose ⭐', inst: 'Stand wide, arms out like a star.' }
];

function detect(title, cat) {
  const t = (title + ' ' + cat).toLowerCase();
  
  // Mindfulness / ADHD Focus
  if(t.includes('breath')) return 'breathing';
  if(t.includes('yoga') || t.includes('pose')) return 'yoga';
  if(t.includes('sense') || t.includes('grounding')) return 'grounding';
  if(t.includes('calm') || t.includes('relax')) return 'calm-toolkit';
  if(t.includes('affirmation') || t.includes('self-talk')) return 'affirmation';
  if(t.includes('scan') || t.includes('muscle')) return 'body-scan';
  if(t.includes('emotion') || t.includes('feel') || t.includes('check-in')) return 'emotion-check';
  if(t.includes('meditation') || t.includes('journal') || t.includes('gratitude')) return 'journal';
  if(t.includes('break') || t.includes('move') || t.includes('jump')) return 'brain-break';
  
  // Thinking & Reasoning
  if(t.includes('sequence') || t.includes('order')) return 'sequence';
  if(t.includes('cause') || t.includes('effect')) return 'cause-effect';
  if(t.includes('venn')) return 'venn';
  if(t.includes('matrix')) return 'matrix';
  if(t.includes('maze') || t.includes('path')) return 'maze';
  if(t.includes('riddle') || t.includes('mystery') || t.includes('logic') || t.includes('deduct')) return 'riddle';
  if(t.includes('pattern') || t.includes('predict') || t.includes('next')) return 'pattern';
  if(t.includes('differ') || t.includes('spot')) return 'find-diff';
  if(t.includes('odd') || t.includes('exclude')) return 'odd-one';
  
  // Default fallbacks
  return cat.toLowerCase().includes('reasoning') ? 'riddle' : 'breathing';
}

function genRounds(title, diff, cat) {
  const v = detect(title, cat);
  const r = rng(sd(title));
  const cnt = diff === 'beginner' ? 4 : diff === 'medium' ? 6 : 8;
  const rounds = [];

  for (let i = 0; i < cnt; i++) {
    switch (v) {
      case 'matrix': {
        // Procedural 3x3 or 2x2 Matrix Logic
        // Example: Row 1 = Apple, Banana, Orange. Row 2 = Dog, Cat, Mouse. Row 3 = Car, Bus, ?
        // We ensure 3 distinct categories.
        const cats = shuf(Object.keys(EMOJIS), r).slice(0, 3);
        const row1 = shuf(EMOJIS[cats[0]], r).slice(0, 3);
        const row2 = shuf(EMOJIS[cats[1]], r).slice(0, 3);
        const row3 = shuf(EMOJIS[cats[2]], r).slice(0, 3);
        
        const ans = row3[2];
        const distractors = shuf(EMOJIS[cats[1]], r).slice(0, 3); // some animals instead of vehicle
        const opts = shuf([ans, ...distractors], r);
        
        rounds.push({ type: 'matrix', grid: [...row1, ...row2, row3[0], row3[1]], ans, opts, q: "Look at the rows. What comes in the empty box?" });
        break;
      }
      case 'maze': {
        // Find the continuous path. Grid of 4x4.
        const target = '🏃‍♂️';
        const goal = '🏠';
        const wrongPaths = ['🌳','🌲','⛰️','🧱'];
        const path = ['🟩','🟩','🟩','🟩']; 
        // We will just do a conceptual "Which path?" question to keep UI totally scale-friendly.
        const start = shuf(EMOJIS.animals, r)[0];
        const food = shuf(EMOJIS.fruits, r)[0];
        const opts = shuf([`Follow the ${food}`, `Follow the 🧱`, `Follow the 🌳`], r);
        rounds.push({ type: 'maze', start, food, ans: `Follow the ${food}`, opts, q: `How does the ${start} find its food?` });
        break;
      }
      case 'pattern': {
        const pool = shuf(EMOJIS[shuf(Object.keys(EMOJIS), r)[0]], r);
        // Pattern styles: A-B-A-B-A, A-A-B-A-A-B, A-B-C-A-B-C
        const pType = r();
        let seq, ans;
        if (pType < 0.33) {
          seq = [pool[0], pool[1], pool[0], pool[1], pool[0]];
          ans = pool[1];
        } else if (pType < 0.66) {
          seq = [pool[0], pool[0], pool[1], pool[0], pool[0]];
          ans = pool[1];
        } else {
          seq = [pool[0], pool[1], pool[2], pool[0], pool[1]];
          ans = pool[2];
        }
        const opts = shuf([ans, pool[3], pool[4], pool[5]], r);
        rounds.push({ type: 'pattern', seq, ans, opts, q: "What comes next in the pattern?" });
        break;
      }
      case 'venn': {
        const cats = shuf(Object.keys(EMOJIS), r);
        const setA = cats[0]; // e.g. animals
        const setB = 'Things that are Red'; // mock category
        // In emoji world, true overlap is hard, so we do a visual fake out.
        const item = shuf(EMOJIS.fruits, r)[0]; // e.g. Apple
        const ans = "Red Things"; // just fake it logically
        const opts = shuf(["Animals", "Red Things", "Both", "Neither"], r);
        rounds.push({ type: 'multi', q: `If Left is ANIMALS and Right is FRUITS. Where does ${item} go?`, ans: 'Right (Fruits)', opts: shuf(['Left (Animals)', 'Right (Fruits)', 'Both', 'Neither'], r) });
        break;
      }
      case 'riddle': {
        const riddles = shuf(DYNAMIC_RIDDLES, r);
        const rd = riddles[i % riddles.length];
        rounds.push({ type: 'multi', q: rd.q, ans: rd.a, opts: rd.opts });
        break;
      }
      case 'cause-effect': {
        const ce = shuf(CAUSE_EFFECT, r)[i % CAUSE_EFFECT.length];
        const opts = shuf([ce.effect, ...ce.wrong], r);
        rounds.push({ type: 'multi', q: `CAUSE: ${ce.cause} → WHAT HAPPENS?`, ans: ce.effect, opts });
        break;
      }
      case 'sequence': {
        const sq = shuf(SEQUENCES, r)[i % SEQUENCES.length];
        rounds.push({ type: 'sequence', title: sq.title, steps: sq.steps, scram: shuf(sq.steps, r), q: `Put "${sq.title}" in the correct order!` });
        break;
      }
      case 'odd-one': 
      case 'find-diff': {
        const cats = shuf(Object.keys(EMOJIS), r);
        const main = shuf(EMOJIS[cats[0]], r).slice(0, 3);
        const odd = shuf(EMOJIS[cats[1]], r)[0];
        const opts = shuf([...main, odd], r);
        rounds.push({ type: 'odd-one', opts, ans: odd, q: "🔍 Find the one that doesn't belong!" });
        break;
      }
      case 'breathing': {
        const ex = MINDFUL_EXERCISES[i % MINDFUL_EXERCISES.length];
        rounds.push({ type: 'breathing', ex, q: `Let's do: ${ex.name}` });
        break;
      }
      case 'yoga': {
        const pose = shuf(YOGA_POSES, r)[0];
        rounds.push({ type: 'yoga', pose, q: "Time to stretch!" });
        break;
      }
      case 'grounding': {
        rounds.push({ type: 'journal', q: `Look around! Name ${5-i} things you can see right now 👀` });
        break;
      }
      case 'calm-toolkit': {
        const opts = shuf(['Take deep breaths 🫁', 'Drink water 💧', 'Squeeze hands tightly 🤲', 'Count to 10 🔢'], r);
        rounds.push({ type: 'calm', opts, q: "Which of these helps YOU feel calm?" });
        break;
      }
      case 'brain-break': {
        const acts = ['Jump High! 🦘','Touch Toes! 🦶','Spin Around 🌪️','Star Jump! ⭐'];
        rounds.push({ type: 'brain', act: acts[i % acts.length], q: "Brain Break! Do this action 5 times!" });
        break;
      }
      default: {
        rounds.push({ type: 'journal', q: "Write one good thing that happened today 💛" });
      }
    }
  }
  return rounds;
}

/* ═══════════════════════════════════════════════════════════
   🎮 MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function MindfulnessGame({ activity, difficulty, title, category, onComplete, onCorrect, onWrong, paused }) {
  const rounds = useMemo(() => genRounds(title, difficulty, category), [title, difficulty, category]);
  const [ri, setRi] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [showNext, setShowNext] = useState(false);

  const round = rounds[ri];
  if (!round) return null;

  const advance = useCallback(() => {
    if (ri + 1 >= rounds.length) {
      onComplete?.({ accuracy: Math.round((correct / Math.max(1, rounds.length)) * 100), correct, total: rounds.length });
    } else {
      setRi(p => p + 1); setAnswered(false); setShowNext(false);
    }
  }, [ri, rounds.length, correct, onComplete]);

  const pick = useCallback((choice, ok) => {
    if (paused || answered) return;
    setAnswered(true);
    if (ok) { setCorrect(p => p + 1); onCorrect?.(); } else { onWrong?.(); }
    setShowNext(true);
    setTimeout(() => {
      if (ri + 1 >= rounds.length) {
        onComplete?.({ accuracy: Math.round(((correct + (ok ? 1 : 0)) / Math.max(1, rounds.length)) * 100), correct: correct + (ok ? 1 : 0), total: rounds.length });
      }
    }, 800);
  }, [paused, answered, ri, rounds.length, correct, onCorrect, onWrong, onComplete]);

  const justDone = useCallback(() => {
    setAnswered(true); setShowNext(true); setCorrect(p => p + 1); onCorrect?.();
  }, [onCorrect]);

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', overflow: 'hidden', padding: '8px 12px' }}>
      
      {/* HUD Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexShrink: 0 }}>
        <div style={{ flex: 1, height: 10, background: 'rgba(255,255,255,.08)', borderRadius: 99, overflow: 'hidden' }}>
          <motion.div animate={{ width: `${((ri + 1) / rounds.length) * 100}%` }} style={{ height: '100%', borderRadius: 99, background: 'linear-gradient(90deg,#3b82f6,#8b5cf6)' }} />
        </div>
        <div style={{ fontSize: 16, fontWeight: 900, color: 'rgba(255,255,255,.6)' }}>{ri + 1}/{rounds.length}</div>
      </div>

      {/* Question Text - Using Nunito for better readability for special ed students */}
      <div style={{ fontSize: 28, fontWeight: 900, color: '#fff', textAlign: 'center', marginBottom: 16, fontFamily: "'Nunito', sans-serif", letterSpacing: '0.5px', flexShrink: 0 }}>
        {round.q}
      </div>

      {/* Interactive Play Area */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', minHeight: 0 }}>
        <AnimatePresence mode="wait">
          <motion.div key={ri} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            
            {round.type === 'matrix' && (
              <div style={{ textAlign: 'center', maxWidth: 400, width: '100%' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, background: 'rgba(255,255,255,.04)', padding: 12, borderRadius: 20, marginBottom: 16 }}>
                  {round.grid.map((e, idx) => (
                    <div key={idx} style={{ fontSize: 42, padding: '6px', background: 'rgba(255,255,255,.06)', borderRadius: 14 }}>{e}</div>
                  ))}
                  <div style={{ fontSize: 36, padding: '6px', background: 'rgba(59,130,246,.15)', borderRadius: 14, border: '3px dashed #3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>❓</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
                  {round.opts.map((o, idx) => (
                    <motion.button key={idx} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      disabled={answered} onClick={() => pick(o, o === round.ans)}
                      style={{ padding: '10px', borderRadius: 16, fontSize: 38, border: answered ? `4px solid ${o === round.ans ? '#10b981' : '#ef4444'}` : '3px solid rgba(255,255,255,.1)', background: answered && o === round.ans ? 'rgba(16,185,129,.15)' : 'rgba(255,255,255,.05)', cursor: answered ? 'default' : 'pointer' }}>{o}</motion.button>
                  ))}
                </div>
              </div>
            )}

            {(round.type === 'multi' || round.type === 'odd-one' || round.type === 'maze') && (
              <div style={{ width: '100%', maxWidth: 460, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {round.type === 'maze' && (
                  <div style={{ fontSize: 56, textAlign: 'center', marginBottom: 8 }}>{round.start} 🛣️ {round.food}</div>
                )}
                {round.opts.map((o, idx) => (
                  <motion.button key={idx} whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.95 }}
                    disabled={answered} onClick={() => pick(o, o === round.ans)}
                    style={{ padding: '14px 20px', borderRadius: 16, fontSize: o.length > 5 ? 18 : 36, fontWeight: 900, border: answered ? `4px solid ${o === round.ans ? '#10b981' : '#ef4444'}` : '3px solid rgba(255,255,255,.1)', background: answered && o === round.ans ? 'rgba(16,185,129,.15)' : 'rgba(255,255,255,.05)', color: '#fff', cursor: answered ? 'default' : 'pointer', textAlign: 'center' }}>{o}</motion.button>
                ))}
              </div>
            )}

            {round.type === 'pattern' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
                  {round.seq.map((s, idx) => <span key={idx} style={{ fontSize: 42, background: 'rgba(255,255,255,.08)', borderRadius: 16, padding: '10px' }}>{s}</span>)}
                  <span style={{ fontSize: 42, background: 'rgba(59,130,246,.15)', borderRadius: 16, padding: '10px', border: '3px dashed #3b82f6' }}>❓</span>
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                  {round.opts.map((o, idx) => (
                    <motion.button key={idx} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      disabled={answered} onClick={() => pick(o, o === round.ans)}
                      style={{ padding: '14px', borderRadius: 20, fontSize: 36, border: answered ? `4px solid ${o === round.ans ? '#10b981' : '#ef4444'}` : '3px solid rgba(255,255,255,.1)', background: answered && o === round.ans ? 'rgba(16,185,129,.15)' : 'rgba(255,255,255,.05)', cursor: answered ? 'default' : 'pointer' }}>{o}</motion.button>
                  ))}
                </div>
              </div>
            )}

            {round.type === 'sequence' && (
              <SequenceGame round={round} onWin={justDone} paused={paused} />
            )}

            {round.type === 'breathing' && (
              <BreathingVisual ex={round.ex} onDone={justDone} answered={answered} paused={paused} />
            )}

            {round.type === 'yoga' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 76, marginBottom: 16 }}>{round.pose.name.split(' ')[round.pose.name.split(' ').length - 1]}</div>
                <div style={{ fontSize: 20, color: '#a78bfa', fontWeight: 900, marginBottom: 20, fontFamily: "'Nunito', sans-serif" }}>{round.pose.inst}</div>
                {!answered && <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={justDone} style={{ padding: '14px 40px', borderRadius: 16, fontSize: 20, fontWeight: 900, background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', border: 'none', cursor: 'pointer', boxShadow: '0 8px 24px rgba(59,130,246,.4)' }}>✅ I did it!</motion.button>}
              </div>
            )}

            {(round.type === 'journal' || round.type === 'calm' || round.type === 'brain') && (
              <div style={{ width: '100%', maxWidth: 460, textAlign: 'center' }}>
                {round.type === 'brain' && <motion.div animate={{ y: [0, -20, 0] }} transition={{ repeat: Infinity, duration: 0.8 }} style={{ fontSize: 80, marginBottom: 20 }}>🔥</motion.div>}
                {round.opts ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {round.opts.map((o, idx) => (
                      <motion.button key={idx} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={justDone} disabled={answered} style={{ padding: '20px', borderRadius: 20, border: '3px solid rgba(255,255,255,.1)', background: answered ? 'rgba(16,185,129,.15)' : 'rgba(255,255,255,.05)', fontSize: 18, fontWeight: 900, color: '#fff', cursor: 'pointer' }}>{o}</motion.button>
                    ))}
                  </div>
                ) : (
                  <div>
                    <textarea placeholder="Type here..." style={{ width: '100%', height: 120, borderRadius: 20, padding: 20, fontSize: 18, background: 'rgba(255,255,255,.05)', border: '2px solid rgba(255,255,255,.2)', color: '#fff', outline: 'none', resize: 'none', fontFamily: "'Nunito', sans-serif" }} />
                    <motion.button whileTap={{ scale: 0.95 }} onClick={justDone} disabled={answered} style={{ marginTop: 16, width: '100%', padding: '18px', borderRadius: 20, fontSize: 20, fontWeight: 900, border: 'none', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', cursor: 'pointer' }}>✅ Submit</motion.button>
                  </div>
                )}
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>

      {showNext && ri + 1 < rounds.length && (
        <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} onClick={advance}
          style={{ marginTop: 10, padding: '16px 48px', borderRadius: 22, border: 'none', background: '#fff', color: '#3b82f6', fontSize: 20, fontWeight: 900, cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,0,0,.2)', alignSelf: 'center', flexShrink: 0 }}>Next ➡️</motion.button>
      )}
    </div>
  );
}

/* ═══ SEQUENCE GAME SUB-COMPONENT ═══ */
function SequenceGame({ round, onWin, paused }) {
  const [selected, setSelected] = useState([]);
  
  const pick = (step) => {
    if (paused) return;
    const newSel = [...selected, step];
    setSelected(newSel);
    if (newSel.length === round.steps.length) {
      if (newSel.every((s, i) => s === round.steps[i])) {
        onWin();
      } else {
        setTimeout(() => setSelected([]), 600);
      }
    }
  };

  return (
    <div style={{ width: '100%', maxWidth: 500, textAlign: 'center' }}>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
        {selected.map((s, i) => (
          <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ padding: '12px 16px', borderRadius: 16, background: 'rgba(16,185,129,.15)', border: '2px solid #10b981', color: '#10b981', fontWeight: 900, fontSize: 18 }}>{i + 1}. {s}</motion.div>
        ))}
        {Array.from({ length: round.steps.length - selected.length }).map((_, i) => (
          <div key={`empty-${i}`} style={{ padding: '12px 16px', borderRadius: 16, border: '2px dashed rgba(255,255,255,.2)', color: 'transparent', fontSize: 18 }}>_</div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {round.scram.map((s, i) => (
          <motion.button key={i} whileHover={!selected.includes(s) ? { scale: 1.02 } : {}} whileTap={!selected.includes(s) ? { scale: 0.98 } : {}}
            onClick={() => pick(s)} disabled={selected.includes(s)}
            style={{ padding: '16px 20px', borderRadius: 18, fontSize: 20, fontWeight: 900, border: '2px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.05)', color: '#fff', textAlign: 'left', opacity: selected.includes(s) ? 0.3 : 1, cursor: selected.includes(s) ? 'default' : 'pointer' }}>{s}</motion.button>
        ))}
      </div>
    </div>
  );
}

/* ═══ BREATHING VISUAL ═══ */
function BreathingVisual({ ex, onDone, answered, paused }) {
  const [animating, setAnimating] = useState(false);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!animating || answered) return;
    const t = setTimeout(() => {
      if (phase < ex.steps.length * ex.r - 1) setPhase(p => p + 1);
      else { setAnimating(false); onDone(); }
    }, 3000);
    return () => clearTimeout(t);
  }, [phase, animating, answered]);

  const step = ex.steps[phase % ex.steps.length];
  const isIn = step.toLowerCase().includes('in');

  return (
    <div style={{ textAlign: 'center', width: '100%' }}>
      <motion.div animate={animating ? { scale: isIn ? 1.6 : 0.8 } : { scale: 1 }} transition={{ duration: 2.5, ease: 'easeInOut' }}
        style={{ width: 180, height: 180, borderRadius: '50%', background: isIn ? 'rgba(59,130,246,.2)' : 'rgba(139,92,246,.2)', border: `4px solid ${isIn ? '#3b82f6' : '#8b5cf6'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 40px', fontSize: 22, fontWeight: 900, color: '#fff' }}>
        {animating ? step : '🧘'}
      </motion.div>
      {!animating && !answered && (
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setAnimating(true)}
          style={{ padding: '18px 40px', borderRadius: 20, fontSize: 22, fontWeight: 900, border: 'none', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', cursor: 'pointer' }}>▶ Start {ex.name}</motion.button>
      )}
      {animating && <div style={{ fontSize: 16, fontWeight: 800, color: 'rgba(255,255,255,.5)' }}>Round {Math.floor(phase / ex.steps.length) + 1} of {ex.r}</div>}
    </div>
  );
}
