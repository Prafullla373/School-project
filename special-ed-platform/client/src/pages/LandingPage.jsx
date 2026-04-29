/* ══════════════════════════════════════════════════════════════════
   CITY PRIDE SCHOOL — SPECIAL EDUCATION LEARNING PLATFORM
   Landing page with Login/Register in navbar (top left)
   School logo + City Pride name (top right)
   Hero + sections: interactive, animated, API-driven
══════════════════════════════════════════════════════════════════ */

import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { api } from '../services/apiClient';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

const API = {
  async fetchPlatformStats() {
    try {
      const res = await api.get('/public/platform-stats');
      if (res.data?.success) {
        return res.data.data;
      }
    } catch (e) {
      console.warn('Failed to fetch platform stats:', e);
    }
    return {
      totalStudents: 0,
      totalTeachers: 0,
      totalParents: 0,
      totalActivities: 0,
      supportedDiagnoses: 0,
      weeklyActiveUsers: 0,
    };
  },
  async fetchCognitiveSkills() {
    await delay(300);
    return [
      { id: 1, icon: '🧠', title: 'Cognitive Development', desc: 'Build memory, reasoning, and problem-solving skills through structured, level-adaptive activities.', color: '#7C3AED' },
      { id: 2, icon: '🎨', title: 'Color Recognition', desc: 'Visual perception exercises that help children identify, match, and sort colors with confidence.', color: '#EC4899' },
      { id: 3, icon: '🧩', title: 'Problem Solving', desc: 'Puzzle-based games that reward logical thinking and build real-world reasoning ability.', color: '#059669' },
      { id: 4, icon: '💾', title: 'Memory Training', desc: 'Scientifically designed card and sequence games that measurably strengthen short-term recall.', color: '#D97706' },
      { id: 5, icon: '🔤', title: 'Language Skills', desc: 'Word puzzles and picture-matching activities that grow vocabulary in an enjoyable way.', color: '#3B82F6' },
      { id: 6, icon: '✋', title: 'Fine Motor Skills', desc: 'Tracing and maze exercises designed by therapists to improve hand-eye coordination.', color: '#8B5CF6' },
    ];
  },
  async fetchDiagnoses() {
    await delay(350);
    return [
      { id: 1, icon: '⚡', label: 'ADHD', color: '#F59E0B', studentCount: 142, desc: 'Children with attention difficulties benefit from short, gamified tasks that reward focus and completion.' },
      { id: 2, icon: '🌈', label: 'Autism Spectrum Disorder', color: '#7C3AED', studentCount: 128, desc: 'Structured, predictable activities with visual cues, gentle audio support, and clear step-by-step instructions.' },
      { id: 3, icon: '📖', label: 'Learning Disabilities', color: '#3B82F6', studentCount: 156, desc: 'Step-by-step activities that adapt to each child\'s pace, making learning approachable and rewarding.' },
      { id: 4, icon: '🐢', label: 'Slow Learners', color: '#059669', studentCount: 86, desc: 'Repeatable exercises with generous encouragement and no time pressure help children progress steadily.' },
    ];
  },
  async fetchHowItWorksSteps() {
    await delay(200);
    return [
      { n: '01', icon: '🎮', title: 'Interactive Activities', color: '#7C3AED', desc: 'Students engage with age-appropriate, touch-friendly activities designed for their cognitive level.' },
      { n: '02', icon: '🧠', title: 'Cognitive Games', color: '#EC4899', desc: 'Memory cards, pattern puzzles, sorting games — designed by special education experts.' },
      { n: '03', icon: '🤖', title: 'AI Recommended Exercises', color: '#F59E0B', desc: 'The system analyses each student\'s performance and suggests the next best activity.' },
      { n: '04', icon: '📊', title: 'Progress Tracking', color: '#10B981', desc: 'Every session is recorded. Teachers and parents see accuracy rates and improvement charts.' },
    ];
  },
  async fetchFeatures() {
    await delay(300);
    return [
      { id: 1, icon: '🤖', title: 'AI Activity Recommendation', desc: 'Analyses accuracy, time taken, and cognitive level to suggest the next best activity.', color: '#7C3AED' },
      { id: 2, icon: '🎮', title: 'Gamified Learning', desc: 'Students earn stars ⭐, unlock badges 🏅, level up, and maintain daily streaks.', color: '#EC4899' },
      { id: 3, icon: '📊', title: 'Real-time Progress Tracking', desc: 'Radar charts, accuracy graphs, and weekly summaries give teachers and parents deep insight.', color: '#059669' },
      { id: 4, icon: '📄', title: 'Digital Worksheets', desc: 'Teachers upload PDFs and images; students complete them digitally on any device.', color: '#D97706' },
      { id: 5, icon: '🔊', title: 'Speech Instructions', desc: 'Every activity reads instructions aloud in a warm, friendly voice for accessibility.', color: '#3B82F6' },
      { id: 6, icon: '🌙', title: 'Day & Night Mode', desc: 'Switch between bright Day Mode ☀️ and calm Night Mode 🌙 for comfortable viewing.', color: '#8B5CF6' },
    ];
  },
  async fetchActivities() {
    try {
      const res = await api.get('/public/featured-activities');
      if (res.data?.success) {
        return res.data.data;
      }
    } catch (e) {
      console.warn('Failed to fetch featured activities:', e);
    }
    return [];
  },
  async fetchProgressData() {
    await delay(400);
    return {
      skills: [
        { label: 'Memory', pct: 78, color: '#7C3AED' },
        { label: 'Language', pct: 65, color: '#EC4899' },
        { label: 'Pattern', pct: 82, color: '#059669' },
        { label: 'Spatial', pct: 54, color: '#D97706' },
        { label: 'Motor', pct: 71, color: '#3B82F6' },
        { label: 'Reasoning', pct: 88, color: '#8B5CF6' },
      ],
      weeklyTrend: [
        { week: 'Wk 1', acc: 45 }, { week: 'Wk 2', acc: 52 },
        { week: 'Wk 3', acc: 61 }, { week: 'Wk 4', acc: 58 },
        { week: 'Wk 5', acc: 70 }, { week: 'Wk 6', acc: 78 },
        { week: 'Wk 7', acc: 82 }, { week: 'Wk 8', acc: 87 },
      ],
      improvementPct: 42,
      topSkill: 'Reasoning',
      totalSessions: 2840,
    };
  },
  async fetchParentBenefits() {
    await delay(200);
    return [
      { icon: '📊', text: "Track your child's progress in real-time from any device" },
      { icon: '⭐', text: "See every star and badge your child earns each session" },
      { icon: '💬', text: 'Read structured teacher feedback on every learning session' },
      { icon: '📋', text: 'Download beautiful monthly progress reports as PDF' },
      { icon: '🔔', text: 'Get instant notifications for new achievements and milestones' },
    ];
  },
  async fetchTeacherBenefits() {
    await delay(200);
    return [
      { icon: '👩‍🏫', text: 'Manage your entire classroom from one intuitive dashboard' },
      { icon: '📌', text: 'Assign targeted activities to individual students or groups' },
      { icon: '📄', text: 'Upload custom worksheets in PDF or image format instantly' },
      { icon: '📊', text: 'View detailed per-student cognitive analytics and improvement charts' },
      { icon: '💬', text: 'Write structured feedback that parents receive in real-time' },
      { icon: '🤖', text: 'AI recommends the best next activities based on performance data' },
    ];
  },
  async fetchTestimonials() {
    try {
      const res = await api.get('/testimonials/public');
      if (res.data?.success) {
        return res.data.data;
      }
    } catch (e) {
      console.warn('Failed to fetch testimonials:', e);
    }
    return [];
  },
  async fetchResearchPillars() {
    await delay(250);
    return [
      { icon: '🔬', title: 'Evidence-Based Design', color: '#A78BFA', desc: 'Activities grounded in cognitive learning research and validated special education methodologies.' },
      { icon: '🧬', title: 'Neuroplasticity Principles', color: '#67E8F9', desc: 'Repeated, rewarded practice strengthens neural pathways — measurably improving skill retention.' },
      { icon: '🎯', title: 'Zone of Proximal Development', color: '#FCA5A5', desc: 'AI keeps each activity at exactly the right difficulty — challenging enough to grow, easy enough to succeed.' },
      { icon: '📚', title: 'Multi-Sensory Learning', color: '#86EFAC', desc: 'Visual, auditory, and kinesthetic elements engage all learning styles in every activity.' },
    ];
  },
};

