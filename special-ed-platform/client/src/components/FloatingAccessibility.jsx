import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ════════════════════════════════════════════════════════════════
   ♿ FLOATING ACCESSIBILITY TOOLBAR
   Context-aware TTS with female voice · Goes on every dashboard page
════════════════════════════════════════════════════════════════ */

/* ── Page context descriptions (dynamic data-aware) ── */
function getPageIntro(activePage, data = {}) {
  const { activitiesCount = 0, worksheetsCount = 0, stars = 0, streak = 0, badges = 0, feedbackCount = 0, userName = 'Student' } = data;

  switch (activePage) {
    case 'home':
      return `Hi ${userName}! Welcome to your Home page. This is your personal dashboard where you can see all your progress at a glance. ` +
        `Today you have ${activitiesCount} activities assigned by your teacher. ` +
        `You've earned ${stars} stars so far and you're on a ${streak} day streak! ` +
        `Scroll down to check your tasks, teacher's notes, and upcoming worksheets. Let's have a great learning day!`;
    case 'activities':
      return `This is your Activities page, ${userName}! Here you can see all the fun activities your teacher has assigned for you. ` +
        `Today you have ${activitiesCount} activities waiting. Each activity has stars you can earn. ` +
        `Click on any activity to start playing and learning! When you finish, you'll get stars and badges. Let's go!`;
    case 'worksheets':
      return `Welcome to your Worksheets page, ${userName}! This is where all your worksheets live. ` +
        `You currently have ${worksheetsCount} worksheets available. ` +
        `You can browse by category, search for specific topics, and practice at your own pace. ` +
        `Each worksheet helps you practice important skills. Take your time and do your best!`;
    case 'progress':
      return `Here's your Progress page, ${userName}! This shows how amazing you've been doing. ` +
        `You've earned ${stars} stars total and collected ${badges} badges. ` +
        `Your current streak is ${streak} days — keep it going! ` +
        `You can see your cognitive skills breakdown, recent sessions, and weekly activity chart here.`;
    case 'rewards':
      return `Welcome to your Rewards page, ${userName}! Look at all the cool things you've earned! ` +
        `You have ${stars} stars, ${badges} badges, and a ${streak} day streak. ` +
        `Keep completing activities and worksheets to unlock more rewards and level up!`;
    case 'feedback':
      return `This is your Feedback page, ${userName}! Here you can see messages and feedback from your teacher. ` +
        `You have ${feedbackCount} feedback messages. Your teacher shares thoughts on your work here. ` +
        `Check back regularly to see what your teacher has to say about your progress!`;
    default:
      return `Welcome to your dashboard, ${userName}! Use the navigation on the left to explore different sections.`;
  }
}

/* ── Get a female voice from available voices ── */
function getFemaleVoice() {
  const voices = window.speechSynthesis?.getVoices() || [];
  // Prioritize: Google UK Female → Microsoft Zira → any female → first available
  const preferred = [
    v => /Google UK English Female/i.test(v.name),
    v => /Google US English/i.test(v.name) && /Female/i.test(v.name),
    v => /Zira/i.test(v.name),
    v => /Samantha/i.test(v.name),
    v => /female/i.test(v.name),
    v => /woman/i.test(v.name),
    v => /girl/i.test(v.name),
    v => /Microsoft.*Online/i.test(v.name) && v.lang?.startsWith('en'),
    v => v.lang?.startsWith('en') && /[Ff]emale|[Ww]oman|Zira|Samantha|Victoria|Karen|Moira|Tessa/i.test(v.name),
    v => v.lang?.startsWith('en'),
  ];
  for (const test of preferred) {
    const found = voices.find(test);
    if (found) return found;
  }
  return voices[0] || null;
}

/* ── Speak with female voice ── */
function speakFemale(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.9;
  u.pitch = 1.15;
  const voice = getFemaleVoice();
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}

