import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LevelBadge, LevelProgressBar, LevelUpPopup } from './LevelBadge';
import { getLevel } from '../../utils/levelHelper';

/* ════════════════════════════════════════════════════════════════
   🎮 ACTIVITY GAME SCREEN — Premium Animated HUD Wrapper v3
   3-Column: [Left: Accuracy+Score] [Center: Game] [Right: Timer+Stars]
   Big, child-friendly, animated, interactive stat cards.
════════════════════════════════════════════════════════════════ */

/* ── SVG Ring Gauge ── */
function SvgRing({ size = 72, radius = 28, stroke = 5, percent = 0, color = '#60a5fa', duration = 0.8, glow = false }) {
  const circ = 2 * Math.PI * radius;
  const offset = circ - (Math.min(100, Math.max(0, percent)) / 100) * circ;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ filter: glow ? `drop-shadow(0 0 8px ${color}60)` : 'none' }}>
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth={stroke}
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: `stroke-dashoffset ${duration}s linear, stroke 0.5s ease` }} />
    </svg>
  );
}

/* ── Confetti Burst ── */
function CssConfetti({ active }) {
  const pieces = useMemo(() => {
    if (!active) return [];
    const colors = ['#7c3aed','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#a855f7','#0ea5e9','#fbbf24','#34d399'];
    return Array.from({ length: 60 }, (_, i) => ({
      id: i, left: Math.random() * 100, size: 4 + Math.random() * 8,
      color: colors[i % colors.length], delay: Math.random() * 0.6,
      dur: 2.2 + Math.random() * 1.2, rot: Math.random() * 360,
    }));
  }, [active]);
  if (!active) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 100 }}>
      {pieces.map(p => (
        <div key={p.id} style={{
          position: 'absolute', left: `${p.left}%`, top: -20,
          width: p.size, height: p.size * 1.6, background: p.color,
          borderRadius: 2, transform: `rotate(${p.rot}deg)`,
          animation: `agsFall ${p.dur}s ease-in ${p.delay}s forwards`,
        }} />
      ))}
    </div>
  );
}

/* ── Star Display with premium spring ── */
function StarDisplay({ earned, size = 30 }) {
  return (
    <div style={{ display: 'flex', gap: 5, justifyContent: 'center', alignItems: 'center' }}>
      {[1, 2, 3].map(s => (
        <motion.span key={s}
          animate={s <= earned
            ? { scale: [0.2, 1.6, 1], opacity: 1, filter: 'grayscale(0) drop-shadow(0 0 14px #fbbf24)', rotate: [0, 15, -15, 0] }
            : { scale: 1, opacity: 0.18, filter: 'grayscale(1)', rotate: 0 }}
          transition={s <= earned
            ? { type: 'spring', stiffness: 600, damping: 10, delay: s * 0.2 }
            : { duration: 0.3 }}
          style={{ fontSize: size, display: 'inline-block', lineHeight: 1, cursor: 'default' }}
        >⭐</motion.span>
      ))}
    </div>
  );
}

/* ── Floating Score Delta ── */
function ScoreDelta({ delta }) {
  if (!delta) return null;
  return (
    <motion.div key={Date.now()}
      initial={{ opacity: 1, y: 0, scale: 1.2 }} animate={{ opacity: 0, y: -36, scale: 0.6 }}
      transition={{ duration: 0.85, ease: 'easeOut' }}
      style={{
        position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)',
        fontSize: 16, fontWeight: 900, color: '#fbbf24', pointerEvents: 'none',
        fontFamily: "'Baloo 2', cursive", textShadow: '0 0 12px rgba(251,191,36,.7)',
      }}>+{delta}</motion.div>
  );
}