/* ─── HOOKS ─────────────────────────────────────────────────────── */
function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, vis];
}

function useFetch(fetcher) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetcher().then((d) => { setData(d); setLoading(false); });
  }, []);
  return { data, loading };
}

/* ─── PARTICLES CANVAS ──────────────────────────────────────────── */
function Particles({ count = 28, colors = ['#7C3AED', '#EC4899', '#F59E0B', '#10B981', '#3B82F6'] }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    let id;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize();
    window.addEventListener('resize', resize);
    const pts = Array.from({ length: count }, () => ({
      x: Math.random() * (c.width || 800),
      y: Math.random() * (c.height || 600),
      r: 3 + Math.random() * 9,
      dx: (Math.random() - 0.5) * 0.5,
      dy: -0.2 - Math.random() * 0.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.25 + Math.random() * 0.4,
      shape: Math.random() > 0.5 ? 'circle' : 'star',
      spin: 0,
      ss: (0.01 + Math.random() * 0.03) * (Math.random() > 0.5 ? 1 : -1),
    }));
    const star = (ctx, x, y, r, a) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        ctx.lineTo(Math.cos((18 + i * 72) * Math.PI / 180) * r, -Math.sin((18 + i * 72) * Math.PI / 180) * r);
        ctx.lineTo(Math.cos((54 + i * 72) * Math.PI / 180) * r * 0.4, -Math.sin((54 + i * 72) * Math.PI / 180) * r * 0.4);
      }
      ctx.closePath();
      ctx.restore();
    };
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      pts.forEach((p) => {
        p.x += p.dx;
        p.y += p.dy;
        p.spin += p.ss;
        if (p.y < -20) { p.y = c.height + 10; p.x = Math.random() * c.width; }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.save();
          star(ctx, p.x, p.y, p.r, p.spin);
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.restore();
        }
      });
      ctx.globalAlpha = 1;
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="landing-particles" aria-hidden="true" />;
}

