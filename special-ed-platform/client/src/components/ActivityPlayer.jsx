import { useState, useEffect, useRef, useCallback } from 'react';

/* ════════════════════════════════════════════════════════════════
   🎮 ACTIVITY PLAYER — Interactive Game Screen
   Phases: INSTRUCTIONS → PLAYING → RESULTS
════════════════════════════════════════════════════════════════ */

/* ── Confetti Particle System ── */
function ConfettiCanvas({ active }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!active) return;
    const c = ref.current, ctx = c.getContext('2d');
    const colors = ['#7c3aed','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#a855f7','#0ea5e9'];
    let particles = Array.from({ length: 150 }, () => ({
      x: Math.random() * c.width, y: Math.random() * -c.height,
      w: 4 + Math.random() * 6, h: 8 + Math.random() * 8,
      vx: (Math.random() - .5) * 4, vy: 2 + Math.random() * 5,
      rot: Math.random() * 360, vr: (Math.random() - .5) * 10,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    let id;
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vy += 0.05;
        if (p.y > c.height + 20) { p.y = -20; p.x = Math.random() * c.width; p.vy = 2 + Math.random() * 5; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * Math.PI / 180);
        ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      id = requestAnimationFrame(draw);
    }; draw();
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', resize); };
  }, [active]);
  if (!active) return null;
  return <canvas ref={ref} style={{ position: 'fixed', inset: 0, zIndex: 10001, pointerEvents: 'none' }} />;
}

/* ── Text-to-Speech helper ── */
function speak(text, onEnd) {
  if (!('speechSynthesis' in window)) { onEnd?.(); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.9; u.pitch = 1.1; u.volume = 1;
  const voices = window.speechSynthesis.getVoices();
  const enVoice = voices.find(v => v.lang.startsWith('en') && v.name.includes('Female'))
    || voices.find(v => v.lang.startsWith('en')) || voices[0];
  if (enVoice) u.voice = enVoice;
  if (onEnd) u.onend = onEnd;
  window.speechSynthesis.speak(u);
}

/* ── Clapping Sound (Web Audio API) ── */
function playClapSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 150, 300, 450, 600].forEach(delay => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 800 + Math.random() * 400;
      osc.type = 'triangle';
      gain.gain.setValueAtTime(0.3, ctx.currentTime + delay / 1000);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay / 1000 + 0.08);
      osc.start(ctx.currentTime + delay / 1000);
      osc.stop(ctx.currentTime + delay / 1000 + 0.1);
    });
  } catch (e) { /* silent fallback */ }
}

/* ── Success Sound ── */
function playSuccessSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 100, 200].forEach((d, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = [523, 659, 784][i];
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.25, ctx.currentTime + d / 1000);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + d / 1000 + 0.4);
      osc.start(ctx.currentTime + d / 1000);
      osc.stop(ctx.currentTime + d / 1000 + 0.5);
    });
  } catch (e) { /* silent fallback */ }
}

/* ── Motivational messages ── */
const SUCCESS_MSGS = [
  "🎉 Amazing job! You're a superstar!",
  "🌟 Brilliant! You nailed it!",
  "🏆 Champion! Keep up the awesome work!",
  "✨ Wonderful! You're learning so fast!",
  "🎊 Fantastic! You should be proud!",
  "💪 Incredible! Nothing can stop you!",
];
const FAIL_MSGS = [
  "💪 Great effort! Every try makes you stronger!",
  "🌈 Don't worry! Learning takes time, and you're doing great!",
  "⭐ You're brave for trying! Let's try again soon!",
  "🎯 Almost there! Practice makes perfect!",
  "🌟 Keep going! Every champion starts with the first step!",
  "💖 We believe in you! You'll get it next time!",
];
const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ── Activity Rules/Instructions by type ── */
function getActivityRules(activity) {
  const type = (activity.type || '').toLowerCase();
  const title = activity.title || 'Activity';
  const rules = {
    cognitive: [
      `Welcome to ${title}! 🧠`,
      "This activity tests your thinking skills.",
      "Read each question carefully before answering.",
      "Take your time — accuracy matters more than speed!",
      "You'll earn stars based on how well you do. Good luck! ⭐"
    ],
    colouring: [
      `Welcome to ${title}! 🎨`,
      "This is a creative colouring activity.",
      "Follow the instructions to colour the right areas.",
      "Be creative and have fun with the colours!",
      "You'll earn stars when you complete it. Let's go! 🌈"
    ],
    thinking: [
      `Welcome to ${title}! 🔍`,
      "This activity challenges your thinking skills.",
      "Look at each problem and think before you answer.",
      "You can take your time — there's no rush!",
      "Try your best and you'll earn stars! 💫"
    ],
    worksheet: [
      `Welcome to ${title}! 📝`,
      "This worksheet has been assigned by your teacher.",
      "Read each question carefully.",
      "Try your best to answer all questions correctly.",
      "You'll earn stars for completing it. Let's begin! ✏️"
    ],
  };
  return rules[type] || rules.thinking;
}