/* ── Premium Stat Card ── */
function StatCard({ children, color = '#7c3aed', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 15 }} animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, type: 'spring', stiffness: 300, damping: 18 }}
      whileHover={{
        scale: 1.07, y: -5,
        boxShadow: `0 0 0 2.5px ${color}55, 0 14px 32px ${color}22`,
        borderColor: `${color}70`,
      }}
      whileTap={{ scale: 0.96 }}
      style={{
        background: 'rgba(255,255,255,.04)', borderRadius: 22, padding: '16px 10px',
        textAlign: 'center', border: '2px solid rgba(255,255,255,.06)',
        backdropFilter: 'blur(10px)', cursor: 'default',
        transition: 'border-color 0.4s, box-shadow 0.4s',
        position: 'relative', overflow: 'hidden',
      }}>
      {/* Hover radial glow */}
      <motion.div
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        style={{
          position: 'absolute', inset: 0, borderRadius: 20, pointerEvents: 'none',
          background: `radial-gradient(circle at 50% 110%, ${color}12, transparent 70%)`,
        }} />
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function ActivityGameScreen({
  activityName = 'Activity',
  activityType = 'Game',
  instruction = '',
  totalQuestions = 5,
  timeLimit = null,
  maxAttempts = 3,
  totalSteps = 5,
  totalStars: initialTotalStars = 0,
  onComplete,
  onQuit,
  children,
  darkMode,
}) {
  /* ── State ── */
  const [elapsed, setElapsed] = useState(0);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [attemptsUsed, setAttemptsUsed] = useState(0);
  const [currentStep, setCurrentStep] = useState(1);
  const [paused, setPaused] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [feedbackKey, setFeedbackKey] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [finalStats, setFinalStats] = useState(null);
  const [lastDelta, setLastDelta] = useState(null);
  const [sessionStars, setSessionStars] = useState(0);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [newLevelData, setNewLevelData] = useState(null);
  const elapsedRef = useRef(0);
  const lastTickRef = useRef(Date.now());
  const feedbackTimer = useRef(null);

  /* ── Live total stars (initial + session earned) ── */
  const liveTotalStars = initialTotalStars + sessionStars;

  /* ── Derived ── */
  const answered = correct + attemptsUsed;
  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  const starsEarned = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 50 ? 1 : 0;

  /* ── Count-UP timer (pause-aware) ── */
  useEffect(() => {
    if (completed || paused) return;
    lastTickRef.current = Date.now();
    const t = setInterval(() => {
      const now = Date.now();
      elapsedRef.current += (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;
      setElapsed(Math.floor(elapsedRef.current));
    }, 500);
    return () => clearInterval(t);
  }, [paused, completed]);

  const fmtTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  /* Timer ring color shifts over time */
  const timerColor = elapsed < 60 ? '#60a5fa' : elapsed < 180 ? '#34d399' : '#fbbf24';

  /* ── TTS ── */
  const speakText = useCallback((text) => {
    if (!('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.85; u.pitch = 1.1; u.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const v = voices.find(v => v.lang.startsWith('en') && /female|zira|samantha/i.test(v.name))
      || voices.find(v => v.lang.startsWith('en')) || voices[0];
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => speakText(instruction), 2000);
    return () => { clearTimeout(t); window.speechSynthesis.cancel(); };
  }, []);

  /* ── Starfield ── */
  const starsRef = useRef(null);
  useEffect(() => {
    if (!starsRef.current) return;
    const el = starsRef.current; el.innerHTML = '';
    for (let i = 0; i < 30; i++) {
      const star = document.createElement('div');
      const s = 1 + Math.random() * 3;
      Object.assign(star.style, {
        position: 'absolute', width: s + 'px', height: s + 'px', background: '#fff',
        borderRadius: '50%', left: Math.random() * 100 + '%', top: Math.random() * 100 + '%',
        animation: `agsTwinkle ${2 + Math.random() * 4}s ease-in-out ${Math.random() * 4}s infinite`,
      });
      el.appendChild(star);
    }
  }, []);

  /* ── Child API ── */
  const addCorrect = useCallback((pts = 100) => {
    if (completed) return;
    setCorrect(p => p + 1);
    setScore(p => p + pts);
    setCurrentStep(p => Math.min(totalSteps, p + 1));
    setLastDelta(pts);
    setTimeout(() => setLastDelta(null), 500);
    clearTimeout(feedbackTimer.current);
    setFeedbackKey(k => k + 1);
    setFeedback({ type: 'correct', message: `Correct! +${pts}` });
    feedbackTimer.current = setTimeout(() => setFeedback(null), 1500);

    // Level-up detection: each correct = ~1 star (simplified for live preview)
    setSessionStars(prev => {
      const next = prev + 1;
      const oldLevel = getLevel(initialTotalStars + prev);
      const newLevel = getLevel(initialTotalStars + next);
      if (newLevel.level > oldLevel.level) {
        setNewLevelData(newLevel);
        setShowLevelUp(true);
      }
      return next;
    });
  }, [completed, totalSteps, initialTotalStars]);

  const addWrong = useCallback(() => {
    if (completed) return;
    setAttemptsUsed(p => p + 1);
    clearTimeout(feedbackTimer.current);
    setFeedbackKey(k => k + 1);
    setFeedback({ type: 'wrong', message: 'Try Again!' });
    feedbackTimer.current = setTimeout(() => setFeedback(null), 1500);
  }, [completed]);

  const handleComplete = useCallback(() => {
    if (completed) return;
    const timeTaken = elapsed;
    const acc = totalQuestions > 0 ? Math.round((correct / Math.max(1, totalQuestions)) * 100) : 0;
    const stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 50 ? 1 : 0;
    const stats = { accuracy: acc, timeTaken, score, starsEarned: stars, attemptsUsed, correct, totalQuestions };
    setFinalStats(stats);
    setCompleted(true);
    onComplete?.(stats);
  }, [completed, correct, score, elapsed, attemptsUsed, totalQuestions, onComplete]);

  const handlePlayAgain = () => {
    setElapsed(0); setScore(0); setCorrect(0); setAttemptsUsed(0);
    setCurrentStep(1); setPaused(false); setFeedback(null);
    setCompleted(false); setFinalStats(null); setLastDelta(null);
    elapsedRef.current = 0; lastTickRef.current = Date.now();
  };

  /* ════════════════════════════════════════════
     📊 COMPLETION SCREEN
  ════════════════════════════════════════════ */
  if (completed && finalStats) {
    const resultTitle = finalStats.starsEarned >= 3 ? '🌟 Amazing Work!' : finalStats.starsEarned >= 2 ? '🎉 Well Done!' : '💪 Good Try!';
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'linear-gradient(160deg, #0f0c29 0%, #1a0f3a 40%, #0d1f35 100%)', fontFamily: "'Nunito', sans-serif" }}>
        <CssConfetti active={finalStats.starsEarned > 0} />
        <div ref={starsRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
        <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }} style={{ maxWidth: 500, width: '100%', textAlign: 'center', position: 'relative', zIndex: 2 }}>
          <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.15 }} style={{ fontSize: 84, marginBottom: 10, filter: 'drop-shadow(0 8px 24px rgba(251,191,36,.35))' }}>🏆</motion.div>
          <h2 style={{ fontFamily: "'Baloo 2', cursive", fontSize: 36, color: '#fff', margin: '0 0 4px' }}>{resultTitle}</h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,.5)', margin: '0 0 24px', fontWeight: 600 }}>You completed {activityName}</p>
          <div style={{ marginBottom: 28 }}><StarDisplay earned={finalStats.starsEarned} size={52} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
            {[['🎯', `${finalStats.accuracy}%`, 'Accuracy', '#34d399'], ['⏱️', fmtTime(finalStats.timeTaken), 'Time', '#60a5fa'], ['💯', finalStats.score, 'Score', '#fbbf24'], ['🔁', finalStats.attemptsUsed, 'Misses', '#a855f7']].map(([ico, val, lbl, col], i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + i * 0.1, type: 'spring' }}
                whileHover={{ scale: 1.06, y: -4, boxShadow: `0 0 0 2px ${col}50, 0 12px 28px ${col}25` }}
                style={{ background: 'rgba(255,255,255,.05)', borderRadius: 22, padding: '20px 8px', border: `2px solid ${col}20`, textAlign: 'center', backdropFilter: 'blur(8px)' }}>
                <div style={{ fontSize: 26 }}>{ico}</div>
                <div style={{ fontFamily: "'Baloo 2', cursive", fontSize: 28, color: col, lineHeight: 1.1, marginTop: 4 }}>{val}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,.4)', fontWeight: 800, marginTop: 4 }}>{lbl}</div>
              </motion.div>
            ))}
          </div>
          {finalStats.starsEarned >= 3 && (
            <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.85, type: 'spring' }}
              style={{ background: 'rgba(251,191,36,.06)', border: '1px solid rgba(251,191,36,.16)', borderRadius: 16, padding: '14px 22px', marginBottom: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, color: '#fbbf24', fontWeight: 800, fontSize: 16 }}>
              <motion.span animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} style={{ fontSize: 28, display: 'inline-block' }}>🏅</motion.span>
              Badge Unlocked!
            </motion.div>
          )}
          <div style={{ display: 'flex', gap: 14, marginTop: 8 }}>
            <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }} onClick={handlePlayAgain}
              style={{ flex: 1, padding: '17px', borderRadius: 18, border: '1px solid rgba(255,255,255,.12)', background: 'rgba(255,255,255,.04)', color: '#fff', fontSize: 16, fontWeight: 800, cursor: 'pointer', fontFamily: "'Nunito', sans-serif" }}>🔁 Play Again</motion.button>
            <motion.button whileHover={{ scale: 1.04, y: -2, boxShadow: '0 12px 32px rgba(124,58,237,.5)' }} whileTap={{ scale: 0.97 }} onClick={onQuit}
              style={{ flex: 1, padding: '17px', borderRadius: 18, border: 'none', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', color: '#fff', fontSize: 16, fontWeight: 800, cursor: 'pointer', fontFamily: "'Nunito', sans-serif", boxShadow: '0 6px 24px rgba(124,58,237,.35)' }}>Next Activity ▶</motion.button>
          </div>
        </motion.div>
        <style>{AGS_KEYFRAMES}</style>
      </div>
    );
  }

  /* ════════════════════════════════════════════
     🎮 MAIN HUD — 3-Column Layout
  ════════════════════════════════════════════ */
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', flexDirection: 'column', background: 'linear-gradient(160deg, #0f0c29 0%, #1a0f3a 40%, #0d1f35 100%)', fontFamily: "'Nunito', sans-serif", overflow: 'hidden' }}>
      <div ref={starsRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }} />

      {/* ─── TOP BAR ─── */}
      <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        style={{ position: 'relative', zIndex: 3, display: 'flex', alignItems: 'center', padding: '10px 16px', gap: 10, background: 'linear-gradient(180deg, rgba(15,12,41,.92), rgba(15,12,41,.6))', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,.05)' }}>

        {/* ← Back */}
        <motion.button whileHover={{ scale: 1.1, background: 'rgba(124,58,237,.2)' }} whileTap={{ scale: 0.9 }} onClick={() => setPaused(true)} style={iconBtnStyle}>←</motion.button>

        {/* Activity name */}
        <div style={{ minWidth: 0, marginRight: 'auto' }}>
          <div style={{ fontSize: 10, fontWeight: 800, color: '#a78bfa', textTransform: 'uppercase', letterSpacing: 1.5 }}>{activityType}</div>
          <div style={{ fontSize: 17, fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{activityName}</div>
        </div>

        {/* ─── Level Badge (left of dots) + Progress Dots (center) + Level Progress (right of dots) ─── */}
        <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', display: 'flex', gap: 14, alignItems: 'center' }}>
          <LevelBadge totalStars={liveTotalStars} />
          {Array.from({ length: totalSteps }, (_, i) => {
            const step = i + 1;
            const isDone = step < currentStep;
            const isCurrent = step === currentStep;
            return (
              <motion.div key={i}
                animate={{
                  scale: isCurrent ? 1.5 : 1,
                  width: isCurrent ? 24 : isDone ? 10 : 8,
                  height: isCurrent ? 10 : isDone ? 10 : 8,
                  backgroundColor: isDone ? '#34d399' : isCurrent ? '#ffffff' : 'rgba(255,255,255,.12)',
                  boxShadow: isDone
                    ? '0 0 12px rgba(52,211,153,.7), 0 0 4px rgba(52,211,153,.4)'
                    : isCurrent
                    ? '0 0 14px rgba(255,255,255,.4), 0 0 6px rgba(255,255,255,.2)'
                    : 'none',
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                style={{ borderRadius: 99 }}
              />
            );
          })}
          <LevelProgressBar totalStars={liveTotalStars} />
        </div>

        {/* Right: hint + pause + listen */}
        {instruction && (
          <div style={{ maxWidth: 180, padding: '5px 10px', borderRadius: 10, background: 'rgba(251,191,36,.06)', border: '1px solid rgba(251,191,36,.12)', fontSize: 11, color: '#fbbf24', fontWeight: 600, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flexShrink: 1 }} title={instruction}>💡 {instruction}</div>
        )}
        <motion.button whileHover={{ scale: 1.1, background: 'rgba(124,58,237,.2)' }} whileTap={{ scale: 0.9 }} onClick={() => setPaused(true)} style={iconBtnStyle}>⏸</motion.button>
        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => speakText(instruction)}
          style={{ ...iconBtnStyle, background: 'rgba(124,58,237,.12)', border: '1px solid rgba(167,139,250,.2)', color: '#a78bfa', animation: 'agsPulseGlow 2.5s ease-in-out infinite' }}>🔊</motion.button>
      </motion.div>

      {/* ─── MAIN 3-COLUMN CONTENT ─── */}
      <div style={{ flex: 1, display: 'flex', gap: 14, padding: '14px 16px', overflow: 'hidden', position: 'relative', zIndex: 2 }}>

        {/* ═══ LEFT COLUMN — Accuracy + Score ═══ */}
        <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 250, damping: 22 }}
          style={{ width: 140, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14, justifyContent: 'center' }}>

          {/* Accuracy Card */}
          <StatCard color="#34d399" delay={0.15}>
            <div style={{ position: 'relative', width: 72, height: 72, margin: '0 auto 8px' }}>
              <SvgRing percent={accuracy} color="#34d399" duration={0.8} glow={accuracy > 70} />
              <div style={ringCenterStyle}>
                <AnimatePresence mode="popLayout">
                  <motion.span key={accuracy}
                    initial={{ scale: 1.6, color: '#fff' }}
                    animate={{ scale: 1, color: '#34d399' }}
                    transition={{ type: 'spring', stiffness: 500, damping: 14 }}
                    style={{ fontSize: 18, fontWeight: 900, fontFamily: "'Baloo 2', cursive" }}>{accuracy}%</motion.span>
                </AnimatePresence>
              </div>
            </div>
            <div style={labelStyle}>Accuracy</div>
            <motion.div key={correct} initial={{ scale: 1.3 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400 }}
              style={{ fontSize: 12, color: 'rgba(255,255,255,.35)', fontWeight: 700, marginTop: 3 }}>{correct}/{totalQuestions} correct</motion.div>
          </StatCard>

          {/* Score Card */}
          <StatCard color="#fbbf24" delay={0.25}>
            <div style={{ position: 'relative' }}>
              <AnimatePresence mode="popLayout">
                <motion.div key={score}
                  initial={{ scale: 1.8, color: '#fff' }}
                  animate={{ scale: 1, color: '#fbbf24' }}
                  transition={{ type: 'spring', stiffness: 500, damping: 11 }}
                  style={{ fontFamily: "'Baloo 2', cursive", fontSize: 36, lineHeight: 1, marginTop: 2 }}>{score}</motion.div>
              </AnimatePresence>
              <ScoreDelta delta={lastDelta} />
            </div>
            <div style={labelStyle}>Score</div>
          </StatCard>

          {/* Attempt Dots */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap', padding: '8px 4px' }}>
            {Array.from({ length: maxAttempts }, (_, i) => {
              const isUsed = i < attemptsUsed;
              return (
                <motion.div key={i}
                  animate={isUsed
                    ? { scale: [1, 1.7, 1], backgroundColor: '#f87171', boxShadow: '0 0 10px rgba(248,113,113,.6)' }
                    : { scale: 1, backgroundColor: '#34d399', boxShadow: '0 0 6px rgba(52,211,153,.3)' }}
                  transition={isUsed ? { type: 'spring', stiffness: 600, damping: 10 } : { duration: 0.3 }}
                  style={{ width: 14, height: 14, borderRadius: '50%' }}
                />
              );
            })}
          </div>
        </motion.div>

        {/* ═══ CENTER — GAME AREA ═══ */}
        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.5 }}
          style={{
            flex: 1, position: 'relative', borderRadius: 24,
            background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.06)',
            overflow: 'hidden', display: 'flex', flexDirection: 'column',
            boxShadow: 'inset 0 2px 16px rgba(0,0,0,.2)', minHeight: 0,
          }}>
          {/* Child game */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'auto', padding: 20 }}>
            {typeof children === 'function' ? children({ addCorrect, addWrong, handleComplete, paused }) : children}
          </div>

          {/* ─── FEEDBACK POPUP (1 second, fast pop) ─── */}
          <AnimatePresence mode="wait">
            {feedback && (
              <motion.div key={feedbackKey}
                initial={{ opacity: 0, y: 30, scale: 0.7 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                style={{
                  position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)',
                  padding: '14px 36px', borderRadius: 20, fontWeight: 900, fontSize: 19, zIndex: 20,
                  background: feedback.type === 'correct'
                    ? 'linear-gradient(135deg, rgba(16,185,129,.96), rgba(52,211,153,.96))'
                    : 'linear-gradient(135deg, rgba(239,68,68,.96), rgba(248,113,113,.96))',
                  color: '#fff', whiteSpace: 'nowrap',
                  boxShadow: feedback.type === 'correct'
                    ? '0 10px 36px rgba(16,185,129,.45)' : '0 10px 36px rgba(239,68,68,.45)',
                  backdropFilter: 'blur(12px)',
                }}>
                {feedback.type === 'correct' ? '✅ ' : '❌ '}{feedback.message}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ─── PAUSE OVERLAY ─── */}
          <AnimatePresence>
            {paused && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.9)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 30, borderRadius: 24, backdropFilter: 'blur(16px)' }}>
                <motion.div animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ fontSize: 64, marginBottom: 16, filter: 'drop-shadow(0 0 24px rgba(124,58,237,.3))' }}>⏸</motion.div>
                <div style={{ fontFamily: "'Baloo 2', cursive", fontSize: 30, color: '#fff', marginBottom: 8 }}>Game Paused</div>
                <div style={{ fontSize: 15, color: 'rgba(255,255,255,.4)', marginBottom: 30, fontWeight: 600 }}>Take your time!</div>
                <div style={{ display: 'flex', gap: 16 }}>
                  <motion.button whileHover={{ scale: 1.06, y: -2 }} whileTap={{ scale: 0.95 }} onClick={() => setPaused(false)}
                    style={{ padding: '17px 44px', borderRadius: 20, border: 'none', background: 'linear-gradient(135deg, #10b981, #34d399)', color: '#fff', fontSize: 19, fontWeight: 800, cursor: 'pointer', boxShadow: '0 6px 24px rgba(16,185,129,.35)' }}>▶ Resume</motion.button>
                  <motion.button whileHover={{ scale: 1.06, y: -2, background: 'rgba(255,255,255,.08)' }} whileTap={{ scale: 0.95 }} onClick={onQuit}
                    style={{ padding: '17px 44px', borderRadius: 20, border: '1px solid rgba(255,255,255,.15)', background: 'rgba(255,255,255,.04)', color: '#fff', fontSize: 19, fontWeight: 800, cursor: 'pointer' }}>✕ Quit</motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ═══ RIGHT COLUMN — Timer + Stars ═══ */}
        <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 250, damping: 22 }}
          style={{ width: 140, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14, justifyContent: 'center' }}>

          {/* Timer Card (count-up) */}
          <StatCard color="#60a5fa" delay={0.15}>
            <div style={{ position: 'relative', width: 72, height: 72, margin: '0 auto 8px' }}>
              <SvgRing percent={Math.min(100, (elapsed / 300) * 100)} color={timerColor} duration={0.9} glow={elapsed > 60} />
              <div style={ringCenterStyle}>
                <motion.span key={Math.floor(elapsed / 10)}
                  initial={{ scale: 1.2 }} animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  style={{ fontFamily: "'Baloo 2', cursive", fontSize: 17, fontWeight: 900, color: timerColor }}>{fmtTime(elapsed)}</motion.span>
              </div>
            </div>
            <div style={labelStyle}>Timer</div>
            <motion.div key={elapsed < 30 ? 'a' : elapsed < 120 ? 'b' : 'c'}
              initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
              style={{ fontSize: 11, color: 'rgba(255,255,255,.3)', fontWeight: 700, marginTop: 3 }}>
              {elapsed < 30 ? '⚡ Just started' : elapsed < 120 ? '🎯 Going well' : '🧘 Take your time'}
            </motion.div>
          </StatCard>

          {/* Stars Card */}
          <StatCard color="#fbbf24" delay={0.25}>
            <div style={{ marginTop: 6, marginBottom: 8 }}>
              <StarDisplay earned={starsEarned} size={30} />
            </div>
            <div style={labelStyle}>Stars</div>
            <motion.div key={starsEarned}
              initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
              style={{ fontSize: 11, color: 'rgba(255,255,255,.3)', fontWeight: 700, marginTop: 3 }}>
              {starsEarned >= 3 ? '✨ Perfect!' : starsEarned >= 2 ? '🎯 Great!' : starsEarned >= 1 ? '👍 Keep going!' : '💪 Keep trying!'}
            </motion.div>
          </StatCard>

          {/* ✓ Finish Button */}
          <motion.button
            whileHover={{ scale: 1.06, y: -3, boxShadow: '0 14px 34px rgba(124,58,237,.5)' }}
            whileTap={{ scale: 0.93 }}
            onClick={handleComplete}
            style={{
              padding: '16px 0', borderRadius: 20, border: 'none',
              background: 'linear-gradient(135deg, #7c3aed, #a855f7)', color: '#fff',
              fontSize: 17, fontWeight: 900, cursor: 'pointer', fontFamily: "'Nunito', sans-serif",
              boxShadow: '0 6px 24px rgba(124,58,237,.35)', marginTop: 6, letterSpacing: 0.5,
            }}>✓ Finish</motion.button>
        </motion.div>
      </div>

      <style>{AGS_KEYFRAMES}</style>
      <LevelUpPopup show={showLevelUp} newLevel={newLevelData} onClose={() => setShowLevelUp(false)} />
    </div>
  );
}