/* ─── SKELETON ──────────────────────────────────────────────────── */
function Skel({ w = '100%', h = 20, r = 8, mb = 0, theme = 'light' }) {
  const bg = theme === 'dark' 
    ? 'linear-gradient(90deg, rgba(255,255,255,0.05) 25%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.05) 75%)'
    : 'linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%)';
  return <div style={{ width: w, height: h, borderRadius: r, background: bg, backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite', marginBottom: mb }} />;
}

/* ─── SECTION WRAPPER ───────────────────────────────────────────── */
function Sec({ id, children, bg = '#fff', pad = '96px 24px' }) {
  const [ref, vis] = useInView();
  return (
    <section
      id={id}
      ref={ref}
      style={{
        background: bg,
        padding: pad,
        scrollMarginTop: 72,
        opacity: vis ? 1 : 0,
        transform: vis ? 'translateY(0)' : 'translateY(36px)',
        transition: 'opacity .65s ease, transform .65s ease',
      }}
    >
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>{children}</div>
    </section>
  );
}

function SecTitle({ eyebrow, title, sub, theme = 'light' }) {
  const isDark = theme === 'dark';
  return (
    <div style={{ textAlign: 'center', marginBottom: 56, fontFamily: "'Nunito',sans-serif" }}>
      {eyebrow && <div style={{ display: 'inline-block', background: isDark ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg,#EDE9FE,#FCE7F3)', color: isDark ? '#E9D5FF' : '#7C3AED', borderRadius: 50, padding: '6px 20px', fontSize: 12, fontWeight: 800, letterSpacing: 2, marginBottom: 14 }}>{eyebrow}</div>}
      <h2 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 'clamp(28px,4vw,44px)', color: isDark ? '#fff' : '#1E293B', margin: '0 0 14px', lineHeight: 1.2 }}>{title}</h2>
      {sub && <p style={{ fontSize: 17, color: isDark ? 'rgba(255,255,255,0.7)' : '#64748B', maxWidth: 600, margin: '0 auto', lineHeight: 1.7 }}>{sub}</p>}
    </div>
  );
}

/* ─── NAVBAR ──────────────────────────────────────────────────────
    LEFT: School logo + City Pride name
    CENTER: Smooth-scroll nav links
    RIGHT: Login + Register buttons
*/
const NAV_SECTIONS = [
  { label: 'About', href: '#about' },
  { label: 'Features', href: '#features' },
  { label: 'Activities', href: '#activities' },
  { label: 'For Parents', href: '#for-parents' },
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50);
      const sectionIds = NAV_SECTIONS.map((n) => n.href.replace('#', ''));
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && window.scrollY >= el.offsetTop - 100) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (e, href) => {
    e.preventDefault();
    const id = href.replace('#', '');
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: scrolled ? 'rgba(255,255,255,.97)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        boxShadow: scrolled ? '0 4px 24px rgba(0,0,0,.08)' : 'none',
        transition: 'all .35s ease',
        fontFamily: "'Nunito',sans-serif",
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        {/* LEFT — School logo + City Pride */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, flexShrink: 0 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'linear-gradient(135deg,#1E3A8A,#3B82F6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
              boxShadow: '0 4px 14px rgba(30,58,138,.3)',
              border: '2px solid rgba(255,255,255,.5)',
              flexShrink: 0,
            }}
          >
            🏫
          </div>
          <div>
            <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 15, lineHeight: 1, color: scrolled ? '#1E3A8A' : '#fff', textShadow: scrolled ? 'none' : '0 2px 8px rgba(0,0,0,.2)' }}>City Pride School</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: scrolled ? '#64748B' : 'rgba(255,255,255,.7)', letterSpacing: 0.5 }}>Special Education Platform</div>
          </div>
        </div>

        {/* CENTER — Nav links */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {NAV_SECTIONS.map((n) => {
            const id = n.href.replace('#', '');
            const isActive = activeSection === id;
            return (
              <a
                key={n.label}
                href={n.href}
                onClick={(e) => scrollTo(e, n.href)}
                style={{
                  padding: '7px 14px',
                  borderRadius: 50,
                  fontSize: 13,
                  fontWeight: isActive ? 800 : 700,
                  color: isActive ? '#7C3AED' : scrolled ? '#334155' : '#fff',
                  textDecoration: 'none',
                  background: isActive ? 'rgba(124,58,237,.1)' : 'transparent',
                  border: isActive ? '1px solid rgba(124,58,237,.25)' : '1px solid transparent',
                  transition: 'all .2s ease',
                  textShadow: !scrolled && !isActive ? '0 2px 8px rgba(0,0,0,.25)' : 'none',
                }}
              >
                {n.label}
              </a>
            );
          })}
        </div>

        {/* RIGHT — Login & Register */}
        <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
          <Link
            to="/login"
            style={{
              padding: '9px 22px',
              borderRadius: 50,
              background: 'linear-gradient(135deg,#7C3AED,#A855F7)',
              color: '#fff',
              border: 'none',
              fontSize: 13,
              fontWeight: 800,
              fontFamily: "'Nunito',sans-serif",
              boxShadow: '0 4px 14px rgba(124,58,237,.3)',
              transition: 'all .2s ease',
              textDecoration: 'none',
              display: 'inline-block',
            }}
            className="landing-nav-btn"
          >
            🔐 Login
          </Link>
          <Link
            to="/register"
            style={{
              padding: '9px 22px',
              borderRadius: 50,
              background: 'linear-gradient(135deg,#EC4899,#F43F5E)',
              color: '#fff',
              border: 'none',
              fontSize: 13,
              fontWeight: 800,
              fontFamily: "'Nunito',sans-serif",
              boxShadow: '0 4px 14px rgba(236,72,153,.3)',
              transition: 'all .2s ease',
              textDecoration: 'none',
              display: 'inline-block',
            }}
            className="landing-nav-btn"
          >
            ✨ Register
          </Link>
        </div>
      </div>
    </nav>
  );
}

