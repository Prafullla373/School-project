import { useState, useEffect, useRef, useCallback } from 'react';
import GameRouter from './GameRouter.jsx';
import ActivityGameScreen from './ActivityGameScreen.jsx';

/* ════════════════════════════════════════════════════════════════
   🎮 ACTIVITY ENGINE — Full Interactive Activity System
   Phases: INSTRUCTION → COUNTDOWN → GAMEPLAY → RESULTS / FAILURE
   Designed for special needs children with large buttons, bright
   colors, voice guidance, confetti, sound effects, and animations.
════════════════════════════════════════════════════════════════ */

/* ── Confetti Particle System ── */
function ConfettiCanvas({ active, duration = 6000 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (active) {
      setVisible(true);
      const t = setTimeout(() => setVisible(false), duration);
      return () => clearTimeout(t);
    }
  }, [active, duration]);
  useEffect(() => {
    if (!visible) return;
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d');
    const colors = ['#7c3aed','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#a855f7','#0ea5e9','#fbbf24','#34d399'];
    let particles = Array.from({ length: 200 }, () => ({
      x: Math.random() * window.innerWidth, y: Math.random() * -window.innerHeight,
      w: 5 + Math.random() * 8, h: 10 + Math.random() * 10,
      vx: (Math.random() - .5) * 5, vy: 3 + Math.random() * 6,
      rot: Math.random() * 360, vr: (Math.random() - .5) * 12,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    let id;
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vy += 0.06;
        if (p.y > c.height + 30) { p.y = -30; p.x = Math.random() * c.width; p.vy = 3 + Math.random() * 6; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * Math.PI / 180);
        ctx.fillStyle = p.color; ctx.globalAlpha = 0.85;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      ctx.globalAlpha = 1;
      id = requestAnimationFrame(draw);
    }; draw();
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', resize); };
  }, [visible]);
  if (!visible) return null;
  return <canvas ref={ref} style={{ position: 'fixed', inset: 0, zIndex: 10001, pointerEvents: 'none' }} />;
}

/* ── Floating Stars Background ── */
function FloatingStars() {
  const emojis = ["⭐","🌟","✨","💫","🎮","🧩","🎨","🏆","🎯","🌈","🎪","🎶","🦋","🌸","🍀","🔮","💎","🎭","🚀","🎊"];
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {emojis.map((e, i) => (
        <div key={i} style={{
          position: 'absolute', fontSize: 16 + (i % 5) * 8,
          left: `${(i * 5.2) % 95}%`, top: `${(i * 7.1 + 3) % 90}%`,
          opacity: 0.15, animation: `aeFloat ${4 + (i % 6) * 1.3}s ease-in-out ${i * 0.35}s infinite`,
        }}>{e}</div>
      ))}
    </div>
  );
}

/* ── Animated Cartoon Background ── */
function CartoonBackground({ darkMode, active }) {
  if (!active) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0, opacity: darkMode ? 0.3 : 0.6 }}>
      {/* Cartoon Cloud 1 */}
      <svg width="200" height="150" viewBox="0 0 200 150" style={{ position: 'absolute', top: '10%', left: '5%', animation: 'aeFloatX 20s ease-in-out infinite alternate' }}>
        <path d="M 50 100 A 30 30 0 0 1 50 40 A 40 40 0 0 1 120 30 A 50 50 0 0 1 180 80 A 30 30 0 0 1 160 140 Z" fill={darkMode ? "#ffffff11" : "#ffffffbb"} filter="drop-shadow(0 10px 15px rgba(0,0,0,0.05))"/>
      </svg>
      {/* Cartoon Cloud 2 */}
      <svg width="250" height="180" viewBox="0 0 250 180" style={{ position: 'absolute', top: '2%', right: '8%', animation: 'aeFloatX 25s ease-in-out infinite alternate-reverse' }}>
        <path d="M 60 120 A 40 40 0 0 1 60 40 A 50 50 0 0 1 150 30 A 60 60 0 0 1 220 90 A 40 40 0 0 1 200 160 Z" fill={darkMode ? "#ffffff11" : "#ffffffbb"} filter="drop-shadow(0 10px 15px rgba(0,0,0,0.05))"/>
      </svg>
      {/* Cartoon Star/Sun */}
      <div style={{ position: 'absolute', top: '20%', right: '20%', fontSize: 120, animation: 'aeSpin 30s linear infinite, aePulseGlow 3s ease-in-out infinite' }}>
        ☀️
      </div>
      {/* Cartoon Rocket */}
      <div style={{ position: 'absolute', bottom: '15%', left: '10%', fontSize: 100, transform: 'rotate(45deg)', animation: 'aeFloatY 6s ease-in-out infinite' }}>
        🚀
      </div>
      {/* Kids Mascot / Cartoon Animal */}
      <div style={{ position: 'absolute', bottom: '5%', right: '5%', fontSize: 150, animation: 'aeBounceV 4s ease-in-out infinite' }}>
        🦉
      </div>
    </div>
  );
}

