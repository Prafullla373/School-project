import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPerformanceAnalytics, announceTopPerformers } from '../../services/teacherService';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { onProgressUpdated } from '../../services/notificationSocket.js';

/* ═══════════════════════════════════════════════════════
   ANIMATED SVG LINE CHART
═══════════════════════════════════════════════════════ */
function TrendChart({ data, height = 180, color = '#d97706', darkMode }) {
  if (!data || data.length === 0) return null;
  const maxVal = Math.max(...data.map(d => d.avg), 1);
  const w = 600, h = height, pad = 30;
  const points = data.map((d, i) => ({
    x: pad + (i / Math.max(data.length - 1, 1)) * (w - pad * 2),
    y: pad + (1 - d.avg / maxVal) * (h - pad * 2),
    ...d,
  }));
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const area = `${line} L${points[points.length-1].x},${h - pad} L${points[0].x},${h - pad} Z`;
  const tc = darkMode ? '#f8fafc' : '#1e293b';
  const sc = darkMode ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.15)';

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto' }}>
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {/* Grid lines */}
      {[0, 25, 50, 75, 100].map(v => {
        const y = pad + (1 - v / maxVal) * (h - pad * 2);
        if (y < pad || y > h - pad) return null;
        return <g key={v}>
          <line x1={pad} y1={y} x2={w - pad} y2={y} stroke={sc} strokeDasharray="4" />
          <text x={pad - 6} y={y + 3} textAnchor="end" fill={sc} fontSize="10" fontWeight="700">{v}%</text>
        </g>;
      })}
      {/* Area */}
      <path d={area} fill="url(#areaGrad)">
        <animate attributeName="opacity" from="0" to="1" dur="0.8s" fill="freeze" />
      </path>
      {/* Line */}
      <path d={line} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <animate attributeName="stroke-dashoffset" from="2000" to="0" dur="1.5s" fill="freeze" />
        <animate attributeName="stroke-dasharray" from="2000" to="2000" dur="0.01s" fill="freeze" />
      </path>
      {/* Dots */}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="5" fill={color} stroke={darkMode ? '#1a1f2e' : '#fff'} strokeWidth="2.5">
            <animate attributeName="r" from="0" to="5" dur="0.4s" begin={`${0.5 + i * 0.05}s`} fill="freeze" />
          </circle>
          <text x={p.x} y={p.y - 12} textAnchor="middle" fill={tc} fontSize="10" fontWeight="800">{p.avg}%</text>
        </g>
      ))}
      {/* X labels */}
      {points.filter((_, i) => i % Math.ceil(points.length / 8) === 0 || i === points.length - 1).map((p, i) => (
        <text key={i} x={p.x} y={h - 8} textAnchor="middle" fill={sc} fontSize="9" fontWeight="700">
          {p.date ? p.date.slice(5) : p.month || ''}
        </text>
      ))}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════
   SVG RADAR CHART