/* ─── HERO ─────────────────────────────────────────────────────── */
function Hero({ stats, onGetStarted }) {
  const [tick, setTick] = useState(0);
  const floaters = ['🌟', '🎨', '🧩', '🎮', '🏆', '⭐', '🌈', '🎯', '🦄', '🔮', '💫', '🎪'];
  useEffect(() => { const t = setInterval(() => setTick((p) => p + 1), 80); return () => clearInterval(t); }, []);

  const words = ['ADHD', 'Autism', 'Learning Disabilities', 'Slow Learners'];
  const [wIdx, setWIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [del, setDel] = useState(false);
  useEffect(() => {
    const target = words[wIdx];
    const ms = del ? 55 : typed.length === target.length ? 1800 : 85;
    const t = setTimeout(() => {
      if (!del && typed.length < target.length) setTyped(target.slice(0, typed.length + 1));
      else if (!del && typed.length === target.length) setDel(true);
      else if (del && typed.length > 0) setTyped(typed.slice(0, -1));
      else { setDel(false); setWIdx((wIdx + 1) % words.length); }
    }, ms);
    return () => clearTimeout(t);
  }, [typed, del, wIdx]);

  const displayStats = stats
    ? [
        { val: `${stats.totalStudents}+`, lbl: 'Students' },
        { val: `${stats.totalActivities}+`, lbl: 'Activities' },
        { val: `${stats.supportedDiagnoses}`, lbl: 'Diagnoses Supported' },
      ]
    : [
        { val: '...', lbl: 'Students' },
        { val: '...', lbl: 'Activities' },
        { val: '...', lbl: 'Diagnoses' },
      ];

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section
      style={{
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg,#0F0C29 0%,#302B63 40%,#24243E 70%,#1a1a2e 100%)',
      }}
    >
      <Particles count={32} />
      {[
        { top: '8%', left: '3%', s: 340, c: '#7C3AED', d: 0 },
        { top: '58%', right: '4%', s: 260, c: '#EC4899', d: 1 },
        { top: '28%', left: '52%', s: 190, c: '#3B82F6', d: 2 },
        { top: '72%', left: '18%', s: 170, c: '#10B981', d: 1.5 },
      ].map((o, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            borderRadius: '50%',
            width: o.s,
            height: o.s,
            top: o.top,
            left: o.left,
            right: o.right,
            background: `radial-gradient(circle,${o.c}44,transparent 70%)`,
            animation: `orbFloat ${6 + i}s ease-in-out ${o.d}s infinite alternate`,
            pointerEvents: 'none',
          }}
        />
      ))}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {floaters.map((f, i) => {
          const a = (i / floaters.length) * 360 + tick * 0.15;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${50 + 42 * Math.cos(a * Math.PI / 180)}%`,
                top: `${50 + 34 * Math.sin(a * Math.PI / 180)}%`,
                fontSize: 20 + Math.sin(a * 0.05 + i) * 5,
                transform: 'translate(-50%,-50%)',
                opacity: 0.45 + Math.sin(a * 0.04 + i) * 0.3,
                filter: 'drop-shadow(0 0 6px rgba(255,255,255,.3))',
                transition: 'left .08s linear,top .08s linear',
              }}
            >
              {f}
            </div>
          );
        })}
      </div>

      <div style={{ textAlign: 'center', zIndex: 2, padding: '100px 24px 60px', maxWidth: 880, fontFamily: "'Nunito',sans-serif" }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(124,58,237,.22)', border: '1px solid rgba(124,58,237,.45)', borderRadius: 50, padding: '7px 20px', marginBottom: 28, animation: 'fadeInDown .6s ease' }}>
          <span style={{ fontSize: 15 }}>🏫</span>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#C4B5FD', letterSpacing: 1 }}>CITY PRIDE SCHOOL · SPECIAL EDUCATION</span>
        </div>
        <h1 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 'clamp(34px,6vw,70px)', color: '#fff', lineHeight: 1.1, margin: '0 0 18px', textShadow: '0 4px 32px rgba(124,58,237,.6)', animation: 'fadeInUp .7s ease .1s both' }}>
          AI-Powered Learning
          <br />
          <span style={{ background: 'linear-gradient(135deg,#A78BFA,#EC4899,#F59E0B)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>for Every Child</span>
        </h1>
        <div style={{ fontSize: 'clamp(15px,2.2vw,22px)', fontWeight: 700, color: 'rgba(255,255,255,.75)', marginBottom: 18, animation: 'fadeInUp .7s ease .2s both', minHeight: 34 }}>
          Designed for children with{' '}
          <span style={{ color: '#FBBF24', borderBottom: '2px solid #FBBF24' }}>
            {typed}
            <span style={{ animation: 'blink 1s step-end infinite' }}>|</span>
          </span>
        </div>
        <p style={{ fontSize: 16, color: 'rgba(255,255,255,.62)', maxWidth: 620, margin: '0 auto 38px', lineHeight: 1.75, animation: 'fadeInUp .7s ease .3s both' }}>
          An interactive platform where children with cognitive challenges learn through gamified activities, earn rewards, and grow at their own pace — tracked in real time by parents and teachers.
        </p>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', animation: 'fadeInUp .7s ease .4s both' }}>
          <button
            onClick={() => onGetStarted()}
            style={{
              padding: '15px 38px',
              borderRadius: 50,
              background: 'linear-gradient(135deg,#7C3AED,#EC4899)',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
              fontSize: 17,
              fontWeight: 900,
              fontFamily: "'Nunito',sans-serif",
              boxShadow: '0 8px 32px rgba(124,58,237,.45)',
              transition: 'all .25s ease',
            }}
            className="landing-hero-btn"
          >
            🚀 Get Started Free
          </button>
          <button
            onClick={() => scrollTo('about')}
            style={{
              padding: '15px 38px',
              borderRadius: 50,
              background: 'rgba(255,255,255,.1)',
              color: '#fff',
              border: '2px solid rgba(255,255,255,.3)',
              cursor: 'pointer',
              fontSize: 17,
              fontWeight: 900,
              fontFamily: "'Nunito',sans-serif",
              backdropFilter: 'blur(8px)',
              transition: 'all .25s ease',
            }}
          >
            👀 Explore Platform
          </button>
        </div>

        <div style={{ display: 'flex', gap: 28, justifyContent: 'center', flexWrap: 'wrap', marginTop: 52, animation: 'fadeInUp .7s ease .55s both' }}>
          {displayStats.map((s, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 30, color: '#FBBF24' }}>{s.val}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,.55)', letterSpacing: 1 }}>{s.lbl}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 44, animation: 'bounce 2s ease-in-out infinite' }}>
          <div style={{ color: 'rgba(255,255,255,.35)', fontSize: 11, fontWeight: 700, letterSpacing: 3, marginBottom: 6 }}>SCROLL DOWN</div>
          <div style={{ color: 'rgba(255,255,255,.4)', fontSize: 20 }}>↓</div>
        </div>
      </div>
    </section>
  );
}

/* ─── ABOUT ────────────────────────────────────────────────────── */
function About({ data, loading }) {
  const [hov, setHov] = useState(null);
  return (
    <Sec id="about" bg="#F8FAFC">
      <SecTitle eyebrow="✦ ABOUT THE PLATFORM" title="What is This Platform?" sub="Specially designed to support children who face learning challenges. Through interactive activities, games, and digital worksheets, students improve cognitive thinking, memory, and problem-solving in a fun way." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 22 }}>
        {loading
          ? Array(6).fill(0).map((_, i) => (
              <div key={i} style={{ background: '#fff', borderRadius: 22, padding: 28, boxShadow: '0 4px 20px rgba(0,0,0,.05)' }}>
                <Skel w={52} h={52} r={16} mb={16} />
                <Skel w="60%" h={20} r={6} mb={10} />
                <Skel h={14} r={4} mb={6} />
                <Skel w="80%" h={14} r={4} />
              </div>
            ))
          : data?.map((c, i) => (
              <div
                key={c.id}
                onMouseEnter={() => setHov(i)}
                onMouseLeave={() => setHov(null)}
                style={{
                  background: '#fff',
                  borderRadius: 22,
                  padding: '26px 22px',
                  boxShadow: hov === i ? `0 20px 48px ${c.color}22` : '0 4px 20px rgba(0,0,0,.05)',
                  border: `1px solid ${hov === i ? c.color + '44' : '#F1F5F9'}`,
                  transition: 'all .3s ease',
                  transform: hov === i ? 'translateY(-8px)' : 'none',
                  cursor: 'default',
                  animation: `fadeInUp .5s ease ${i * 0.07}s both`,
                }}
              >
                <div style={{ width: 54, height: 54, borderRadius: 17, background: c.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, marginBottom: 14 }}>{c.icon}</div>
                <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 19, color: c.color, margin: '0 0 9px' }}>{c.title}</h3>
                <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.65, margin: 0, fontFamily: "'Nunito',sans-serif" }}>{c.desc}</p>
              </div>
            ))}
      </div>
    </Sec>
  );
}

/* ─── WHO ──────────────────────────────────────────────────────── */
function Who({ data, loading }) {
  return (
    <Sec id="who" bg="linear-gradient(135deg,#1E3A8A 0%,#1D4ED8 50%,#7C3AED 100%)">
      <SecTitle theme="dark" eyebrow="✦ WHO CAN USE THIS" title="Designed for Children with Special Learning Needs" sub="The platform is built to support children with attention difficulties, learning delays, or cognitive challenges through interactive and personalized activities." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 22 }}>
        {loading
          ? Array(4).fill(0).map((_, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,.1)', borderRadius: 22, padding: 30, border: '1px solid rgba(255,255,255,.15)' }}>
                <Skel w={48} h={48} r={24} mb={14} />
                <Skel w="55%" h={22} r={6} mb={12} />
                <Skel h={13} r={4} mb={6} />
                <Skel w="85%" h={13} r={4} />
              </div>
            ))
          : data?.map((c, i) => (
              <div
                key={c.id}
                style={{
                  background: 'rgba(255,255,255,.1)',
                  backdropFilter: 'blur(8px)',
                  borderRadius: 22,
                  padding: '30px 22px',
                  border: '1px solid rgba(255,255,255,.18)',
                  transition: 'all .3s ease',
                  animation: `fadeInUp .5s ease ${i * 0.1}s both`,
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,.2)'; e.currentTarget.style.transform = 'translateY(-7px) scale(1.02)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,.1)'; e.currentTarget.style.transform = 'none'; }}
              >
                <div style={{ fontSize: 42, marginBottom: 14 }}>{c.icon}</div>
                <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 21, color: '#fff', margin: '0 0 10px' }}>{c.label}</h3>
                <div style={{ background: 'rgba(255,255,255,.15)', borderRadius: 10, padding: '5px 12px', display: 'inline-block', marginBottom: 12 }}>
                  <span style={{ fontSize: 12, color: 'rgba(255,255,255,.9)', fontWeight: 800, fontFamily: "'Nunito',sans-serif" }}>👦 {c.studentCount} Students</span>
                </div>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,.72)', lineHeight: 1.7, margin: 0, fontFamily: "'Nunito',sans-serif" }}>{c.desc}</p>
              </div>
            ))}
      </div>
    </Sec>
  );
}

/* ─── HOW IT WORKS ─────────────────────────────────────────────── */
function HowItWorks({ data, loading }) {
  return (
    <Sec id="how-it-works" bg="#F8FAFC">
      <SecTitle eyebrow="✦ HOW IT WORKS" title="How We Help Students Learn Better" sub="A simple four-step cycle that keeps every child growing, every single day." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 22 }}>
        {loading
          ? Array(4).fill(0).map((_, i) => (
              <div key={i} style={{ background: '#fff', borderRadius: 22, padding: 30, boxShadow: '0 4px 20px rgba(0,0,0,.06)' }}>
                <Skel w={52} h={52} r={26} mb={18} />
                <Skel w="30%" h={14} r={4} mb={10} />
                <Skel w="65%" h={20} r={6} mb={12} />
                <Skel h={13} r={4} mb={6} />
                <Skel w="80%" h={13} r={4} />
              </div>
            ))
          : data?.map((s, i) => (
              <div
                key={i}
                style={{
                  background: '#fff',
                  borderRadius: 22,
                  padding: '30px 22px 26px',
                  boxShadow: '0 4px 22px rgba(0,0,0,.07)',
                  transition: 'all .3s ease',
                  animation: `fadeInUp .5s ease ${i * 0.12}s both`,
                  textAlign: 'center',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-8px)'; e.currentTarget.style.boxShadow = '0 20px 48px rgba(0,0,0,.12)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 22px rgba(0,0,0,.07)'; }}
              >
                <div style={{ width: 56, height: 56, borderRadius: '50%', margin: '0 auto 18px', background: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, boxShadow: `0 8px 20px ${s.color}44` }}>{s.icon}</div>
                <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 12, color: s.color, letterSpacing: 2, marginBottom: 8 }}>STEP {s.n}</div>
                <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 19, color: '#1E293B', margin: '0 0 10px' }}>{s.title}</h3>
                <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.65, margin: 0, fontFamily: "'Nunito',sans-serif" }}>{s.desc}</p>
              </div>
            ))}
      </div>
    </Sec>
  );
}

/* ─── FEATURES ─────────────────────────────────────────────────── */
function Features({ data, loading }) {
  return (
    <Sec id="features" bg="#fff">
      <SecTitle eyebrow="✦ KEY FEATURES" title="Everything a Child Needs to Thrive" sub="Carefully designed features that work together to create a supportive and joyful learning experience." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 20 }}>
        {loading
          ? Array(6).fill(0).map((_, i) => (
              <div key={i} style={{ display: 'flex', gap: 16, padding: 22, background: '#F8FAFC', borderRadius: 18, border: '1px solid #F1F5F9' }}>
                <Skel w={50} h={50} r={14} />
                <div style={{ flex: 1 }}><Skel w="55%" h={18} r={5} mb={8} /><Skel h={13} r={4} mb={5} /><Skel w="80%" h={13} r={4} /></div>
              </div>
            ))
          : data?.map((f, i) => (
              <div
                key={f.id}
                style={{
                  display: 'flex',
                  gap: 16,
                  padding: 22,
                  background: '#F8FAFC',
                  borderRadius: 18,
                  border: '1px solid #F1F5F9',
                  transition: 'all .3s ease',
                  animation: `fadeInUp .5s ease ${i * 0.08}s both`,
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = f.color + '0c'; e.currentTarget.style.borderColor = f.color + '44'; e.currentTarget.style.transform = 'translateX(5px)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.borderColor = '#F1F5F9'; e.currentTarget.style.transform = 'none'; }}
              >
                <div style={{ width: 50, height: 50, borderRadius: 14, background: f.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 25, flexShrink: 0 }}>{f.icon}</div>
                <div>
                  <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 17, color: f.color, margin: '0 0 6px' }}>{f.title}</h3>
                  <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.6, margin: 0, fontFamily: "'Nunito',sans-serif" }}>{f.desc}</p>
                </div>
              </div>
            ))}
      </div>
    </Sec>
  );
}

/* ─── ACTIVITIES ────────────────────────────────────────────────── */
function Activities({ data, loading }) {
  const [hov, setHov] = useState(null);
  const [filter, setFilter] = useState('All');
  const skills = ['All', 'Memory', 'Visual', 'Language', 'Reasoning', 'Attention', 'Spatial', 'Motor', 'Logic'];
  const filtered = data?.filter((a) => filter === 'All' || a.skill === filter) || [];

  return (
    <Sec id="activities" bg="#F8FAFC">
      <SecTitle eyebrow="✦ INTERACTIVE ACTIVITIES" title="Learning Through Play" sub="12 activities targeting every cognitive skill — built by teachers, approved by specialists, loved by students." />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 36 }}>
        {skills.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            style={{
              padding: '7px 18px',
              borderRadius: 50,
              border: 'none',
              cursor: 'pointer',
              background: filter === s ? 'linear-gradient(135deg,#7C3AED,#EC4899)' : '#fff',
              color: filter === s ? '#fff' : '#475569',
              fontWeight: filter === s ? 800 : 700,
              fontSize: 13,
              fontFamily: "'Nunito',sans-serif",
              boxShadow: filter === s ? '0 4px 14px rgba(124,58,237,.3)' : '0 2px 8px rgba(0,0,0,.06)',
              transition: 'all .2s ease',
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 18 }}>
        {loading
          ? Array(8).fill(0).map((_, i) => (
              <div key={i} style={{ background: '#fff', borderRadius: 20, padding: 22, boxShadow: '0 4px 16px rgba(0,0,0,.06)' }}>
                <Skel w={58} h={58} r={18} mb={14} /><Skel w="65%" h={18} r={5} mb={8} /><Skel w="40%" h={22} r={10} mb={10} /><Skel h={13} r={4} mb={5} /><Skel w="75%" h={13} r={4} />
              </div>
            ))
          : filtered.map((a, i) => (
              <div
                key={a.id}
                onMouseEnter={() => setHov(a.id)}
                onMouseLeave={() => setHov(null)}
                style={{
                  background: '#fff',
                  borderRadius: 20,
                  padding: 22,
                  boxShadow: hov === a.id ? `0 20px 48px ${a.color}28` : '0 4px 16px rgba(0,0,0,.06)',
                  border: `2px solid ${hov === a.id ? a.color + '55' : '#F1F5F9'}`,
                  transition: 'all .3s ease',
                  transform: hov === a.id ? 'translateY(-8px)' : 'none',
                  cursor: 'pointer',
                  animation: `fadeInUp .4s ease ${i * 0.06}s both`,
                }}
              >
                <div style={{ width: 58, height: 58, borderRadius: 18, background: a.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, marginBottom: 14, transition: 'transform .3s', transform: hov === a.id ? 'scale(1.15) rotate(-5deg)' : 'none' }}>{a.icon}</div>
                <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 17, color: a.color, margin: '0 0 8px' }}>{a.title}</h3>
                <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, background: a.color + '18', color: a.color, borderRadius: 50, padding: '3px 9px', fontWeight: 800, fontFamily: "'Nunito',sans-serif" }}>{a.skill}</span>
                </div>
                <p style={{ fontSize: 12, color: '#64748B', lineHeight: 1.6, margin: '0 0 14px', fontFamily: "'Nunito',sans-serif" }}>{a.desc}</p>
                <div style={{ background: a.color, color: '#fff', borderRadius: 11, padding: 10, textAlign: 'center', fontWeight: 800, fontSize: 13, fontFamily: "'Nunito',sans-serif", opacity: hov === a.id ? 1 : 0, transform: hov === a.id ? 'translateY(0)' : 'translateY(6px)', transition: 'all .3s ease' }}>▶ Try Activity</div>
              </div>
            ))}
      </div>
      {!loading && filtered.length === 0 && <div style={{ textAlign: 'center', padding: 40, color: '#94A3B8', fontFamily: "'Nunito',sans-serif", fontWeight: 700 }}>No activities found for this filter.</div>}
    </Sec>
  );
}


/* ─── FOR PARENTS & TEACHERS ───────────────────────────────────── */
function ForParents({ parentData, teacherData, loading }) {
  return (
    <Sec id="for-parents" bg="linear-gradient(135deg,#F0FDF4 0%,#ECFDF5 40%,#EFF6FF 100%)">
      <SecTitle eyebrow="✦ FOR PARENTS & TEACHERS" title="Support for Everyone Who Cares" sub="The platform is designed so parents and teachers stay informed and empowered every step of the way." />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
        <div style={{ background: '#fff', borderRadius: 26, padding: 34, boxShadow: '0 8px 32px rgba(5,150,105,.08)', border: '1px solid #D1FAE5' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 26 }}>
            <div style={{ width: 54, height: 54, borderRadius: 17, background: '#D1FAE5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>👨‍👩‍👧</div>
            <div>
              <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 21, color: '#059669', margin: 0 }}>For Parents</h3>
              <p style={{ fontSize: 12, color: '#64748B', margin: 0, fontFamily: "'Nunito',sans-serif" }}>Stay close to your child&apos;s journey</p>
            </div>
          </div>
          {loading ? Array(5).fill(0).map((_, i) => <Skel key={i} h={42} r={12} mb={10} />) : parentData?.map((b, i) => (
            <div key={i} style={{ padding: '12px 15px', marginBottom: 9, borderRadius: 13, background: '#F0FDF4', fontSize: 14, fontWeight: 700, color: '#1E293B', fontFamily: "'Nunito',sans-serif", transition: 'all .2s', display: 'flex', alignItems: 'center', gap: 10, animation: `fadeInLeft .4s ease ${i * 0.07}s both` }} onMouseEnter={(e) => { e.currentTarget.style.background = '#D1FAE5'; e.currentTarget.style.transform = 'translateX(4px)'; }} onMouseLeave={(e) => { e.currentTarget.style.background = '#F0FDF4'; e.currentTarget.style.transform = 'none'; }}>
              <span style={{ fontSize: 18 }}>{b.icon}</span><span>{b.text}</span>
            </div>
          ))}
        </div>
        <div style={{ background: '#fff', borderRadius: 26, padding: 34, boxShadow: '0 8px 32px rgba(217,119,6,.08)', border: '1px solid #FDE68A' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 26 }}>
            <div style={{ width: 54, height: 54, borderRadius: 17, background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>📚</div>
            <div>
              <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 21, color: '#D97706', margin: 0 }}>For Teachers</h3>
              <p style={{ fontSize: 12, color: '#64748B', margin: 0, fontFamily: "'Nunito',sans-serif" }}>Powerful tools to guide every student</p>
            </div>
          </div>
          {loading ? Array(6).fill(0).map((_, i) => <Skel key={i} h={42} r={12} mb={10} />) : teacherData?.map((b, i) => (
            <div key={i} style={{ padding: '12px 15px', marginBottom: 9, borderRadius: 13, background: '#FFFBEB', fontSize: 14, fontWeight: 700, color: '#1E293B', fontFamily: "'Nunito',sans-serif", transition: 'all .2s', display: 'flex', alignItems: 'center', gap: 10, animation: `fadeInLeft .4s ease ${i * 0.07}s both` }} onMouseEnter={(e) => { e.currentTarget.style.background = '#FDE68A'; e.currentTarget.style.transform = 'translateX(4px)'; }} onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFBEB'; e.currentTarget.style.transform = 'none'; }}>
              <span style={{ fontSize: 18 }}>{b.icon}</span><span>{b.text}</span>
            </div>
          ))}
        </div>
      </div>
    </Sec>
  );
}

/* ─── RESEARCH ─────────────────────────────────────────────────── */
function Research({ data, loading }) {
  return (
    <Sec id="research" bg="linear-gradient(135deg,#1E293B,#0F172A)">
      <SecTitle theme="dark" eyebrow="✦ RESEARCH-BASED LEARNING" title="Built on Science, Delivered with Joy" sub="The activities are designed based on cognitive learning principles that help children develop memory, attention, and problem-solving abilities." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 22 }}>
        {loading ? Array(4).fill(0).map((_, i) => (
          <div key={i} style={{ background: 'rgba(255,255,255,.06)', borderRadius: 22, padding: 30, border: '1px solid rgba(255,255,255,.1)' }}>
            <Skel w={44} h={44} r={12} mb={16} /><Skel w="55%" h={20} r={6} mb={12} /><Skel h={13} r={4} mb={6} /><Skel w="80%" h={13} r={4} />
          </div>
        )) : data?.map((p, i) => (
          <div
            key={i}
            style={{ background: 'rgba(255,255,255,.06)', backdropFilter: 'blur(8px)', borderRadius: 22, padding: '30px 22px', border: '1px solid rgba(255,255,255,.1)', transition: 'all .3s ease', animation: `fadeInUp .5s ease ${i * 0.1}s both` }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(124,58,237,.2)'; e.currentTarget.style.borderColor = 'rgba(124,58,237,.4)'; e.currentTarget.style.transform = 'translateY(-6px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.1)'; e.currentTarget.style.transform = 'none'; }}
          >
            <div style={{ fontSize: 38, marginBottom: 14 }}>{p.icon}</div>
            <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 19, color: p.color, margin: '0 0 10px' }}>{p.title}</h3>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,.62)', lineHeight: 1.7, margin: 0, fontFamily: "'Nunito',sans-serif" }}>{p.desc}</p>
          </div>
        ))}
      </div>
    </Sec>
  );
}

/* ─── TESTIMONIALS ─────────────────────────────────────────────── */
function Testimonials({ data, loading }) {
  const [idx, setIdx] = useState(0);
  const [anim, setAnim] = useState(true);
  const go = (i) => { setAnim(false); setTimeout(() => { setIdx(i); setAnim(true); }, 150); };
  useEffect(() => { if (!data || data.length === 0) return; const t = setInterval(() => go((idx + 1) % data.length), 5000); return () => clearInterval(t); }, [idx, data]);
  const t = data?.[idx];

  return (
    <Sec id="testimonials" bg="linear-gradient(135deg,#1E293B,#0F172A)">
      <SecTitle theme="dark" eyebrow="✦ TESTIMONIALS" title="What Our Community Says" sub="Real stories from students, parents, and teachers at City Pride School." />
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <style>{`
          .premium-testimonial-wrapper {
            position: relative;
            z-index: 1;
            transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          }
          .premium-testimonial-wrapper::before {
            content: '';
            position: absolute;
            inset: -2px;
            border-radius: 28px;
            padding: 2px;
            background: linear-gradient(90deg, #7C3AED, #EC4899, #F59E0B, #7C3AED, #EC4899);
            background-size: 200% 100%;
            animation: borderSpin 4s linear infinite;
            -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask-composite: exclude;
            pointer-events: none;
            z-index: -1;
            opacity: 0;
            transition: opacity 0.4s ease;
          }
          .premium-testimonial-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(24px);
            -webkit-backdrop-filter: blur(24px);
            border-radius: 26px;
            padding: 42px 48px;
            box-shadow: 0 16px 56px rgba(0,0,0,0.2), inset 0 2px 12px rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.15);
            text-align: center;
            min-height: 240px;
            transition: box-shadow 0.4s ease, border-color 0.4s ease;
            position: relative;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
          }
          .premium-testimonial-wrapper:hover {
            transform: translateY(-8px) scale(1.02);
          }
          .premium-testimonial-wrapper:hover::before {
            opacity: 1;
          }
          .premium-testimonial-wrapper:hover .premium-testimonial-card {
            box-shadow: 0 24px 72px rgba(0,0,0,0.3), inset 0 2px 12px rgba(255,255,255,0.1);
            border-color: transparent;
          }
          
          @keyframes borderSpin { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }
        `}</style>
        
        {/* Outer wrapper for state animations (opacity/Y-shift on change) */}
        <div style={{ opacity: anim ? 1 : 0, transform: anim ? 'translateY(0)' : 'translateY(15px)', transition: 'opacity 0.3s ease, transform 0.3s ease' }}>
          
          <div className="premium-testimonial-wrapper">
            <div className="premium-testimonial-card">
              
              <div style={{ position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%', background: 'radial-gradient(circle at top right, rgba(124,58,237,0.15), transparent 60%)', pointerEvents: 'none' }} />
              
              {loading ? (
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Skel theme="dark" w={60} h={60} r={30} mb={16} /><Skel theme="dark" w="85%" h={14} r={4} mb={8} /><Skel theme="dark" h={14} r={4} mb={8} /><Skel theme="dark" w="70%" h={14} r={4} />
                </div>
              ) : (t ? (
                <div style={{ position: 'relative', zIndex: 2, width: '100%' }}>
                  <div style={{ width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,0.1)", border: "2px solid rgba(255,255,255,0.2)", margin: "0 auto 20px", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}>
                    {t.userId?.profilePhoto ? <img src={t.userId.profilePhoto} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }} /> : (t.userId?.name?.[0] || 'U')}
                  </div>
                  <div style={{ fontSize: 34, color: '#FBBF24', marginBottom: 18, letterSpacing: 3, filter: 'drop-shadow(0 2px 8px rgba(251,191,36,0.3))' }}>{'★'.repeat(t.rating)}</div>
                  <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.9)', lineHeight: 1.8, margin: '0 0 28px', fontFamily: "'Nunito',sans-serif", fontStyle: 'italic', fontWeight: 600 }}>&quot;{t.content}&quot;</p>
                  <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 19, color: '#E9D5FF', letterSpacing: 1 }}>{t.userId?.name}</div>
                  <div style={{ fontSize: 12, color: '#A78BFA', fontFamily: "'Nunito',sans-serif", fontWeight: 800, marginTop: 6, textTransform: 'uppercase', letterSpacing: 2 }}>{t.role}</div>
                </div>
              ) : (
                <div style={{ padding: "40px", color: "rgba(255,255,255,0.5)", fontWeight: 600, fontSize: 16 }}>No stories shared yet.</div>
              ))}
            </div>
          </div>

        </div>
        
        {!loading && data && data.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 32 }}>
            {data.map((_, i) => (
              <button key={i} onClick={() => go(i)} style={{ width: idx === i ? 32 : 10, height: 10, borderRadius: 99, background: idx === i ? '#7C3AED' : '#CBD5E1', border: 'none', cursor: 'pointer', transition: 'all .4s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: idx === i ? '0 4px 12px rgba(124,58,237,0.4)' : 'none' }} />
            ))}
          </div>
        )}
      </div>
    </Sec>
  );
}

/* ─── CTA ──────────────────────────────────────────────────────── */
function CTA({ stats, onRegister, onLogin }) {
  return (
    <Sec id="cta" bg="linear-gradient(135deg,#7C3AED 0%,#EC4899 50%,#F59E0B 100%)" pad="80px 24px">
      <Particles count={18} colors={['#fff', '#FBBF24', '#A78BFA']} />
      <div style={{ textAlign: 'center', position: 'relative', zIndex: 2 }}>
        <div style={{ fontSize: 68, marginBottom: 18, animation: 'bounce 2s infinite' }}>🚀</div>
        <h2 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 'clamp(28px,4.5vw,50px)', color: '#fff', margin: '0 0 14px', textShadow: '0 4px 20px rgba(0,0,0,.2)' }}>Start the Learning Journey Today</h2>
        <p style={{ fontSize: 17, color: 'rgba(255,255,255,.85)', margin: '0 auto 16px', maxWidth: 520, lineHeight: 1.7, fontFamily: "'Nunito',sans-serif" }}>
          Join {stats?.totalStudents || '500+'}+ students, {stats?.totalParents || '400+'}+ parents, and {stats?.totalTeachers || '15+'}+ teachers already transforming learning at City Pride School.
        </p>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginTop: 32 }}>
          <button
            onClick={() => onRegister()}
            style={{ padding: '16px 44px', borderRadius: 50, background: '#fff', color: '#7C3AED', border: 'none', cursor: 'pointer', fontSize: 17, fontWeight: 900, fontFamily: "'Nunito',sans-serif", boxShadow: '0 8px 32px rgba(0,0,0,.2)', transition: 'all .25s ease' }}
          >
            🌈 Register Now — It&apos;s Free
          </button>
          <button
            onClick={() => onLogin()}
            style={{ padding: '16px 44px', borderRadius: 50, background: 'transparent', color: '#fff', border: '2px solid rgba(255,255,255,.55)', cursor: 'pointer', fontSize: 17, fontWeight: 900, fontFamily: "'Nunito',sans-serif", backdropFilter: 'blur(8px)', transition: 'all .25s ease' }}
          >
            🔐 Already Have an Account?
          </button>
        </div>
      </div>
    </Sec>
  );
}

/* ─── FOOTER ───────────────────────────────────────────────────── */
function Footer() {
  const scrollTo = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); };
  const cols = [
    { title: 'Platform', links: [{ l: 'About', id: 'about' }, { l: 'Features', id: 'features' }, { l: 'Activities', id: 'activities' }] },
    { title: 'For Users', links: [{ l: 'Students', id: 'cta' }, { l: 'Parents', id: 'for-parents' }, { l: 'Teachers', id: 'for-parents' }] },
    { title: 'Research', links: [{ l: 'How It Works', id: 'how-it-works' }, { l: 'Research-Based', id: 'research' }, { l: 'Testimonials', id: 'testimonials' }, { l: 'Get Started', id: 'cta' }] },
  ];
  return (
    <footer style={{ background: '#0F0C29', color: 'rgba(255,255,255,.65)', fontFamily: "'Nunito',sans-serif", padding: '56px 24px 28px' }}>
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 36, marginBottom: 44 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#7C3AED,#EC4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🏫</div>
              <div>
                <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 16, color: '#fff' }}>City Pride School</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,.45)', letterSpacing: 0.5 }}>Special Education Platform</div>
              </div>
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.8, color: 'rgba(255,255,255,.45)', maxWidth: 280 }}>Empowering children with special learning needs through AI-powered, gamified activities designed to unlock every child&apos;s potential.</p>
          </div>
          {cols.map((col, i) => (
            <div key={i}>
              <h4 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 14, color: '#A78BFA', margin: '0 0 14px' }}>{col.title}</h4>
              {col.links.map((lk, j) => (
                <div key={j} style={{ fontSize: 13, marginBottom: 9, cursor: 'pointer', transition: 'color .2s' }} onClick={() => lk.id && scrollTo(lk.id)} onMouseEnter={(e) => { e.currentTarget.style.color = '#fff'; }} onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,.65)'; }}>{lk.l}</div>
              ))}
            </div>
          ))}
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,.08)', paddingTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ fontSize: 12 }}>© 2025 City Pride School — Special Education Learning Platform. All rights reserved.</div>
          <div style={{ fontSize: 12, color: '#A78BFA', fontWeight: 700 }}>🌟 Made with love for every child</div>
        </div>
      </div>
    </footer>
  );
}

/* ─── ROOT ─────────────────────────────────────────────────────── */
export default function LandingPage() {
  const navigate = useNavigate();
  const goRegister = () => navigate('/register');
  const goLogin = () => navigate('/login');

  const { data: stats } = useFetch(API.fetchPlatformStats);
  const { data: skills } = useFetch(API.fetchCognitiveSkills);
  const { data: diagnoses } = useFetch(API.fetchDiagnoses);
  const { data: howSteps } = useFetch(API.fetchHowItWorksSteps);
  const { data: features } = useFetch(API.fetchFeatures);
  const { data: activities } = useFetch(API.fetchActivities);
  const { data: parentBen } = useFetch(API.fetchParentBenefits);
  const { data: teacherBen } = useFetch(API.fetchTeacherBenefits);
  const { data: testimonials } = useFetch(API.fetchTestimonials);
  const { data: research } = useFetch(API.fetchResearchPillars);

  return (
    <>
      <Navbar />
      <Hero stats={stats} statsLoading={false} onGetStarted={goRegister} />
      <About data={skills} loading={!skills} />
      <Who data={diagnoses} loading={!diagnoses} />
      <HowItWorks data={howSteps} loading={!howSteps} />
      <Features data={features} loading={!features} />
      <Activities data={activities} loading={!activities} />
      <ForParents parentData={parentBen} teacherData={teacherBen} loading={!parentBen || !teacherBen} />
      <Research data={research} loading={!research} />
      <Testimonials data={testimonials} loading={!testimonials} />
      <CTA stats={stats} onRegister={goRegister} onLogin={goLogin} />
      <Footer />
    </>
  );
}