export default function FloatingAccessibility({ darkMode, onToggleDark, activePage, pageData = {} }) {
  const D = darkMode;
  const C = '#a855f7';
  const tc = D ? '#fff' : '#1e293b';
  const brd = D ? 'rgba(255,255,255,.08)' : '#e2e8f0';

  const [open, setOpen] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [soundEnabled, setSoundEnabled] = useState(true);

  /* ── Read Page — dynamic page description ── */
  const handleReadPage = useCallback(() => {
    const text = getPageIntro(activePage, pageData);
    speakFemale(text);
  }, [activePage, pageData]);

  const buttons = [
    {
      icon: '🔊', label: 'Read Page',
      desc: 'Hear about this page',
      active: false,
      action: handleReadPage
    },
    {
      icon: D ? '☀️' : '🌙', label: D ? 'Light Mode' : 'Dark Mode',
      desc: 'Toggle theme',
      active: false,
      action: () => { if (onToggleDark) onToggleDark(); }
    },
    {
      icon: '🔤', label: `Font A+ (${fontSize}px)`,
      desc: 'Increase font size',
      active: false,
      action: () => {
        setFontSize(s => {
          const newSize = Math.min(24, s + 2);
          document.documentElement.style.fontSize = newSize + 'px';
          return newSize;
        });
      }
    },
    {
      icon: '🔡', label: `Font A- (${fontSize}px)`,
      desc: 'Decrease font size',
      active: false,
      action: () => {
        setFontSize(s => {
          const newSize = Math.max(10, s - 2);
          document.documentElement.style.fontSize = newSize + 'px';
          return newSize;
        });
      }
    },
    {
      icon: soundEnabled ? '🔇' : '🔊', label: soundEnabled ? 'Sound Off' : 'Sound On',
      desc: 'Toggle text-to-speech',
      active: !soundEnabled,
      action: () => {
        if (soundEnabled) window.speechSynthesis?.cancel();
        setSoundEnabled(p => !p);
      }
    },
    {
      icon: '🔄', label: 'Reset Font',
      desc: 'Reset to default size',
      active: false,
      action: () => {
        setFontSize(16);
        document.documentElement.style.fontSize = '16px';
      }
    }
  ];

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: .8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: .8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            style={{
              background: D ? '#1e1b2e' : '#fff', borderRadius: 20, padding: '14px',
              boxShadow: '0 16px 48px rgba(0,0,0,.25)', border: `1.5px solid ${brd}`,
              display: 'flex', flexDirection: 'column', gap: 6
            }}
          >
            {/* Header */}
            <div style={{ padding: '4px 8px 10px', borderBottom: `1px solid ${brd}`, marginBottom: 4 }}>
              <div style={{ fontWeight: 900, fontSize: 14, color: tc, fontFamily: "'Fredoka One', cursive" }}>♿ Accessibility</div>
              <div style={{ fontSize: 11, color: D ? 'rgba(255,255,255,.45)' : '#94a3b8', fontWeight: 700, marginTop: 2 }}>
                Tools to help you learn better
              </div>
            </div>

            {buttons.map((btn, i) => (
              <motion.button key={i} onClick={btn.action}
                whileHover={{ scale: 1.03, x: 3 }} whileTap={{ scale: 0.97 }}
                style={{
                  background: btn.active ? (C + '18') : (D ? 'rgba(255,255,255,.06)' : '#f8fafc'),
                  border: `1px solid ${btn.active ? C + '44' : brd}`,
                  borderRadius: 14, padding: '10px 16px', cursor: 'pointer', display: 'flex',
                  alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 13, color: tc,
                  transition: 'all .2s', minWidth: 180, width: '100%',
                  fontFamily: "'Nunito', sans-serif"
                }}
              >
                <span style={{ fontSize: 18, flexShrink: 0 }}>{btn.icon}</span>
                <div style={{ textAlign: 'left' }}>
                  <div>{btn.label}</div>
                  <div style={{ fontSize: 10, color: D ? 'rgba(255,255,255,.4)' : '#94a3b8', fontWeight: 600 }}>{btn.desc}</div>
                </div>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB Button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.12 }}
        onClick={() => setOpen(p => !p)}
        style={{
          width: 56, height: 56, borderRadius: '50%',
          background: `linear-gradient(135deg, ${C}, #ec4899)`,
          border: 'none', color: '#fff', fontSize: 24, cursor: 'pointer',
          boxShadow: `0 8px 32px ${C}55`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'transform .2s', fontFamily: "'Nunito', sans-serif"
        }}
      >
        {open ? '✕' : '♿'}
      </motion.button>
    </div>
  );
}