/* ── Shared Styles ── */
const iconBtnStyle = {
  width: 42, height: 42, borderRadius: 14, border: '1px solid rgba(255,255,255,.08)',
  background: 'rgba(255,255,255,.06)', color: '#fff', fontSize: 18,
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
  flexShrink: 0, transition: 'background .2s',
};

const labelStyle = {
  fontSize: 12, color: 'rgba(255,255,255,.4)', fontWeight: 800,
  letterSpacing: 0.5, textTransform: 'uppercase', marginTop: 4,
};

const ringCenterStyle = {
  position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
};

/* ── Keyframes ── */
const AGS_KEYFRAMES = `
  @keyframes agsTwinkle {
    0%, 100% { opacity: 0.06; transform: scale(0.6); }
    50% { opacity: 0.5; transform: scale(1.4); }
  }
  @keyframes agsPulseGlow {
    0%, 100% { box-shadow: 0 0 6px rgba(167,139,250,.15), inset 0 0 6px rgba(167,139,250,.05); }
    50% { box-shadow: 0 0 22px rgba(167,139,250,.55), inset 0 0 14px rgba(167,139,250,.15); }
  }
  @keyframes agsFall {
    0% { transform: translateY(0) rotate(0deg); opacity: 1; }
    100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
  }
`;