/* ════════════════════════════════════════════════════════════════
   🎮 MAIN ACTIVITY PLAYER COMPONENT
════════════════════════════════════════════════════════════════ */
export default function ActivityPlayer({ activity, onComplete, onClose, darkMode }) {
  const [phase, setPhase] = useState('instructions'); // instructions | countdown | playing | results
  const [ruleIdx, setRuleIdx] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [timer, setTimer] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [resultMsg, setResultMsg] = useState('');
  const [accuracy, setAccuracy] = useState(0);
  const [starsEarned, setStarsEarned] = useState(0);
  const [answers, setAnswers] = useState({});
  const [currentQ, setCurrentQ] = useState(0);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  const D = darkMode;
  const rules = getActivityRules(activity);

  // Generate quiz questions based on activity type
  const questions = useRef(generateQuestions(activity)).current;

  /* ── Instructions Phase: Read rules with voice ── */
  useEffect(() => {
    if (phase !== 'instructions') return;
    const speakRule = (idx) => {
      if (idx >= rules.length) return;
      speak(rules[idx], () => {
        setTimeout(() => {
          if (idx < rules.length - 1) {
            setRuleIdx(idx + 1);
            speakRule(idx + 1);
          }
        }, 300);
      });
    };
    // Small delay then start speaking
    const t = setTimeout(() => speakRule(0), 600);
    return () => { clearTimeout(t); window.speechSynthesis.cancel(); };
  }, [phase]);

  /* ── Countdown Phase ── */
  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown <= 0) {
      setPhase('playing');
      startTimeRef.current = Date.now();
      return;
    }
    speak(countdown.toString());
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  /* ── Timer during gameplay ── */
  useEffect(() => {
    if (phase !== 'playing') return;
    timerRef.current = setInterval(() => {
      setTimer(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 100);
    return () => clearInterval(timerRef.current);
  }, [phase]);

  /* ── Start playing ── */
  const handleStartPlaying = () => {
    window.speechSynthesis.cancel();
    speak("Ready? Let's go!", () => {});
    setPhase('countdown');
    setCountdown(3);
  };

  /* ── Skip to specific rule ── */
  const skipToRule = (idx) => {
    window.speechSynthesis.cancel();
    setRuleIdx(idx);
    speak(rules[idx]);
  };

  /* ── Answer a question ── */
  const handleAnswer = (qIdx, ansIdx) => {
    const newAnswers = { ...answers, [qIdx]: ansIdx };
    setAnswers(newAnswers);

    // Auto-advance after short delay
    setTimeout(() => {
      if (qIdx < questions.length - 1) {
        setCurrentQ(qIdx + 1);
      } else {
        // All questions answered — calculate results
        finishActivity(newAnswers);
      }
    }, 500);
  };

  /* ── Finish & show results ── */
  const finishActivity = useCallback((finalAnswers) => {
    clearInterval(timerRef.current);
    const totalTime = Math.floor((Date.now() - startTimeRef.current) / 1000);
    setTimer(totalTime);

    // Calculate accuracy
    let correct = 0;
    questions.forEach((q, i) => {
      if (finalAnswers[i] === q.correct) correct++;
    });
    const acc = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
    setAccuracy(acc);

    // Calculate stars (1-5 based on accuracy)
    const stars = acc >= 90 ? 5 : acc >= 75 ? 4 : acc >= 60 ? 3 : acc >= 40 ? 2 : 1;
    setStarsEarned(stars);

    // Set message
    if (acc >= 60) {
      setResultMsg(pickRandom(SUCCESS_MSGS));
      setShowConfetti(true);
      setTimeout(() => { playClapSound(); }, 300);
      setTimeout(() => { playSuccessSound(); }, 600);
      setTimeout(() => {
        speak(acc >= 80
          ? `Excellent! You scored ${acc} percent! You earned ${stars} stars! Amazing job!`
          : `Well done! You scored ${acc} percent and earned ${stars} stars! Keep it up!`);
      }, 1000);
    } else {
      setResultMsg(pickRandom(FAIL_MSGS));
      setTimeout(() => {
        speak(`You scored ${acc} percent. Don't worry! Every try makes you stronger. We believe in you!`);
      }, 600);
    }

    setPhase('results');

    // Call parent completion handler
    if (onComplete) {
      onComplete({
        accuracy: acc,
        timeTaken: totalTime,
        completionRate: (correct / questions.length) * 100,
        difficultyLevel: activity.level?.toLowerCase() === 'advanced' ? 'advanced' : activity.level?.toLowerCase() === 'intermediate' ? 'medium' : 'easy',
        cognitiveSkillPracticed: activity.skill || 'General',
        starsEarned: stars,
      });
    }
  }, [questions, activity, onComplete]);

  /* ── Format timer ── */
  const fmtTimer = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  /* ── Close handler ── */
  const handleClose = () => {
    window.speechSynthesis.cancel();
    clearInterval(timerRef.current);
    onClose?.();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: D ? '#0f0a1a' : '#f0ecff', display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
      <ConfettiCanvas active={showConfetti} />

      {/* ── Animated Background ── */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        {["⭐","🌟","✨","💫","🎮","🧩","🎨","🏆","🎯","🌈","🎪","🎶","🦋","🌸","🍀","🔮","💎","🎭"].map((e, i) => (
          <div key={i} style={{
            position: 'absolute', fontSize: 14 + (i % 4) * 8,
            left: `${(i * 5.5) % 95}%`, top: `${(i * 7.3 + 5) % 90}%`,
            opacity: 0.08, animation: `floatB ${4 + (i % 5) * 1.2}s ease-in-out ${i * 0.4}s infinite`,
          }}>{e}</div>
        ))}
      </div>

      {/* ── Top Bar ── */}
      <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', background: D ? 'rgba(0,0,0,.3)' : 'rgba(255,255,255,.7)', backdropFilter: 'blur(10px)', borderBottom: `1px solid ${D ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)'}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: 12, background: (activity.color || '#7c3aed') + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, border: `1px solid ${activity.color || '#7c3aed'}30` }}>
            {activity.icon || '🎮'}
          </div>
          <div>
            <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 15, color: D ? '#fff' : '#1e293b' }}>{activity.title}</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: D ? 'rgba(255,255,255,.5)' : '#64748b' }}>{activity.skill} · {activity.level}</div>
          </div>
        </div>

        {/* Timer (visible during gameplay) */}
        {(phase === 'playing' || phase === 'results') && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              background: phase === 'playing' ? 'linear-gradient(135deg,#ef4444,#f97316)' : (accuracy >= 60 ? 'linear-gradient(135deg,#10b981,#34d399)' : 'linear-gradient(135deg,#f59e0b,#fbbf24)'),
              borderRadius: 14, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6,
              boxShadow: '0 4px 16px rgba(0,0,0,.2)', animation: phase === 'playing' ? 'pulse 1s ease-in-out infinite' : 'none',
            }}>
              <span style={{ fontSize: 14 }}>⏱️</span>
              <span style={{ fontFamily: "'Fredoka One',cursive", fontSize: 18, color: '#fff' }}>{fmtTimer(timer)}</span>
            </div>
          </div>
        )}

        <button onClick={handleClose} style={{
          width: 36, height: 36, borderRadius: 12, border: 'none', background: D ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)',
          color: D ? '#fff' : '#64748b', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all .2s',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = '#ef444422'; e.currentTarget.style.color = '#ef4444'; }}
          onMouseLeave={e => { e.currentTarget.style.background = D ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)'; e.currentTarget.style.color = D ? '#fff' : '#64748b'; }}>
          ✕
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════════
          📖 INSTRUCTIONS PHASE
      ═══════════════════════════════════════════════════════ */}
      {phase === 'instructions' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: 520, width: '100%' }}>
            {/* Big activity icon */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{
                width: 90, height: 90, borderRadius: 28, background: `linear-gradient(135deg,${activity.color || '#7c3aed'},${activity.color || '#7c3aed'}88)`,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 44,
                boxShadow: `0 12px 40px ${activity.color || '#7c3aed'}44`, animation: 'bounce 2s ease-in-out infinite',
              }}>{activity.icon || '🎮'}</div>
              <h2 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 24, color: D ? '#fff' : '#1e293b', marginTop: 16 }}>{activity.title}</h2>
              <div style={{ fontSize: 12, fontWeight: 700, color: D ? 'rgba(255,255,255,.5)' : '#64748b', marginTop: 4 }}>📖 Activity Instructions</div>
            </div>

            {/* Rules cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
              {rules.map((rule, i) => (
                <div key={i} onClick={() => skipToRule(i)} style={{
                  padding: '16px 20px', borderRadius: 16, cursor: 'pointer', transition: 'all .3s',
                  background: i === ruleIdx ? (D ? 'rgba(124,58,237,.2)' : '#7c3aed12') : (D ? 'rgba(255,255,255,.04)' : '#fff'),
                  border: `2px solid ${i === ruleIdx ? (activity.color || '#7c3aed') + '66' : D ? 'rgba(255,255,255,.06)' : '#f1f5f9'}`,
                  transform: i === ruleIdx ? 'scale(1.02)' : 'none',
                  boxShadow: i === ruleIdx ? `0 8px 32px ${activity.color || '#7c3aed'}18` : 'none',
                  animation: i <= ruleIdx ? `cardIn .4s ease ${i * .1}s both` : 'none',
                  opacity: i <= ruleIdx ? 1 : 0.3,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: 10, flexShrink: 0,
                      background: i === ruleIdx ? (activity.color || '#7c3aed') : (D ? 'rgba(255,255,255,.1)' : '#f1f5f9'),
                      color: i === ruleIdx ? '#fff' : (D ? 'rgba(255,255,255,.4)' : '#94a3b8'),
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 900, fontSize: 13, transition: 'all .3s',
                    }}>{i + 1}</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: D ? '#fff' : '#1e293b', lineHeight: 1.4 }}>{rule}</div>
                    {i === ruleIdx && <div style={{ marginLeft: 'auto', fontSize: 18, animation: 'pulse 1.5s ease-in-out infinite' }}>🔊</div>}
                  </div>
                </div>
              ))}
            </div>

            {/* Start button */}
            <button onClick={handleStartPlaying} style={{
              width: '100%', padding: '18px', borderRadius: 18, border: 'none', fontSize: 20, fontWeight: 900,
              fontFamily: "'Fredoka One',cursive", cursor: 'pointer', color: '#fff',
              background: `linear-gradient(135deg,${activity.color || '#7c3aed'},#a855f7)`,
              boxShadow: `0 8px 32px ${activity.color || '#7c3aed'}44`,
              transition: 'all .3s', animation: 'pulse 2s ease-in-out infinite',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}>
              🚀 Let's Start!
            </button>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          ⏱️ COUNTDOWN PHASE
      ═══════════════════════════════════════════════════════ */}
      {phase === 'countdown' && (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 2 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              fontFamily: "'Fredoka One',cursive", fontSize: countdown > 0 ? 120 : 48, color: '#7c3aed',
              animation: 'dropDown .5s ease', textShadow: '0 8px 32px rgba(124,58,237,.3)',
            }}>
              {countdown > 0 ? countdown : '🚀 GO!'}
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: D ? 'rgba(255,255,255,.5)' : '#64748b', marginTop: 12 }}>
              {countdown > 0 ? 'Get ready...' : ''}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          🎮 PLAYING PHASE — Interactive Questions
      ═══════════════════════════════════════════════════════ */}
      {phase === 'playing' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '30px 20px', position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: 600, width: '100%' }}>
            {/* Progress bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: D ? 'rgba(255,255,255,.5)' : '#64748b' }}>
                Question {currentQ + 1} of {questions.length}
              </div>
              <div style={{ flex: 1, background: D ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)', borderRadius: 99, height: 8 }}>
                <div style={{
                  width: `${((currentQ + (answers[currentQ] !== undefined ? 1 : 0)) / questions.length) * 100}%`,
                  height: '100%', background: `linear-gradient(90deg,${activity.color || '#7c3aed'},#a855f7)`,
                  borderRadius: 99, transition: 'width .5s ease', boxShadow: `0 0 12px ${activity.color || '#7c3aed'}44`,
                }} />
              </div>
              <div style={{ fontSize: 14, fontWeight: 900, color: activity.color || '#7c3aed' }}>
                {Math.round(((currentQ + (answers[currentQ] !== undefined ? 1 : 0)) / questions.length) * 100)}%
              </div>
            </div>

            {/* Question card */}
            {questions[currentQ] && (
              <div key={currentQ} style={{
                background: D ? 'rgba(255,255,255,.06)' : '#fff', borderRadius: 24, padding: '32px',
                border: `2px solid ${D ? 'rgba(255,255,255,.08)' : '#f1f5f9'}`, animation: 'cardIn .4s ease',
                boxShadow: '0 8px 32px rgba(0,0,0,.08)',
              }}>
                {/* Question emoji/icon */}
                <div style={{ textAlign: 'center', marginBottom: 16 }}>
                  <span style={{ fontSize: 42 }}>{questions[currentQ].emoji}</span>
                </div>

                {/* Question text */}
                <h3 style={{
                  fontFamily: "'Fredoka One',cursive", fontSize: 20, color: D ? '#fff' : '#1e293b',
                  textAlign: 'center', marginBottom: 24, lineHeight: 1.4,
                }}>{questions[currentQ].question}</h3>

                {/* Answer options */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {questions[currentQ].options.map((opt, oi) => {
                    const isSelected = answers[currentQ] === oi;
                    const isCorrect = oi === questions[currentQ].correct;
                    const showResult = answers[currentQ] !== undefined;
                    let bg, bd, tc2;
                    if (showResult && isSelected && isCorrect) { bg = '#10b98120'; bd = '#10b981'; tc2 = '#10b981'; }
                    else if (showResult && isSelected && !isCorrect) { bg = '#ef444420'; bd = '#ef4444'; tc2 = '#ef4444'; }
                    else if (showResult && isCorrect) { bg = '#10b98110'; bd = '#10b98155'; tc2 = '#10b981'; }
                    else { bg = D ? 'rgba(255,255,255,.05)' : '#f8fafc'; bd = D ? 'rgba(255,255,255,.1)' : '#e2e8f0'; tc2 = D ? '#fff' : '#1e293b'; }

                    return (
                      <button key={oi} onClick={() => answers[currentQ] === undefined && handleAnswer(currentQ, oi)}
                        disabled={answers[currentQ] !== undefined}
                        style={{
                          padding: '16px', borderRadius: 16, border: `2px solid ${bd}`, background: bg,
                          cursor: answers[currentQ] !== undefined ? 'default' : 'pointer',
                          fontSize: 15, fontWeight: 800, color: tc2, fontFamily: "'Nunito',sans-serif",
                          transition: 'all .2s', display: 'flex', alignItems: 'center', gap: 10,
                          animation: `cardIn .3s ease ${oi * .08}s both`,
                        }}
                        onMouseEnter={e => { if (answers[currentQ] === undefined) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,.1)'; }}}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                        <div style={{
                          width: 30, height: 30, borderRadius: 10, flexShrink: 0,
                          background: showResult ? (isSelected && isCorrect ? '#10b981' : isSelected ? '#ef4444' : isCorrect ? '#10b981' : 'transparent') : (activity.color || '#7c3aed') + '18',
                          color: showResult ? '#fff' : (activity.color || '#7c3aed'),
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 13,
                        }}>
                          {showResult ? (isCorrect ? '✓' : isSelected ? '✗' : String.fromCharCode(65 + oi)) : String.fromCharCode(65 + oi)}
                        </div>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          🏆 RESULTS PHASE
      ═══════════════════════════════════════════════════════ */}
      {phase === 'results' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: 480, width: '100%', textAlign: 'center' }}>
            {/* Big result icon */}
            <div style={{
              fontSize: 72, marginBottom: 16,
              animation: accuracy >= 60 ? 'bounce 1s ease-in-out infinite' : 'pulse 2s ease-in-out infinite',
            }}>
              {accuracy >= 80 ? '🏆' : accuracy >= 60 ? '🎉' : accuracy >= 40 ? '💪' : '🌟'}
            </div>

            {/* Result message */}
            <h2 style={{
              fontFamily: "'Fredoka One',cursive", fontSize: 26,
              color: accuracy >= 60 ? '#10b981' : '#f59e0b', marginBottom: 8, animation: 'cardIn .5s ease',
            }}>{resultMsg}</h2>

            {/* Stars animation */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 20 }}>
              {[1, 2, 3, 4, 5].map(s => (
                <span key={s} style={{
                  fontSize: 36, filter: s <= starsEarned ? 'none' : 'grayscale(1) opacity(.2)',
                  animation: s <= starsEarned ? `dropDown .4s ease ${s * .15}s both` : 'none',
                  transition: 'all .3s',
                }}>⭐</span>
              ))}
            </div>

            {/* Stats cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 24 }}>
              {[
                ['🎯', `${accuracy}%`, 'Accuracy', accuracy >= 80 ? '#10b981' : accuracy >= 50 ? '#f59e0b' : '#ef4444'],
                ['⏱️', fmtTimer(timer), 'Time', '#3b82f6'],
                ['⭐', starsEarned, 'Stars', '#f59e0b'],
              ].map(([ico, val, lbl, col], i) => (
                <div key={i} style={{
                  background: D ? 'rgba(255,255,255,.06)' : '#fff', borderRadius: 18, padding: '18px',
                  border: `2px solid ${col}30`, animation: `cardIn .4s ease ${(i + 1) * .1}s both`,
                }}>
                  <div style={{ fontSize: 26 }}>{ico}</div>
                  <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 28, color: col, margin: '4px 0' }}>{val}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: D ? 'rgba(255,255,255,.5)' : '#64748b' }}>{lbl}</div>
                </div>
              ))}
            </div>

            {/* Question summary */}
            <div style={{
              background: D ? 'rgba(255,255,255,.04)' : '#f8fafc', borderRadius: 16, padding: '16px',
              marginBottom: 24, textAlign: 'left', border: `1px solid ${D ? 'rgba(255,255,255,.06)' : '#e2e8f0'}`,
            }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: D ? '#fff' : '#1e293b', marginBottom: 10, fontFamily: "'Fredoka One',cursive" }}>📋 Your Answers</div>
              {questions.map((q, i) => {
                const userAns = answers[i];
                const isCorrect = userAns === q.correct;
                return (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 10,
                    marginBottom: 4, background: isCorrect ? '#10b98108' : '#ef444408',
                    border: `1px solid ${isCorrect ? '#10b98120' : '#ef444420'}`,
                  }}>
                    <span style={{ fontSize: 16 }}>{isCorrect ? '✅' : '❌'}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: D ? '#fff' : '#1e293b', flex: 1 }}>{q.question}</span>
                    {!isCorrect && <span style={{ fontSize: 10, color: '#10b981', fontWeight: 700 }}>→ {q.options[q.correct]}</span>}
                  </div>
                );
              })}
            </div>

            {/* Close button */}
            <button onClick={handleClose} style={{
              width: '100%', padding: '16px', borderRadius: 16, border: 'none', fontSize: 18,
              fontFamily: "'Fredoka One',cursive", cursor: 'pointer', color: '#fff',
              background: accuracy >= 60 ? 'linear-gradient(135deg,#10b981,#34d399)' : 'linear-gradient(135deg,#f59e0b,#fbbf24)',
              boxShadow: accuracy >= 60 ? '0 8px 32px rgba(16,185,129,.4)' : '0 8px 32px rgba(245,158,11,.4)',
              transition: 'all .3s',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}>
              {accuracy >= 60 ? '🎉 Awesome! Continue' : '💪 Keep Trying! Back to Activities'}
            </button>
          </div>
        </div>
      )}

      {/* ── Keyframe animations ── */}
      <style>{`
        @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.03); } }
        @keyframes bounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        @keyframes floatB { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-20px) rotate(10deg); } }
        @keyframes cardIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes dropDown { from { opacity: 0; transform: translateY(-30px) scale(.5); } to { opacity: 1; transform: translateY(0) scale(1); } }
      `}</style>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   🧩 QUESTION GENERATOR — Creates quiz questions per activity type