═══════════════════════════════════════════════════════ */
function RadarChart({ skills, size = 260, darkMode }) {
  if (!skills || skills.length === 0) return null;
  const cx = size / 2, cy = size / 2, r = size / 2 - 40;
  const n = skills.length;
  const angleStep = (2 * Math.PI) / n;
  const sc = darkMode ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.08)';
  const tc = darkMode ? '#f8fafc' : '#1e293b';

  const getPoint = (index, value) => {
    const angle = angleStep * index - Math.PI / 2;
    const dist = (value / 100) * r;
    return { x: cx + dist * Math.cos(angle), y: cy + dist * Math.sin(angle) };
  };

  const polygonPoints = skills.map((s, i) => {
    const p = getPoint(i, s.avg);
    return `${p.x},${p.y}`;
  }).join(' ');

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block', margin: '0 auto' }}>
      {/* Grid rings */}
      {[20, 40, 60, 80, 100].map(level => {
        const pts = Array.from({ length: n }, (_, i) => {
          const p = getPoint(i, level);
          return `${p.x},${p.y}`;
        }).join(' ');
        return <polygon key={level} points={pts} fill="none" stroke={sc} strokeWidth="1" />;
      })}
      {/* Axes */}
      {skills.map((_, i) => {
        const p = getPoint(i, 100);
        return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={sc} strokeWidth="1" />;
      })}
      {/* Data polygon */}
      <polygon points={polygonPoints} fill="#d9770630" stroke="#d97706" strokeWidth="2.5" strokeLinejoin="round">
        <animate attributeName="opacity" from="0" to="1" dur="0.8s" fill="freeze" />
      </polygon>
      {/* Dots and labels */}
      {skills.map((s, i) => {
        const p = getPoint(i, s.avg);
        const lp = getPoint(i, 115);
        return (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill="#d97706" stroke={darkMode ? '#1a1f2e' : '#fff'} strokeWidth="2" />
            <text x={lp.x} y={lp.y + 4} textAnchor="middle" fill={tc} fontSize="10" fontWeight="800">{s.skill}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════
   MINI SPARKLINE
═══════════════════════════════════════════════════════ */
function Sparkline({ data, color = '#d97706', w = 120, h = 30 }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data, 1);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * h}`).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════
   ANIMATED COUNT-UP
═══════════════════════════════════════════════════════ */
function Ctr({ to, suffix = '' }) {
  const [v, setV] = React.useState(0);
  React.useEffect(() => {
    if (to === 0) return;
    const steps = 30; const inc = to / steps; let cur = 0; let step = 0;
    const t = setInterval(() => { step++; cur = Math.min(Math.round(inc * step), to); setV(cur); if (step >= steps) clearInterval(t); }, 40);
    return () => clearInterval(t);
  }, [to]);
  return <>{v}{suffix}</>;
}

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════ */
export default function TeacherPerformanceAnalytics({ darkMode }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('weightedScore');
  const [sortDir, setSortDir] = useState('desc');
  const [expandedStudent, setExpandedStudent] = useState(null);
  const [trendView, setTrendView] = useState('weekly');

  const tc = darkMode ? '#f8fafc' : '#1e293b';
  const sc = darkMode ? 'rgba(255,255,255,.55)' : '#64748b';
  const cb = darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)';
  const cardBorder = darkMode ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)';

  const { data: res, isLoading } = useQuery({ refetchInterval: 30000, 
    queryKey: ['teacherPerformanceAnalytics'],
    queryFn: getPerformanceAnalytics,
    staleTime: 60000,
  });

  React.useEffect(() => {
    const unsub = onProgressUpdated(() => {
      queryClient.invalidateQueries({ queryKey: ['teacherPerformanceAnalytics'], refetchType: 'active' });
      queryClient.invalidateQueries({ queryKey: ['teacherDashAnalytics'], refetchType: 'active' });
      queryClient.invalidateQueries({ queryKey: ['teacherProgressAll'], refetchType: 'active' });
      queryClient.invalidateQueries({ queryKey: ['teacherAssignments'], refetchType: 'active' });
    });
    return () => {
      unsub();
    };
  }, [queryClient]);

  const announceMut = useMutation({
    mutationFn: announceTopPerformers,
    onSuccess: () => {
      queryClient.invalidateQueries(['teacherAnnouncements']);
      queryClient.invalidateQueries(['teacherNotifications']);
      toast.success('🏆 Top Performers announced! Students & parents notified.');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to announce'),
  });

  const d = res?.data || {};
  const cs = d.classStats || {};
  const students = d.students || [];
  const top5 = d.top5 || [];

  const filteredStudents = useMemo(() => {
    let arr = [...students];
    if (search.trim()) {
      const q = search.toLowerCase();
      arr = arr.filter(s => s.name.toLowerCase().includes(q));
    }
    arr.sort((a, b) => sortDir === 'desc' ? (b[sortBy] || 0) - (a[sortBy] || 0) : (a[sortBy] || 0) - (b[sortBy] || 0));
    return arr;
  }, [students, search, sortBy, sortDir]);

  const handleSort = (field) => {
    if (sortBy === field) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    else { setSortBy(field); setSortDir('desc'); }
  };

  const LEVEL_NAMES = { 1: 'Beginner', 2: 'Explorer', 3: 'Achiever', 4: 'Master', 5: 'Champion' };
  const LEVEL_COLORS = { 1: '#3b82f6', 2: '#10b981', 3: '#f59e0b', 4: '#ef4444', 5: '#7c3aed' };
  const MOOD_MAP = { happy: '😄', good: '🙂', okay: '😐', meh: '😕', sad: '😢' };
  const MEDAL = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
  const MEDAL_COLORS = ['#f59e0b', '#94a3b8', '#d97706', '#6366f1', '#8b5cf6'];

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '8rem 2rem' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: 'linear' }} style={{ fontSize: '3rem', display: 'inline-block' }}>📊</motion.div>
        <h3 style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: tc, marginTop: '1rem' }}>Crunching Numbers...</h3>
        <p style={{ color: sc }}>Analyzing class performance data</p>
      </div>
    );
  }

  const cardStyle = (delay = 0) => ({
    background: cb, backdropFilter: 'blur(12px)', border: `1.5px solid ${cardBorder}`,
    borderRadius: '24px', padding: '1.5rem', transition: 'all 0.4s cubic-bezier(0.34,1.56,0.64,1)',
  });

  return (
    <div style={{ padding: '1.5rem', maxWidth: '1200px', margin: '0 auto', position: 'relative' }}>
      {/* Ambient glow */}
      <div style={{ position: 'absolute', top: -80, right: '10%', width: 500, height: 400, background: 'radial-gradient(circle, rgba(217,119,6,0.06) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '2.2rem', color: tc, margin: '0 0 0.4rem' }}>📊 Performance & Analytics</h2>
          <p style={{ color: sc, fontSize: '1.05rem', fontWeight: 600, margin: 0 }}>Comprehensive class performance overview — powered by real-time data.</p>
        </div>

        {/* ═══ SECTION 1: STAT CARDS ═══ */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
          {[
            { icon: '👨‍🎓', value: cs.totalStudents || 0, label: 'Students', color: '#7c3aed' },
            { icon: '📊', value: cs.avgAccuracy || 0, label: 'Avg Accuracy', color: '#10b981', suffix: '%' },
            { icon: '🎯', value: cs.totalSessions || 0, label: 'Total Sessions', color: '#3b82f6' },
            { icon: '⭐', value: cs.totalStarsEarned || 0, label: 'Stars Earned', color: '#f59e0b' },
            { icon: '🔥', value: cs.bestClassStreak || 0, label: 'Best Streak', color: '#ef4444', suffix: 'd' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              whileHover={{ y: -6, boxShadow: `0 20px 40px ${s.color}25` }}
              style={{ ...cardStyle(), textAlign: 'center', cursor: 'default', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${Math.min(Math.max((s.value / (s.suffix === '%' ? 100 : Math.max(s.value * 1.5, 10))) * 100, 10), 100)}%`, background: `linear-gradient(180deg, ${s.color}15, ${s.color}05)`, transition: 'height 1s ease', borderRadius: '0 0 24px 24px' }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>{s.icon}</div>
                <div style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '2rem', fontWeight: 900, color: s.color }}>
                  <Ctr to={s.value} suffix={s.suffix || ''} />
                </div>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: sc, letterSpacing: '0.5px', marginTop: '0.3rem' }}>{s.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ═══ SECTION 2: CHARTS ═══ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.5rem', marginBottom: '2rem' }}>
          {/* Trend Chart */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            style={cardStyle()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontFamily: '"Fredoka One"', fontSize: '1.2rem', color: tc, margin: 0 }}>📈 Accuracy Trend</h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {['weekly', 'monthly'].map(v => (
                  <button key={v} onClick={() => setTrendView(v)} style={{
                    padding: '0.4rem 1rem', borderRadius: '50px', border: 'none', fontSize: '0.85rem', fontWeight: 800,
                    background: trendView === v ? '#d97706' : 'transparent', color: trendView === v ? '#fff' : sc, cursor: 'pointer', transition: 'all 0.2s',
                  }}>{v === 'weekly' ? 'Weekly' : 'Monthly'}</button>
                ))}
              </div>
            </div>
            <TrendChart data={trendView === 'weekly' ? d.weeklyTrend : d.monthlyTrend} darkMode={darkMode} />
          </motion.div>

          {/* Radar Chart */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
            style={cardStyle()}>
            <h3 style={{ fontFamily: '"Fredoka One"', fontSize: '1.2rem', color: tc, margin: '0 0 0.5rem', textAlign: 'center' }}>🧠 Skill Radar</h3>
            <RadarChart skills={d.skillRadar} darkMode={darkMode} />
          </motion.div>
        </div>

        {/* ═══ SECTION 3: TOP 5 PERFORMERS ═══ */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          style={{ ...cardStyle(), marginBottom: '2rem', position: 'relative', overflow: 'hidden' }}>
          {/* Sparkle bg */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, #d97706, #f59e0b, #fbbf24, #f59e0b, #d97706)', backgroundSize: '200% 100%', animation: 'shimmer 3s linear infinite' }} />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: '"Fredoka One"', fontSize: '1.5rem', color: tc, margin: 0 }}>🏆 Top 5 Performers</h3>
            <motion.button whileHover={{ scale: 1.05, boxShadow: '0 8px 25px rgba(217,119,6,0.3)' }} whileTap={{ scale: 0.95 }}
              onClick={() => { if (top5.length > 0) announceMut.mutate(top5.map(s => s._id)); }}
              disabled={announceMut.isLoading || top5.length === 0}
              style={{
                padding: '0.8rem 1.6rem', borderRadius: '14px', border: 'none',
                background: 'linear-gradient(135deg, #d97706, #f59e0b)', color: '#fff',
                fontSize: '1rem', fontWeight: 900, cursor: top5.length > 0 ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: announceMut.isLoading ? 0.6 : 1,
              }}>
              {announceMut.isLoading ? '📢 Announcing...' : '📢 Announce Top Performers'}
            </motion.button>
          </div>

          {top5.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: sc }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏅</div>
              <p style={{ fontWeight: 700 }}>No performance data yet. Students need to complete activities first!</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
              {top5.map((s, i) => (
                <motion.div key={s._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.1 }}
                  whileHover={{ y: -8, boxShadow: `0 20px 40px ${MEDAL_COLORS[i]}30` }}
                  style={{
                    background: darkMode ? `rgba(255,255,255,${i === 0 ? '0.06' : '0.03'})` : `rgba(255,255,255,${i === 0 ? '0.9' : '0.7'})`,
                    border: `2px solid ${i < 3 ? MEDAL_COLORS[i] + '40' : cardBorder}`,
                    borderRadius: '20px', padding: '1.5rem', textAlign: 'center', cursor: 'default',
                    position: 'relative', overflow: 'hidden', transition: 'all 0.4s cubic-bezier(0.34,1.56,0.64,1)',
                  }}>
                  {i === 0 && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, #f59e0b, #fbbf24, #f59e0b)', backgroundSize: '200%', animation: 'shimmer 2s linear infinite' }} />}
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{MEDAL[i]}</div>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', margin: '0 auto 0.8rem', background: s.photo ? 'none' : MEDAL_COLORS[i] + '22', border: `3px solid ${MEDAL_COLORS[i]}`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: 900, color: MEDAL_COLORS[i] }}>
                    {s.photo ? <img src={s.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : s.name[0]}
                  </div>
                  <div style={{ fontFamily: '"Fredoka One"', fontSize: '1.1rem', color: tc, marginBottom: '0.3rem' }}>{s.name}</div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 900, color: s.avgAccuracy >= 80 ? '#10b981' : s.avgAccuracy >= 50 ? '#f59e0b' : '#ef4444', background: (s.avgAccuracy >= 80 ? '#10b981' : s.avgAccuracy >= 50 ? '#f59e0b' : '#ef4444') + '15', borderRadius: '50px', padding: '0.2rem 0.6rem' }}>{s.avgAccuracy}%</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 900, color: '#fbbf24' }}>⭐{s.totalStars}</span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: sc, marginTop: '0.5rem', fontWeight: 800 }}>
                    Lv{s.level} • 🔥{s.streakDays}d • Score: {s.weightedScore}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* ═══ SECTION 4: STUDENT ROSTER ═══ */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          style={cardStyle()}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h3 style={{ fontFamily: '"Fredoka One"', fontSize: '1.5rem', color: tc, margin: 0 }}>👨‍🎓 Student Performance Roster</h3>
            {/* Search */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: darkMode ? 'rgba(255,255,255,.06)' : '#f8fafc', borderRadius: '14px', padding: '0.6rem 1rem', border: `1px solid ${cardBorder}`, minWidth: 260 }}>
              <span style={{ fontSize: '1.1rem' }}>🔍</span>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search student by name..."
                style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: tc, fontSize: '0.95rem', fontWeight: 700, fontFamily: '"Nunito", sans-serif' }} />
              {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', color: sc, cursor: 'pointer', fontSize: '1rem' }}>✕</button>}
            </div>
          </div>

          {/* Table Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 0.8fr', gap: '0.5rem', padding: '0.8rem 1rem', borderRadius: '14px', background: darkMode ? 'rgba(255,255,255,.04)' : '#f8fafc', marginBottom: '0.5rem' }}>
            {[
              { label: 'Student', field: 'name' },
              { label: 'Accuracy', field: 'avgAccuracy' },
              { label: 'Stars', field: 'totalStars' },
              { label: 'Level', field: 'level' },
              { label: 'Streak', field: 'streakDays' },
              { label: 'Score', field: 'weightedScore' },
              { label: 'Mood', field: null },
            ].map(col => (
              <button key={col.label} onClick={() => col.field && handleSort(col.field)}
                style={{
                  background: 'none', border: 'none', cursor: col.field ? 'pointer' : 'default', textAlign: 'left',
                  fontSize: '0.75rem', fontWeight: 900, color: sortBy === col.field ? '#d97706' : sc,
                  letterSpacing: '0.5px', textTransform: 'uppercase', fontFamily: '"Nunito"', padding: 0,
                  display: 'flex', alignItems: 'center', gap: '0.3rem',
                }}>
                {col.label} {sortBy === col.field && (sortDir === 'desc' ? '↓' : '↑')}
              </button>
            ))}
          </div>

          {/* Rows */}
          <AnimatePresence>
            {filteredStudents.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: sc }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🔍</div>
                <p style={{ fontWeight: 700 }}>No students match your search.</p>
              </div>
            ) : filteredStudents.map((s, i) => {
              const isExpanded = expandedStudent === s._id;
              const lc = LEVEL_COLORS[s.level] || '#d97706';
              return (
                <motion.div key={s._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  style={{ marginBottom: '0.3rem' }}>
                  {/* Row */}
                  <div onClick={() => setExpandedStudent(isExpanded ? null : s._id)}
                    style={{
                      display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 0.8fr', gap: '0.5rem',
                      padding: '1rem', borderRadius: '16px', cursor: 'pointer', alignItems: 'center',
                      background: isExpanded ? (darkMode ? 'rgba(217,119,6,.08)' : '#fffbeb') : 'transparent',
                      border: `1px solid ${isExpanded ? '#d9770630' : 'transparent'}`,
                      transition: 'all 0.3s',
                    }}
                    onMouseEnter={e => { if (!isExpanded) e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,.03)' : '#fafafa'; }}
                    onMouseLeave={e => { if (!isExpanded) e.currentTarget.style.background = 'transparent'; }}
                  >
                    {/* Name */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <div style={{ width: 38, height: 38, borderRadius: '50%', background: s.photo ? 'none' : lc + '22', border: `2px solid ${lc}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 900, color: lc, overflow: 'hidden', flexShrink: 0 }}>
                        {s.photo ? <img src={s.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : s.name[0]}
                      </div>
                      <div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 800, color: tc }}>{s.name}</div>
                        <div style={{ fontSize: '0.75rem', color: sc }}>{s.totalSessions} sessions</div>
                      </div>
                    </div>
                    {/* Accuracy */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div style={{ flex: 1, height: 6, background: darkMode ? 'rgba(255,255,255,.06)' : '#f1f5f9', borderRadius: 50 }}>
                        <div style={{ height: '100%', width: `${s.avgAccuracy}%`, background: s.avgAccuracy >= 80 ? '#10b981' : s.avgAccuracy >= 50 ? '#f59e0b' : '#ef4444', borderRadius: 50, transition: 'width 0.8s' }} />
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 900, color: s.avgAccuracy >= 80 ? '#10b981' : s.avgAccuracy >= 50 ? '#f59e0b' : '#ef4444', minWidth: 35 }}>{s.avgAccuracy}%</span>
                    </div>
                    {/* Stars */}
                    <div style={{ fontSize: '0.9rem', fontWeight: 900, color: '#fbbf24' }}>⭐ {s.totalStars}</div>
                    {/* Level */}
                    <span style={{ fontSize: '0.75rem', fontWeight: 900, background: lc + '15', color: lc, borderRadius: 50, padding: '0.3rem 0.8rem', display: 'inline-block' }}>Lv{s.level} {LEVEL_NAMES[s.level]}</span>
                    {/* Streak */}
                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: tc }}>🔥 {s.streakDays}d</div>
                    {/* Score */}
                    <div style={{ fontFamily: '"Plus Jakarta Sans"', fontSize: '1.1rem', fontWeight: 900, color: '#d97706' }}>{s.weightedScore}</div>
                    {/* Mood */}
                    <div style={{ fontSize: '1.3rem' }}>{s.mood ? MOOD_MAP[s.mood] || '😐' : '—'}</div>
                  </div>

                  {/* Expanded Drill-Down */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        style={{ overflow: 'hidden', borderRadius: '0 0 20px 20px', margin: '0 0.5rem 0.5rem', background: darkMode ? 'rgba(255,255,255,.02)' : '#fefce8', border: `1px solid ${darkMode ? 'rgba(255,255,255,.06)' : '#fef3c7'}`, padding: '1.5rem' }}>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem' }}>
                          {/* Recent Sessions */}
                          <div>
                            <h4 style={{ fontFamily: '"Fredoka One"', fontSize: '1rem', color: tc, margin: '0 0 0.8rem' }}>📋 Recent Sessions</h4>
                            {(s.recentSessions || []).length === 0 ? (
                              <p style={{ color: sc, fontSize: '0.85rem' }}>No sessions yet</p>
                            ) : (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                {s.recentSessions.slice(0, 6).map((sess, j) => (
                                  <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: '10px', background: darkMode ? 'rgba(255,255,255,.03)' : '#fff', border: `1px solid ${cardBorder}` }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: sess.accuracy >= 80 ? '#10b981' : sess.accuracy >= 50 ? '#f59e0b' : '#ef4444', background: (sess.accuracy >= 80 ? '#10b981' : sess.accuracy >= 50 ? '#f59e0b' : '#ef4444') + '15', borderRadius: '8px', padding: '0.15rem 0.5rem' }}>{sess.accuracy}%</span>
                                    <span style={{ flex: 1, fontSize: '0.8rem', fontWeight: 700, color: tc, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sess.activity}</span>
                                    <span style={{ fontSize: '0.7rem', color: sc }}>{'⭐'.repeat(sess.stars || 0)}</span>
                                  </div>
                                ))}
                                {s.recentSessions.length > 0 && (
                                  <div style={{ marginTop: '0.3rem' }}>
                                    <Sparkline data={s.recentSessions.map(x => x.accuracy).reverse()} color="#d97706" />
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Badges */}
                          <div>
                            <h4 style={{ fontFamily: '"Fredoka One"', fontSize: '1rem', color: tc, margin: '0 0 0.8rem' }}>🏅 Badges ({s.badges?.length || 0})</h4>
                            {(s.badges || []).length === 0 ? (
                              <p style={{ color: sc, fontSize: '0.85rem' }}>No badges earned yet</p>
                            ) : (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                {s.badges.map((b, j) => (
                                  <div key={j} style={{ padding: '0.4rem 0.8rem', borderRadius: '12px', background: '#f59e0b15', border: '1px solid #f59e0b30', fontSize: '0.8rem', fontWeight: 800, color: '#f59e0b' }}>
                                    🎖️ {b.name}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Level & Stats */}
                          <div>
                            <h4 style={{ fontFamily: '"Fredoka One"', fontSize: '1rem', color: tc, margin: '0 0 0.8rem' }}>📊 Stats Summary</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                              {[
                                { l: 'Level', v: `Lv${s.level} ${s.levelName}`, c: lc },
                                { l: 'Accuracy', v: `${s.avgAccuracy}%`, c: '#10b981' },
                                { l: 'Stars', v: s.totalStars, c: '#fbbf24' },
                                { l: 'Badges', v: s.totalBadges, c: '#7c3aed' },
                                { l: 'Streak', v: `${s.streakDays}d`, c: '#ef4444' },
                                { l: 'Best', v: `${s.bestStreak}d`, c: '#d97706' },
                              ].map((stat, j) => (
                                <div key={j} style={{ background: darkMode ? 'rgba(255,255,255,.03)' : '#fff', border: `1px solid ${cardBorder}`, borderRadius: '12px', padding: '0.6rem', textAlign: 'center' }}>
                                  <div style={{ fontSize: '0.65rem', fontWeight: 900, color: sc, letterSpacing: '0.5px', textTransform: 'uppercase' }}>{stat.l}</div>
                                  <div style={{ fontSize: '1rem', fontWeight: 900, color: stat.c }}>{stat.v}</div>
                                </div>
                              ))}
                            </div>
                            {s.diagnosis?.length > 0 && (
                              <div style={{ marginTop: '0.8rem' }}>
                                <div style={{ fontSize: '0.7rem', fontWeight: 900, color: sc, marginBottom: '0.3rem' }}>DIAGNOSIS</div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                                  {s.diagnosis.map((d, j) => (
                                    <span key={j} style={{ fontSize: '0.75rem', fontWeight: 700, background: '#3b82f615', color: '#3b82f6', borderRadius: '8px', padding: '0.2rem 0.5rem' }}>{d}</span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      <style>{`
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
      `}</style>
    </div>
  );
}