/* ── Text-to-Speech helper (female friendly voice) ── */
function speak(text, onEnd) {
  if (!('speechSynthesis' in window)) { onEnd?.(); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.88; u.pitch = 1.15; u.volume = 1;
  const voices = window.speechSynthesis.getVoices();
  const femaleVoice = voices.find(v => v.lang.startsWith('en') && /female|zira|samantha|google.*female/i.test(v.name))
    || voices.find(v => v.lang.startsWith('en')) || voices[0];
  if (femaleVoice) u.voice = femaleVoice;
  if (onEnd) u.onend = onEnd;
  window.speechSynthesis.speak(u);
}

/* ── Chunked Sequence TTS ── */
// Store the active sequence ID to easily cancel pending timeouts
let activeTtsSequenceId = 0;

function speakChunks(chunks, onProgress, onEnd) {
  if (!('speechSynthesis' in window)) { onEnd?.(); return; }
  window.speechSynthesis.cancel();
  
  activeTtsSequenceId++;
  const mySeqId = activeTtsSequenceId;
  
  let voices = window.speechSynthesis.getVoices();
  const getFemaleVoice = () => voices.find(v => v.lang.startsWith('en') && /female|zira|samantha|google.*female/i.test(v.name))
    || voices.find(v => v.lang.startsWith('en')) || voices[0];
    
  let idx = 0;
  
  const next = () => {
    if (mySeqId !== activeTtsSequenceId) return; // Aborted
    if (idx >= chunks.length) {
      onEnd?.();
      return;
    }
    const chunk = chunks[idx];
    if (!chunk || !chunk.text) { idx++; next(); return; }
    
    // Call progress tracker
    onProgress?.(chunk.id);
    
    if (!voices.length) voices = window.speechSynthesis.getVoices();
    
    const u = new SpeechSynthesisUtterance(chunk.text);
    u.rate = 0.9; u.pitch = 1.15; u.volume = 1;
    const fv = getFemaleVoice();
    if (fv) u.voice = fv;
    
    // Bug fix for chrome pause dropping
    let intId = setInterval(() => {
      if (mySeqId !== activeTtsSequenceId) { clearInterval(intId); window.speechSynthesis.cancel(); return; }
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      } else {
        clearInterval(intId);
      }
    }, 10000);
    
    u.onend = () => {
      if (mySeqId !== activeTtsSequenceId) return;
      clearInterval(intId);
      idx++;
      setTimeout(next, 350); // small pause between chunks
    };
    u.onerror = (e) => {
      if (mySeqId !== activeTtsSequenceId) return; // expected if cancelled
      clearInterval(intId);
      console.warn("TTS Error", e);
      idx++;
      next();
    };
    
    window.speechSynthesis.speak(u);
  };
  
  next();
}

function stopSpeakSequence() {
  activeTtsSequenceId++; // Invalidates any running sequence
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}


/* ── Sound Effects ── */
function playClapSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();

    // Create a shared noise buffer (white noise source)
    const noiseLen = ctx.sampleRate * 0.15; // 150ms of noise
    const noiseBuffer = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) noiseData[i] = Math.random() * 2 - 1;

    // Single clap = 3 layers: snap (high) + body (mid) + thump (low)
    function singleClap(time, volume) {
      // Layer 1: Sharp snap (high frequency click)
      const snap = ctx.createBufferSource();
      snap.buffer = noiseBuffer;
      const snapBP = ctx.createBiquadFilter();
      snapBP.type = 'bandpass';
      snapBP.frequency.value = 2800 + Math.random() * 1200;
      snapBP.Q.value = 1.2;
      const snapGain = ctx.createGain();
      snapGain.gain.setValueAtTime(volume * 0.6, time);
      snapGain.gain.exponentialRampToValueAtTime(0.001, time + 0.015);
      snap.connect(snapBP); snapBP.connect(snapGain); snapGain.connect(ctx.destination);
      snap.start(time); snap.stop(time + 0.03);

      // Layer 2: Body (mid frequency resonance of cupped hands)
      const body = ctx.createBufferSource();
      body.buffer = noiseBuffer;
      const bodyBP = ctx.createBiquadFilter();
      bodyBP.type = 'bandpass';
      bodyBP.frequency.value = 900 + Math.random() * 400;
      bodyBP.Q.value = 0.6;
      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(volume * 0.45, time);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);
      body.connect(bodyBP); bodyBP.connect(bodyGain); bodyGain.connect(ctx.destination);
      body.start(time); body.stop(time + 0.06);

      // Layer 3: Low thump (hand impact)
      const thump = ctx.createBufferSource();
      thump.buffer = noiseBuffer;
      const thumpLP = ctx.createBiquadFilter();
      thumpLP.type = 'lowpass';
      thumpLP.frequency.value = 400 + Math.random() * 200;
      thumpLP.Q.value = 0.4;
      const thumpGain = ctx.createGain();
      thumpGain.gain.setValueAtTime(volume * 0.3, time);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);
      thump.connect(thumpLP); thumpLP.connect(thumpGain); thumpGain.connect(ctx.destination);
      thump.start(time); thump.stop(time + 0.05);
    }

    // Applause pattern: crowd of ~20 claps, crescendo then decrescendo
    const now = ctx.currentTime;
    const totalClaps = 22;
    for (let i = 0; i < totalClaps; i++) {
      // Natural rhythm: faster in middle, slower at start/end
      const progress = i / totalClaps;
      const baseInterval = 0.13 + (1 - Math.sin(progress * Math.PI)) * 0.08;
      const jitter = (Math.random() - 0.5) * 0.06; // human imprecision
      const t = now + i * baseInterval + jitter + Math.random() * 0.03;

      // Volume envelope: builds up, peaks at 60%, fades out
      const envShape = Math.sin(progress * Math.PI); // 0→1→0
      const vol = 0.12 + envShape * 0.38;

      singleClap(t, vol);
    }
  } catch (e) { /* silent fallback */ }
}

function playSuccessChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 120, 240, 400].forEach((d, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = [523, 659, 784, 1047][i];
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.25, ctx.currentTime + d / 1000);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + d / 1000 + 0.5);
      osc.start(ctx.currentTime + d / 1000);
      osc.stop(ctx.currentTime + d / 1000 + 0.6);
    });
  } catch (e) { /* silent fallback */ }
}

function playFailSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 200;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.9);
  } catch (e) { /* silent fallback */ }
}

function playCorrectDing() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.35);
  } catch (e) { /* silent fallback */ }
}