════════════════════════════════════════════════════════════════ */
function generateQuestions(activity) {
  const type = (activity.type || '').toLowerCase();
  const skill = (activity.skill || '').toLowerCase();

  // Memory / Cognitive questions
  const memoryQs = [
    { emoji: '🃏', question: 'What comes next in the pattern: 🔴🔵🔴🔵?', options: ['🔴', '🟢', '🔵', '🟡'], correct: 0 },
    { emoji: '🧠', question: 'Which shape has 4 equal sides?', options: ['Triangle', 'Rectangle', 'Square', 'Circle'], correct: 2 },
    { emoji: '🔢', question: 'What is 7 + 5?', options: ['10', '11', '12', '13'], correct: 2 },
    { emoji: '🎨', question: 'Which colour do you get mixing Red and Blue?', options: ['Green', 'Purple', 'Orange', 'Pink'], correct: 1 },
    { emoji: '🌟', question: 'How many days are in a week?', options: ['5', '6', '7', '8'], correct: 2 },
  ];

  const thinkingQs = [
    { emoji: '🔍', question: 'Find the odd one out: 🐶 🐱 🐟 🐰', options: ['🐶 Dog', '🐱 Cat', '🐟 Fish', '🐰 Rabbit'], correct: 2 },
    { emoji: '🧩', question: 'If today is Monday, what day is tomorrow?', options: ['Sunday', 'Tuesday', 'Wednesday', 'Saturday'], correct: 1 },
    { emoji: '📖', question: 'Which one can fly?', options: ['🐟 Fish', '🐶 Dog', '🦅 Eagle', '🐢 Turtle'], correct: 2 },
    { emoji: '🔤', question: 'Which word rhymes with "cat"?', options: ['Dog', 'Bat', 'Cup', 'Fish'], correct: 1 },
    { emoji: '🎯', question: 'What season comes after Winter?', options: ['Summer', 'Autumn', 'Spring', 'Monsoon'], correct: 2 },
  ];

  const colouringQs = [
    { emoji: '🎨', question: 'What colour is the sky on a clear day?', options: ['Red', 'Green', 'Blue', 'Yellow'], correct: 2 },
    { emoji: '🌈', question: 'How many colours are in a rainbow?', options: ['5', '6', '7', '8'], correct: 2 },
    { emoji: '🖍️', question: 'What colour are most leaves?', options: ['Red', 'Blue', 'Green', 'Purple'], correct: 2 },
    { emoji: '🎨', question: 'Which colour comes from mixing Yellow and Blue?', options: ['Red', 'Orange', 'Purple', 'Green'], correct: 3 },
    { emoji: '🌸', question: 'What colour is a ripe banana?', options: ['Green', 'Yellow', 'Red', 'Blue'], correct: 1 },
  ];

  const spatialQs = [
    { emoji: '🔷', question: 'Which shape has 3 sides?', options: ['Square', 'Triangle', 'Circle', 'Rectangle'], correct: 1 },
    { emoji: '🧭', question: 'Which direction does the sun rise in?', options: ['West', 'North', 'South', 'East'], correct: 3 },
    { emoji: '📐', question: 'A circle has how many corners?', options: ['0', '1', '2', '4'], correct: 0 },
    { emoji: '🗺️', question: 'Which is bigger?', options: ['🐜 Ant', '🐘 Elephant', '🐱 Cat', '🐶 Dog'], correct: 1 },
    { emoji: '📦', question: 'What shape is a box?', options: ['Circle', 'Triangle', 'Rectangle', 'Oval'], correct: 2 },
  ];

  const worksheetQs = [
    { emoji: '✏️', question: 'How many vowels are in the English alphabet?', options: ['3', '4', '5', '6'], correct: 2 },
    { emoji: '📝', question: 'What is 15 - 8?', options: ['5', '6', '7', '8'], correct: 2 },
    { emoji: '📖', question: 'Which animal says "Moo"?', options: ['🐶 Dog', '🐱 Cat', '🐄 Cow', '🐑 Sheep'], correct: 2 },
    { emoji: '🔢', question: 'What number comes after 19?', options: ['18', '20', '21', '29'], correct: 1 },
    { emoji: '📚', question: 'How many months are in a year?', options: ['10', '11', '12', '13'], correct: 2 },
  ];

  let pool;
  if (type === 'colouring') pool = colouringQs;
  else if (type === 'cognitive') pool = skill.includes('spatial') ? spatialQs : memoryQs;
  else if (type === 'worksheet') pool = worksheetQs;
  else pool = thinkingQs;

  // Shuffle and pick 5
  return [...pool].sort(() => Math.random() - .5).slice(0, 5);
}