/* ── Messages ── */
const SUCCESS_MSGS = [
  "🎉 Amazing job! You're a superstar!",
  "🌟 Brilliant! You nailed it!",
  "🏆 Champion! Keep up the awesome work!",
  "✨ Wonderful! You're learning so fast!",
  "🎊 Fantastic! You should be proud!",
  "💪 Incredible! Nothing can stop you!",
  "🌈 Outstanding! You're amazing!",
  "🚀 Superb! You're on fire!",
];
const FAIL_MSGS = [
  "💪 Great effort! Every try makes you stronger!",
  "🌈 Don't worry! Learning takes time!",
  "⭐ You're brave for trying! Let's go again!",
  "🎯 Almost there! Practice makes perfect!",
  "🌟 Keep going! Champions never give up!",
  "💖 We believe in you! You'll ace it!",
];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ── Get activity rules/instructions ── */
function getInstructions(activity) {
  const cat = (activity.category || activity.type || '').toLowerCase();
  const title = activity.title || 'Activity';

  if (cat.includes('memory') || cat.includes('matching') || cat.includes('cognitive')) return {
    objective: 'Match cards with the same image to find all pairs!',
    rules: ['Flip two cards at a time', 'If they match, they stay open', 'If not, they flip back', 'Find all pairs to win!'],
    gameType: 'memory',
  };
  if (cat.includes('sort') || cat.includes('counting') || cat.includes('odd')) return {
    objective: 'Sort items into the correct category buckets!',
    rules: ['Look at each item carefully', 'Click the correct bucket to sort it', 'Sort all items correctly to win', 'Be careful — wrong sorts count!'],
    gameType: 'sorting',
  };
  if (cat.includes('pattern') || cat.includes('thinking') || cat.includes('reasoning') || cat.includes('sequence')) return {
    objective: 'Complete the pattern by finding what comes next!',
    rules: ['Look at the pattern carefully', 'Find the missing piece', 'Choose the correct answer', 'Complete all rounds to win!'],
    gameType: 'pattern',
  };
  if (cat.includes('colour') || cat.includes('color')) return {
    objective: 'Fill the picture with matching colours!',
    rules: ['Pick a colour from the palette', 'Click the correct area to colour it', 'Follow the hint legend', 'Complete the picture to win!'],
    gameType: 'coloring',
  };
  if (cat.includes('phonic') || cat.includes('reading') || cat.includes('vocab') || cat.includes('word') || cat.includes('writing') || cat.includes('trac')) return {
    objective: 'Build your reading and word skills!',
    rules: ['Look at the picture', 'Choose the correct letters to spell the word', 'Sound out the letters', 'Complete all words!'],
    gameType: 'wordPuzzle',
  };
  if (cat.includes('find') || cat.includes('difference') || cat.includes('odd')) return {
    objective: 'Find the one that is different!',
    rules: ['Look at all the pictures carefully', 'Find the one that does not match the others', 'Click it to select', 'Take your time!'],
    gameType: 'findDifference',
  };
  if (cat.includes('number') || cat.includes('math') || cat.includes('time') || cat.includes('clock') || cat.includes('shape') || cat.includes('geometry')) return {
    objective: 'Solve number and shape puzzles!',
    rules: ['Look at each problem carefully', 'Choose the correct answer', 'Take your time — accuracy matters!', 'Complete all rounds!'],
    gameType: 'pattern',
  };
  if (cat.includes('sensory') || cat.includes('motor') || cat.includes('dot') || cat.includes('mindful') || cat.includes('movement')) return {
    objective: 'Practice focus and coordination!',
    rules: ['Follow the instructions step by step', 'Take your time', 'Focus and have fun!', 'Complete the challenge!'],
    gameType: 'memory',
  };
  if (cat.includes('social') || cat.includes('emotion') || cat.includes('sel')) return {
    objective: 'Learn about feelings and social skills!',
    rules: ['Read each scenario carefully', 'Think about how you would feel', 'Choose the best response', 'There are no wrong feelings!'],
    gameType: 'pattern',
  };
  if (cat.includes('science') || cat.includes('nature') || cat.includes('general') || cat.includes('knowledge') || cat.includes('life')) return {
    objective: 'Explore the world around you!',
    rules: ['Look at each question', 'Think about what you know', 'Choose the best answer', 'Learn something new!'],
    gameType: 'pattern',
  };
  // Default
  return {
    objective: `Complete this ${title} activity!`,
    rules: ['Read the instructions carefully', 'Do your best', 'Take your time', 'Have fun learning!'],
    gameType: 'memory',
  };
}

/* ── Difficulty mapping ── */
function getDifficulty(activity) {
  const lvl = (activity.difficultyLevel || activity.level || activity._tier || 'beginner').toLowerCase();
  if (lvl.includes('advanced') || lvl.includes('hard')) return 'advanced';
  if (lvl.includes('medium') || lvl.includes('intermediate')) return 'medium';
  return 'beginner';
}

/* ── Format timer ── */
const fmtTimer = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

/* ════════════════════════════════════════════════════════════════
   🎮 MAIN ACTIVITY ENGINE COMPONENT
════════════════════════════════════════════════════════════════ */
export default function ActivityEngine({ activity, studentName, totalStars: studentTotalStars = 0, onComplete, onClose, darkMode }) {
  const [phase, setPhase] = useState('instruction'); // instruction | countdown | gameplay | results | failure
  const [countdown, setCountdown] = useState(3);
  const [timer, setTimer] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [instructionStep, setInstructionStep] = useState(0);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const resultMsgRef = useRef('');

  const D = darkMode;
  const name = studentName || 'Student';
  const info = getInstructions(activity);
  const difficulty = getDifficulty(activity);
  const actColor = activity.color || '#7c3aed';

  /* ── Play instruction voice ── */
  const playVoice = useCallback(() => {
    window.speechSynthesis.cancel();
    setInstructionStep(-1);
    
    const chunks = [
      { id: 'intro', text: `Hello ${name}! Welcome to ${activity.title || 'this activity'}.` },
      { id: 'objective', text: info.objective },
      { id: 'stats', text: `This activity has no time limit. You can earn up to 3 stars. The difficulty is ${difficulty}.` },
      { id: 'rules_intro', text: 'Here is how to play.' },
      ...info.rules.map((rule, i) => ({ id: i, text: rule })),
      { id: 'outro', text: 'Good luck!' }
    ];
    
    setVoicePlaying(true);
    speakChunks(chunks, (id) => {
      if (typeof id === 'number') {
        setInstructionStep(id);
      } else {
        setInstructionStep(-1);
      }
    }, () => {
      setVoicePlaying(false);
      setInstructionStep(-1);
    });
  }, [name, activity, info, difficulty]);

  /* ── Instruction Phase: Auto-speak greeting with synced rules ── */
  useEffect(() => {
    if (phase === 'instruction') {
      const t = setTimeout(() => {
        playVoice();
      }, 800);
      return () => { 
        clearTimeout(t); 
        stopSpeakSequence(); 
      };
    }
  }, [phase]); // Intentionally omitting playVoice to prevent loop!

  /* ── Countdown Phase ── */
  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown < 0) {
      setPhase('gameplay');
      startTimeRef.current = Date.now();
      return;
    }
    if (countdown === 0) {
      speak("Go!");
      const t = setTimeout(() => setCountdown(c => c - 1), 1000);
      return () => clearTimeout(t);
    }
    speak(countdown.toString());
    const t = setTimeout(() => setCountdown(c => c - 1), 1200);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  /* ── Timer during gameplay (counts UP from 0) ── */
  useEffect(() => {
    if (phase !== 'gameplay') return;
    timerRef.current = setInterval(() => {
      setTimer(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 200);
    return () => clearInterval(timerRef.current);
  }, [phase]);

  /* ── Start gameplay ── */
  const handleStart = () => {
    stopSpeakSequence();
    speak("Ready? Let's go!", () => {});
    setPhase('countdown');
    setCountdown(3);
  };

  /* ── Game completion callback ── */
  const handleGameComplete = useCallback((gameResult) => {
    clearInterval(timerRef.current);
    const totalTime = Math.floor((Date.now() - startTimeRef.current) / 1000);

    const accuracy = gameResult.accuracy || 0;
    const speedBonus = Math.max(0, 300 - totalTime) * 0.5;
    const score = Math.round(accuracy * 10 + speedBonus);
    const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;
    const passed = accuracy >= 50;

    const data = {
      accuracy,
      timeTaken: totalTime,
      score,
      stars,
      passed,
      correctActions: gameResult.correct || 0,
      totalActions: gameResult.total || 0,
      completionRate: gameResult.completionRate || 100,
      difficultyLevel: difficulty,
      cognitiveSkillPracticed: activity.skill || activity.category || activity.cognitiveSkill || 'General',
    };
    setResultData(data);

    if (passed) {
      resultMsgRef.current = pick(SUCCESS_MSGS);
      setShowConfetti(true);
      setTimeout(() => playClapSound(), 300);
      setTimeout(() => playSuccessChime(), 1000);
      setTimeout(() => playClapSound(), 1800);
      setTimeout(() => {
        const msg = accuracy >= 90
          ? `Wow! ${name}! You scored ${accuracy} percent and earned ${stars} stars! You are absolutely amazing!`
          : `Well done ${name}! You scored ${accuracy} percent and earned ${stars} stars! Keep it up!`;
        speak(msg);
      }, 1400);
      setPhase('results');
    } else {
      setTimeout(() => playFailSound(), 300);
      setTimeout(() => {
        speak(`Nice try ${name}! You scored ${accuracy} percent. Don't worry! Practice makes you better. We believe in you!`);
      }, 800);
      setPhase('failure');
    }

    // Notify parent
    if (onComplete) onComplete(data);
  }, [activity, difficulty, name, onComplete]);

  /* ── Close handler ── */
  const handleClose = () => {
    stopSpeakSequence();
    clearInterval(timerRef.current);
    onClose?.();
  };

  /* ── Restart ── */
  const handleRestart = () => {
    stopSpeakSequence();
    setPhase('instruction');
    setCountdown(3);
    setTimer(0);
    setShowConfetti(false);
    setResultData(null);
    setInstructionStep(0);
    setVoicePlaying(false);
    clearInterval(timerRef.current);
  };

  /* ── Render game via dynamic router ── */
  const renderGame = () => (
    <GameRouter
      activity={activity}
      difficulty={difficulty}
      onComplete={handleGameComplete}
      onCorrect={playCorrectDing}
      onWrong={() => {}}
      paused={false}
      darkMode={darkMode}
    />
  );

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 10000,
      background: D ? 'linear-gradient(160deg,#0a0015,#130a38,#05091a)' : 'linear-gradient(160deg,#f0ecff,#dbeafe,#fdf2f8)',
      display: 'flex', flexDirection: 'column', overflow: 'auto',
      fontFamily: "'Nunito', 'Fredoka One', sans-serif",
    }}>
      <style>{`
        @keyframes aeFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-20px)} }
        @keyframes aeFloatX { 0%,100%{transform:translateX(0)} 50%{transform:translateX(30px)} }
        @keyframes aeFloatY { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-30px)} }
        @keyframes aeBounceV { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-20px) scale(1.05)} }
        @keyframes aeSpin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes aePulseGlow { 0%,100%{filter:drop-shadow(0 0 20px rgba(251,191,36,0.4))} 50%{filter:drop-shadow(0 0 40px rgba(251,191,36,0.8))} }
        @keyframes aeRuleHighlight { 0%,100%{transform:scale(1); box-shadow:0 0 0 transparent;} 50%{transform:scale(1.03); box-shadow:0 10px 25px ${actColor}50;} }
        @keyframes aeButtonPremium { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
        @keyframes aeWobble { 0%, 100% {transform: rotate(-8deg);} 50% {transform: rotate(8deg);} }
        @keyframes aeScalePulse { 0%, 100% {transform: scale(1);} 50% {transform: scale(1.15);} }
        @keyframes aeFlip { 0%, 10% {transform: perspective(400px) rotateY(0);} 40%, 100% {transform: perspective(400px) rotateY(360deg);} }
        .premium-hover:hover { transform: translateY(-6px) scale(1.03); box-shadow: 0 15px 35px rgba(0,0,0,0.2) !important; }
      `}</style>
      <ConfettiCanvas active={showConfetti} />
      <FloatingStars />
      <CartoonBackground darkMode={D} active={phase === 'instruction'} />

      {/* ═══════════ TOP BAR ═══════════ */}
      <div style={{
        position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', padding: '12px 20px',
        background: D ? 'rgba(0,0,0,.4)' : 'rgba(255,255,255,.8)',
        backdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${D ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)'}`,
      }}>
        {/* Left: Activity info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 14,
            background: actColor + '22', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, border: `2px solid ${actColor}40`,
            animation: phase === 'gameplay' ? 'aePulse 2s ease-in-out infinite' : 'none',
          }}>
            {activity.icon || '🎮'}
          </div>
          <div>
            <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 16, color: D ? '#fff' : '#1e293b', lineHeight: 1.2 }}>
              {activity.title || 'Activity'}
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, color: D ? 'rgba(255,255,255,.5)' : '#64748b' }}>
              {activity.skill || activity.category || 'Fun Activity'} · {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
            </div>
          </div>
        </div>

        {/* Center: Timer + Score (gameplay only) */}
        {(phase === 'gameplay' || phase === 'results' || phase === 'failure') && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              background: phase === 'gameplay'
                ? 'linear-gradient(135deg,#3b82f6,#0ea5e9)'
                : resultData?.passed ? 'linear-gradient(135deg,#10b981,#34d399)' : 'linear-gradient(135deg,#f59e0b,#fbbf24)',
              borderRadius: 14, padding: '8px 18px', display: 'flex', alignItems: 'center', gap: 8,
              boxShadow: '0 4px 20px rgba(0,0,0,.2)',
              animation: phase === 'gameplay' ? 'aePulse 1.5s ease-in-out infinite' : 'none',
            }}>
              <span style={{ fontSize: 16 }}>⏱️</span>
              <span style={{ fontFamily: "'Fredoka One',cursive", fontSize: 20, color: '#fff' }}>{fmtTimer(timer)}</span>
            </div>
          </div>
        )}

        {/* Right: Close button */}
        <button onClick={handleClose} style={{
          width: 40, height: 40, borderRadius: 14, border: 'none',
          background: D ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)',
          color: D ? '#fff' : '#64748b', fontSize: 20, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = '#ef444422'; e.currentTarget.style.color = '#ef4444'; }}
          onMouseLeave={e => { e.currentTarget.style.background = D ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)'; e.currentTarget.style.color = D ? '#fff' : '#64748b'; }}>
          ✕
        </button>
      </div>

      {/* ═══════════════════════════════════════
          📖 INSTRUCTION PHASE
      ═══════════════════════════════════════ */}
      {phase === 'instruction' && (
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: '40px 24px', position: 'relative', zIndex: 2,
        }}>
          <div style={{ maxWidth: 800, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', animation: 'aeSlideUp .6s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
            
            {/* Header: Greeting & Icon */}
            <div style={{ textAlign: 'center', marginBottom: 28, position: 'relative' }}>
              <div style={{
                position: 'absolute', top: -30, right: -40, fontSize: 40,
                animation: 'aeBounceV 3s infinite', zIndex: 3
              }}>✨</div>
              <div style={{
                width: 130, height: 130, borderRadius: 40,
                background: `linear-gradient(135deg,${actColor},#a855f7)`,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 70,
                boxShadow: `0 20px 50px ${actColor}66, inset 0 6px 20px rgba(255,255,255,0.4)`, 
                animation: 'aeBounceV 4s ease-in-out infinite, aePulseGlow 3s infinite',
                border: '6px solid rgba(255,255,255,0.8)'
              }}>
                {activity.icon || '🎮'}
              </div>
              <h2 style={{
                fontFamily: "'Fredoka One',cursive", fontSize: 42, margin: '24px 0 10px',
                color: '#fff', textShadow: `0 4px 15px ${actColor}66, 0 2px 4px rgba(0,0,0,0.3)`,
                letterSpacing: 1
              }}>
                {activity.title || 'Activity'}
              </h2>
              <div style={{ 
                fontSize: 18, fontWeight: 800, color: D ? '#e2e8f0' : '#334155',
                background: D ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.8)',
                padding: '8px 24px', borderRadius: 30, display: 'inline-block',
                boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: `2px solid ${actColor}40`
              }}>
                👋 Hello <span style={{ color: actColor }}>{name}</span>! Let's Play!
              </div>
            </div>

            {/* Main Content Layout */}
            <div style={{ display: 'flex', gap: 24, width: '100%', flexWrap: 'wrap', justifyContent: 'center' }}>
              
              {/* Left Column: Rules */}
              <div style={{ flex: '1 1 400px', maxWidth: 500 }}>
                <div style={{
                  background: D ? 'rgba(30,41,59,.8)' : 'rgba(255,255,255,.9)',
                  backdropFilter: 'blur(20px)',
                  border: `3px solid ${actColor}40`,
                  borderRadius: 24, padding: '28px',
                  boxShadow: `0 20px 40px ${actColor}20`,
                  animation: 'aeSlideUp .5s ease .2s both',
                }}>
                  <div style={{ fontSize: 13, fontWeight: 900, color: actColor, letterSpacing: 2, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 20 }}>📋</span> HOW TO PLAY
                  </div>
                  
                  {/* Objective Card (Added Back inside the Rules column) */}
                  <div style={{
                    background: actColor + '11', border: `2px dashed ${actColor}44`,
                    borderRadius: 16, padding: '16px', marginBottom: 20,
                  }}>
                    <div style={{ fontSize: 11, fontWeight: 900, color: actColor, letterSpacing: 1.5, marginBottom: 6 }}>🎯 OBJECTIVE</div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: D ? '#fff' : '#1e293b', lineHeight: 1.4 }}>{info.objective}</div>
                  </div>
                  
                  {info.rules.map((rule, i) => {
                    const isActive = instructionStep === i;
                    return (
                      <div key={i} style={{
                        display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px',
                        borderRadius: 18, marginBottom: 12, transition: 'all .4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                        background: isActive ? actColor : (D ? 'rgba(0,0,0,.2)' : '#f8fafc'),
                        border: `2px solid ${isActive ? '#fff' : 'transparent'}`,
                        transform: isActive ? 'scale(1.05) translateX(10px)' : 'scale(1)',
                        boxShadow: isActive ? `0 15px 30px ${actColor}66` : 'none',
                        animation: isActive ? 'none' : `aeSlideUp .4s ease ${0.3 + i * 0.1}s both`,
                        cursor: 'pointer', zIndex: isActive ? 10 : 1, position: 'relative'
                      }} onClick={() => { setInstructionStep(i); window.speechSynthesis.cancel(); speak(rule); }}>
                        <div style={{
                          width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                          background: isActive ? '#fff' : actColor + '20',
                          color: isActive ? actColor : actColor,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 900, fontSize: 18, transition: 'all .3s',
                          boxShadow: isActive ? '0 4px 10px rgba(0,0,0,0.2)' : 'none'
                        }}>{i + 1}</div>
                        <div style={{ 
                          fontSize: 16, fontWeight: isActive ? 800 : 700, 
                          color: isActive ? '#fff' : (D ? '#e2e8f0' : '#1e293b'), 
                          lineHeight: 1.4, transition: 'all .3s' 
                        }}>
                          {rule}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Stats & Actions */}
              <div style={{ flex: '1 1 300px', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 20 }}>
                
                {/* Info Cards Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, animation: 'aeSlideUp .5s ease .4s both' }}>
                  <div className="premium-hover" style={{
                    background: 'linear-gradient(135deg, #0ea5e9, #3b82f6)', /* Professional attractive cyan/blue gradient for clock */
                    borderRadius: 24, padding: '24px 16px', textAlign: 'center',
                    boxShadow: '0 12px 24px rgba(14,165,233,.3)', border: '2px solid rgba(255,255,255,0.4)',
                    transition: 'transform .3s, box-shadow .3s'
                  }}>
                    <div style={{ fontSize: 36, animation: 'aeWobble 2s cubic-bezier(0.4, 0, 0.2, 1) infinite' }}>⏱️</div>
                    <div style={{ fontSize: 15, fontWeight: 900, color: '#fff', marginTop: 12 }}>No Timer</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.8)' }}>Go at your pace</div>
                  </div>
                  
                  <div className="premium-hover" style={{
                    background: 'linear-gradient(135deg, #f43f5e, #fb923c)', /* Beautiful magenta/orange gradient for stars */
                    borderRadius: 24, padding: '24px 16px', textAlign: 'center',
                    boxShadow: '0 12px 24px rgba(244,63,94,.3)', border: '2px solid rgba(255,255,255,0.4)',
                    transition: 'transform .3s, box-shadow .3s'
                  }}>
                    <div style={{ fontSize: 36, animation: 'aeScalePulse 2s ease-in-out infinite' }}>⭐</div>
                    <div style={{ fontSize: 15, fontWeight: 900, color: '#fff', marginTop: 12 }}>3 Stars</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.8)' }}>Max Reward</div>
                  </div>

                  <div className="premium-hover" style={{
                    gridColumn: '1 / -1',
                    background: `linear-gradient(135deg, ${actColor}, #8b5cf6)`,
                    borderRadius: 24, padding: '20px', display: 'flex', alignItems: 'center', gap: 16,
                    boxShadow: `0 12px 24px ${actColor}40`, border: '2px solid rgba(255,255,255,0.4)',
                    transition: 'transform .3s, box-shadow .3s'
                  }}>
                    <div style={{ fontSize: 40, animation: 'aeFlip 4s ease-in-out infinite' }}>🏆</div>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase' }}>Difficulty</div>
                      <div style={{ fontSize: 22, fontWeight: 900, color: '#fff' }}>{difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}</div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, animation: 'aeSlideUp .5s ease .6s both', marginTop: 'auto' }}>
                  <button onClick={playVoice} style={{
                    padding: '20px', borderRadius: 24, border: `2px solid ${actColor}40`,
                    background: D ? 'rgba(0,0,0,.4)' : 'rgba(255,255,255,.9)',
                    backdropFilter: 'blur(10px)',
                    color: D ? '#fff' : actColor, fontSize: 18, fontWeight: 900,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                    transition: 'all .3s', fontFamily: "'Fredoka One',cursive",
                    boxShadow: '0 10px 20px rgba(0,0,0,0.05)'
                  }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.background = actColor+'11'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.background = D ? 'rgba(0,0,0,.4)' : 'rgba(255,255,255,.9)'; }}>
                    <span style={{ fontSize: 24 }}>{voicePlaying ? '🔊' : '🔈'}</span> 
                    {voicePlaying ? 'Reading Instructions...' : 'Play Voice'}
                  </button>
                  
                  <button onClick={handleStart} style={{
                    padding: '22px', borderRadius: 24, border: '4px solid rgba(255,255,255,0.3)',
                    fontSize: 26, fontWeight: 900, cursor: 'pointer', color: '#fff',
                    fontFamily: "'Fredoka One',cursive", letterSpacing: 1,
                    background: `linear-gradient(45deg, ${actColor}, #ec4899, ${actColor})`,
                    backgroundSize: '200% auto',
                    boxShadow: `0 15px 35px ${actColor}66, inset 0 4px 10px rgba(255,255,255,0.4)`,
                    transition: 'all .3s', animation: 'aeButtonPremium 3s linear infinite, aePulseGlow 2s infinite',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14,
                  }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px) scale(1.02)'; e.currentTarget.style.filter = 'brightness(1.1)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.filter = 'none'; }}>
                    <span style={{ fontSize: 32, animation: 'aeFloatX 2s infinite alternate' }}>🚀</span> 
                    START PLAYING!
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          ⏱️ COUNTDOWN PHASE
      ═══════════════════════════════════════ */}
      {phase === 'countdown' && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 100,
          background: 'radial-gradient(circle at center, #1e1b4b 0%, #020617 100%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden'
        }}>
          {/* Animated Stars Background */}
          {Array.from({length: 40}).map((_, i) => (
            <div key={i} style={{
              position: 'absolute', width: Math.random()*4+2, height: Math.random()*4+2,
              background: '#fff', borderRadius: '50%',
              left: `${Math.random()*100}%`, top: `${Math.random()*100}%`,
              opacity: Math.random() * 0.8 + 0.2,
              animation: `aePulseGlow ${Math.random()*2+1}s infinite alternate`
            }} />
          ))}

          {/* Central Rocket */}
          <div style={{
            position: 'relative',
            animation: countdown > 0 
              ? `aeWobble ${countdown === 3 ? '0.5s' : countdown === 2 ? '0.2s' : '0.1s'} infinite`
              : 'aeRocketLaunch 1s cubic-bezier(0.5, 0, 0.2, 1) forwards',
            zIndex: 10
          }}>
            <div style={{ fontSize: 160, filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.5))' }}>🚀</div>
            
            {/* Flames at 1 and 0 */}
            {countdown <= 1 && countdown >= 0 && (
              <div style={{
                position: 'absolute', bottom: -20, left: '50%', transform: 'translateX(-50%)',
                fontSize: 80, animation: 'aeFireFlicker 0.1s infinite alternate',
                filter: 'drop-shadow(0 0 20px #f97316)'
              }}>🔥</div>
            )}
            
            {/* Smoke at 2, 1, and 0 */}
            {countdown <= 2 && countdown >= 0 && (
              <div style={{ position: 'absolute', bottom: -60, left: '50%', transform: 'translateX(-50%)', width: 240, height: 100 }}>
                {Array.from({length: 8}).map((_, i) => (
                  <div key={i} style={{
                    position: 'absolute', background: 'rgba(255,255,255,0.8)',
                    width: 40 + Math.random()*60, height: 40 + Math.random()*60,
                    borderRadius: '50%', filter: 'blur(8px)',
                    left: 20 + i * 25, bottom: -20 + Math.random()*30,
                    animation: `aeSmokePuff 1s infinite alternate ${i * 0.1}s`
                  }} />
                ))}
              </div>
            )}
          </div>

          {/* Countdown Text */}
          <div style={{
            fontFamily: "'Fredoka One',cursive",
            fontSize: countdown > 0 ? 140 : 180,
            color: countdown === 3 ? '#3b82f6' : countdown === 2 ? '#f59e0b' : countdown === 1 ? '#ef4444' : '#10b981',
            textShadow: '0 10px 30px rgba(0,0,0,0.8)',
            marginTop: 40,
            animation: 'aeScalePulse 1s infinite',
            zIndex: 11
          }}>
            {countdown > 0 ? countdown : 'GO!'}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          🎮 GAMEPLAY PHASE — wrapped in premium HUD
      ═══════════════════════════════════════ */}
      {phase === 'gameplay' && (
        <ActivityGameScreen
          activityName={activity.title || 'Activity'}
          activityType={activity.category || activity.type || 'Game'}
          instruction={info.objective}
          totalQuestions={10}
          timeLimit={null}
          maxAttempts={5}
          totalSteps={10}
          onComplete={handleGameComplete}
          onQuit={handleClose}
          darkMode={darkMode}
          totalStars={studentTotalStars}
        >
          {({ addCorrect, addWrong, handleComplete: hudComplete, paused: hudPaused }) => (
            <GameRouter
              activity={activity}
              difficulty={difficulty}
              onComplete={(result) => {
                // DO NOT call hudComplete() here — that triggers ActivityGameScreen's
                // own completion overlay which fights with our results phase.
                // The ActivityEngine handles the results UI entirely.
                handleGameComplete(result);
              }}
              onCorrect={() => { addCorrect(100); playCorrectDing(); }}
              onWrong={() => { addWrong(); }}
              paused={hudPaused}
              darkMode={darkMode}
            />
          )}
        </ActivityGameScreen>
      )}

      {/* ═══════════════════════════════════════
          🏆 RESULTS PHASE (Success)
      ═══════════════════════════════════════ */}
      {phase === 'results' && resultData && (
        <div style={{
          flex: 1, display: 'flex', alignItems: 'center',
          justifyContent: 'center', padding: '24px 40px', position: 'relative', zIndex: 2,
        }}>
          {/* Horizontal 2-column layout — fits viewport, no scroll */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 48, maxWidth: 900, width: '100%', flexWrap: 'wrap', justifyContent: 'center' }}>

            {/* LEFT COLUMN — Trophy, message, stars */}
            <div style={{ flex: '1 1 300px', textAlign: 'center', minWidth: 260 }}>
              <div style={{
                fontSize: 80, marginBottom: 12,
                animation: 'aeResultFloat 3s ease-in-out infinite',
                filter: 'drop-shadow(0 10px 28px rgba(245,158,11,.5))',
              }}>
                {resultData.accuracy >= 90 ? '🏆' : resultData.accuracy >= 70 ? '🎉' : '⭐'}
              </div>
              <h2 style={{
                fontFamily: "'Fredoka One',cursive", fontSize: 28,
                background: 'linear-gradient(135deg,#10b981,#34d399,#0ea5e9)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                marginBottom: 6,
              }}>
                {resultMsgRef.current}
              </h2>
              <p style={{
                fontSize: 15, fontWeight: 700, color: D ? 'rgba(255,255,255,.6)' : '#64748b',
                marginBottom: 16, lineHeight: 1.4,
              }}>
                Congratulations <span style={{ color: '#fbbf24', fontFamily: "'Fredoka One',cursive" }}>{name}</span>! You did amazing!
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
                {[1, 2, 3].map(s => (
                  <span key={s} style={{
                    fontSize: 48, display: 'inline-block',
                    filter: s <= resultData.stars ? 'drop-shadow(0 4px 12px rgba(251,191,36,.6))' : 'grayscale(1) opacity(.12)',
                    transform: s <= resultData.stars ? 'scale(1)' : 'scale(0.7)',
                    transition: 'all .5s ease',
                  }}>⭐</span>
                ))}
              </div>
            </div>

            {/* RIGHT COLUMN — Stats + Buttons */}
            <div style={{ flex: '1 1 340px', minWidth: 280 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 20 }}>
                {[
                  ['🎯', `${resultData.accuracy}%`, 'Accuracy', resultData.accuracy >= 80 ? '#10b981' : '#f59e0b'],
                  ['⏱️', fmtTimer(resultData.timeTaken), 'Time', '#3b82f6'],
                  ['🏅', resultData.score, 'Score', '#7c3aed'],
                ].map(([ico, val, lbl, col], i) => (
                  <div key={i} style={{
                    background: D ? 'rgba(255,255,255,.06)' : '#fff',
                    borderRadius: 20, padding: '18px 10px',
                    border: `2px solid ${col}30`,
                    boxShadow: `0 6px 20px ${col}12`,
                    textAlign: 'center',
                    transition: 'transform .3s, box-shadow .3s',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 12px 30px ${col}22`; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = `0 6px 20px ${col}12`; }}
                  >
                    <div style={{ fontSize: 28 }}>{ico}</div>
                    <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 28, color: col, margin: '4px 0' }}>{val}</div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: D ? 'rgba(255,255,255,.45)' : '#64748b', textTransform: 'uppercase', letterSpacing: .5 }}>{lbl}</div>
                  </div>
                ))}
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: 12 }}>
                <button onClick={handleRestart} style={{
                  flex: 1, padding: '15px', borderRadius: 18, border: `2px solid ${D ? 'rgba(255,255,255,.12)' : '#e2e8f0'}`,
                  background: D ? 'rgba(255,255,255,.06)' : '#f8fafc',
                  color: D ? '#fff' : '#1e293b', fontSize: 16, fontWeight: 900,
                  cursor: 'pointer', fontFamily: "'Fredoka One',cursive", transition: 'all .3s',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,.12)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                  🔄 Play Again
                </button>
                <button onClick={handleClose} style={{
                  flex: 1, padding: '15px', borderRadius: 18, border: 'none',
                  background: 'linear-gradient(135deg,#10b981,#34d399)',
                  color: '#fff', fontSize: 16, fontWeight: 900,
                  cursor: 'pointer', fontFamily: "'Fredoka One',cursive",
                  boxShadow: '0 6px 28px rgba(16,185,129,.35)', transition: 'all .3s',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}>
                  🎉 Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          💪 FAILURE PHASE (Encouragement)
      ═══════════════════════════════════════ */}
      {phase === 'failure' && resultData && (
        <div style={{
          flex: 1, display: 'flex', alignItems: 'center',
          justifyContent: 'center', padding: '24px 40px', position: 'relative', zIndex: 2,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 48, maxWidth: 850, width: '100%', flexWrap: 'wrap', justifyContent: 'center' }}>

            {/* LEFT — Motivation */}
            <div style={{ flex: '1 1 280px', textAlign: 'center', minWidth: 240 }}>
              <div style={{ fontSize: 72, marginBottom: 12 }}>💪</div>
              <h2 style={{
                fontFamily: "'Fredoka One',cursive", fontSize: 26,
                color: '#f59e0b', marginBottom: 6,
              }}>
                {pick(FAIL_MSGS)}
              </h2>
              <p style={{
                fontSize: 15, fontWeight: 700, color: D ? 'rgba(255,255,255,.55)' : '#64748b',
                lineHeight: 1.5,
              }}>
                Nice try <span style={{ color: '#fbbf24', fontFamily: "'Fredoka One',cursive" }}>{name}</span>! Practice makes you better. Every champion starts with the first step!
              </p>
            </div>

            {/* RIGHT — Stats + Buttons */}
            <div style={{ flex: '1 1 320px', minWidth: 260 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 16 }}>
                {[
                  ['🎯', `${resultData.accuracy}%`, 'Accuracy'],
                  ['⏱️', fmtTimer(resultData.timeTaken), 'Time'],
                  ['⭐', resultData.stars, 'Stars'],
                ].map(([ico, val, lbl], i) => (
                  <div key={i} style={{
                    background: D ? 'rgba(255,255,255,.05)' : '#fff',
                    borderRadius: 18, padding: '16px 10px',
                    border: `1.5px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`,
                    textAlign: 'center',
                  }}>
                    <div style={{ fontSize: 24 }}>{ico}</div>
                    <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 22, color: '#f59e0b', margin: '4px 0' }}>{val}</div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: D ? 'rgba(255,255,255,.45)' : '#64748b' }}>{lbl}</div>
                  </div>
                ))}
              </div>

              {/* Rainbow line */}
              <div style={{
                height: 4, borderRadius: 99, marginBottom: 16,
                background: 'linear-gradient(90deg,#ef4444,#f59e0b,#10b981,#3b82f6,#7c3aed,#ec4899)',
                animation: 'aeRainbow 3s linear infinite',
                backgroundSize: '200% 100%',
              }} />

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: 12 }}>
                <button onClick={handleClose} style={{
                  flex: '0 0 auto', padding: '14px 22px', borderRadius: 18,
                  border: `2px solid ${D ? 'rgba(255,255,255,.1)' : '#e2e8f0'}`,
                  background: D ? 'rgba(255,255,255,.06)' : '#f8fafc',
                  color: D ? '#fff' : '#1e293b', fontSize: 15, fontWeight: 900,
                  cursor: 'pointer', fontFamily: "'Fredoka One',cursive", transition: 'all .3s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}>
                  ← Back
                </button>
                <button onClick={handleRestart} style={{
                  flex: 1, padding: '14px', borderRadius: 18, border: 'none',
                  background: 'linear-gradient(135deg,#f59e0b,#fbbf24)',
                  color: '#fff', fontSize: 17, fontWeight: 900,
                  cursor: 'pointer', fontFamily: "'Fredoka One',cursive",
                  boxShadow: '0 6px 28px rgba(245,158,11,.35)', transition: 'all .3s',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}>
                  💪 Try Again!
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Keyframe Animations ── */}
      <style>{`
        @keyframes aePulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.03); } }
        @keyframes aeBounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
        @keyframes aeFloat { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-22px) rotate(12deg); } }
        @keyframes aeSlideUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes aeDropDown { from { opacity: 0; transform: translateY(-40px) scale(.5); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes aeStarPop { from { opacity: 0; transform: scale(0) rotate(-180deg); } to { opacity: 1; transform: scale(1) rotate(0deg); } }
        @keyframes aeRingPulse { 0% { transform: translate(-50%,-50%) scale(1); opacity: .4; } 100% { transform: translate(-50%,-50%) scale(1.8); opacity: 0; } }
        @keyframes aeRainbow { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }
        @keyframes aeWobble { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-5deg); } 75% { transform: rotate(5deg); } }
        @keyframes aeRocketLaunch { 0% { transform: translateY(0) scale(1); } 20% { transform: translateY(20px) scale(0.9); } 100% { transform: translateY(-800px) scale(1.1); opacity: 0; } }
        @keyframes aeFireFlicker { 0% { transform: translateX(-50%) scale(1); opacity: 0.8; } 100% { transform: translateX(-50%) scale(1.2); opacity: 1; } }
        @keyframes aeSmokePuff { 0% { transform: scale(0.8) translateY(0); opacity: 0.5; } 100% { transform: scale(1.5) translateY(-20px); opacity: 0; } }
        @keyframes aePulseGlow { 0% { opacity: 0.2; transform: scale(0.8); } 100% { opacity: 0.8; transform: scale(1.2); } }
        @keyframes aeScalePulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
        @keyframes aeResultFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
      `}</style>
    </div>
  );
}
