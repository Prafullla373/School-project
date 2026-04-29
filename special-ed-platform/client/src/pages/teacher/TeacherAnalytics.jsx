import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getPerformanceAnalytics } from '../../services/teacherService';
import { motion, AnimatePresence } from 'framer-motion';
import { onProgressUpdated } from '../../services/notificationSocket.js';

/* ═══════════════════════════════════════════════════════
   REUSABLE SVG COMPONENTS
═══════════════════════════════════════════════════════ */

/* Animated Bar Chart */
function BarChart({ data, labelKey, valueKey, color = '#6366f1', maxH = 160 }) {
  if (!data || data.length === 0) return null;
  const maxVal = Math.max(...data.map(d => d[valueKey] || 0), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: maxH, padding: '0 4px' }}>
      {data.map((d, i) => {
        const pct = ((d[valueKey] || 0) / maxVal) * 100;
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 10, fontWeight: 900, color }}>{d[valueKey] || 0}{valueKey === 'avg' ? '%' : ''}</span>
            <motion.div
              initial={{ height: 0 }} animate={{ height: `${Math.max(pct, 5)}%` }}
              transition={{ delay: i * 0.05, duration: 0.6, ease: 'easeOut' }}
              style={{ width: '100%', background: `linear-gradient(180deg, ${color}, ${color}88)`, borderRadius: '6px 6px 0 0', minHeight: 4 }}
            />
            <span style={{ fontSize: 8, fontWeight: 800, color: 'rgba(255,255,255,.35)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 50, textAlign: 'center' }}>
              {(d[labelKey] || '').toString().slice(0, 8)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* Horizontal Progress Bar */
function HBar({ label, value, max = 100, color = '#6366f1' }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, fontWeight: 800, color: '#e8e8f8' }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 900, color }}>{value}{typeof value === 'number' && max === 100 ? '%' : ''}</span>
      </div>
      <div style={{ height: 8, background: 'rgba(255,255,255,.06)', borderRadius: 50, overflow: 'hidden' }}>
        <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(pct, 100)}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ height: '100%', background: `linear-gradient(90deg, ${color}, ${color}cc)`, borderRadius: 50, boxShadow: `0 0 10px ${color}40` }}
        />
      </div>
    </div>
  );
}

/* Donut Chart */
function DonutChart({ data, size = 150 }) {
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#8b5cf6', '#84cc16'];
  let cum = 0;
  return (
    <svg width={size} height={size} viewBox="0 0 42 42" style={{ display: 'block', margin: '0 auto' }}>
      <circle cx="21" cy="21" r="15.9155" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="4.5" />
      {data.map((d, i) => {
        const pct = (d.count / total) * 100;
        const off = 100 - cum + 25;
        cum += pct;
        return <circle key={i} cx="21" cy="21" r="15.9155" fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="4.5"
          strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={off} strokeLinecap="round"
          style={{ transition: 'all .8s ease' }} />;
      })}
      <text x="21" y="20" textAnchor="middle" fill="#e8e8f8" fontSize="7" fontWeight="900">{total}</text>
      <text x="21" y="26" textAnchor="middle" fill="rgba(255,255,255,.35)" fontSize="2.8">total</text>
    </svg>
  );
}

/* Area Sparkline Chart */
function AreaChart({ data, height = 120, color = '#6366f1' }) {
  if (!data || data.length < 2) return <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,.3)', fontSize: 13 }}>Not enough data</div>;
  const w = 500, h = height, pad = 20;
  const maxVal = Math.max(...data.map(d => d.avg || 0), 1);
  const pts = data.map((d, i) => ({
    x: pad + (i / (data.length - 1)) * (w - pad * 2),
    y: pad + (1 - (d.avg || 0) / maxVal) * (h - pad * 2),
    ...d,
  }));
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const area = `${line} L${pts[pts.length - 1].x},${h - pad} L${pts[0].x},${h - pad} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto' }}>
      <defs>
        <linearGradient id={`agrad-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {[0, 25, 50, 75, 100].map(v => {
        const y = pad + (1 - v / maxVal) * (h - pad * 2);
        return y >= pad && y <= h - pad ? <line key={v} x1={pad} y1={y} x2={w - pad} y2={y} stroke="rgba(255,255,255,.06)" strokeDasharray="3" /> : null;
      })}
      <path d={area} fill={`url(#agrad-${color.replace('#','')})`}><animate attributeName="opacity" from="0" to="1" dur="0.6s" fill="freeze" /></path>
      <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3.5" fill={color} stroke="#161622" strokeWidth="2">
          <animate attributeName="r" from="0" to="3.5" dur="0.3s" begin={`${0.3 + i * 0.04}s`} fill="freeze" />
        </circle>
      ))}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN ANALYTICS COMPONENT
═══════════════════════════════════════════════════════ */
export default function TeacherAnalytics() {
  const qc = useQueryClient();
  const [trendTab, setTrendTab] = useState('weekly');
  const [compMetric, setCompMetric] = useState('avgAccuracy');
  const [hovRow, setHovRow] = useState(null);

  const { data: res, isLoading } = useQuery({ refetchInterval: 30000, 
    queryKey: ['teacherPerformanceAnalytics'],
    queryFn: getPerformanceAnalytics,
    staleTime: 60000,
  });

  React.useEffect(() => {
    const unsub = onProgressUpdated(() => {
      qc.invalidateQueries({ queryKey: ['teacherPerformanceAnalytics'], refetchType: 'active' });
      qc.invalidateQueries({ queryKey: ['teacherDashAnalytics'], refetchType: 'active' });
      qc.invalidateQueries({ queryKey: ['teacherCognitiveMap'], refetchType: 'active' });
    });
    return () => {
      unsub();
    };
  }, [qc]);

  const d = res?.data || {};
  const cs = d.classStats || {};
  const students = d.students || [];
  const skills = d.skillRadar || [];
  const diagDist = d.diagnosisDistribution || [];

  // Weak areas: bottom 3 skills
  const weakAreas = useMemo(() => {
    if (!skills.length) return [];
    return [...skills].sort((a, b) => a.avg - b.avg).slice(0, 3);
  }, [skills]);

  // Strong areas: top 3 skills
  const strongAreas = useMemo(() => {
    if (!skills.length) return [];
    return [...skills].sort((a, b) => b.avg - a.avg).slice(0, 3);
  }, [skills]);

  // Student comparison data sorted by chosen metric
  const compared = useMemo(() => {
    return [...students].sort((a, b) => (b[compMetric] || 0) - (a[compMetric] || 0));
  }, [students, compMetric]);

  // Level distribution
  const levelDist = useMemo(() => {
    const map = {};
    students.forEach(s => {
      const k = `Lv${s.level}`;
      map[k] = (map[k] || 0) + 1;
    });
    return Object.entries(map).map(([k, v]) => ({ level: k, count: v }));
  }, [students]);

  // Accuracy distribution buckets
  const accBuckets = useMemo(() => {
    const buckets = [
      { label: '0-20%', min: 0, max: 20, count: 0, color: '#ef4444' },
      { label: '21-40%', min: 21, max: 40, count: 0, color: '#f59e0b' },
      { label: '41-60%', min: 41, max: 60, count: 0, color: '#eab308' },
      { label: '61-80%', min: 61, max: 80, count: 0, color: '#10b981' },
      { label: '81-100%', min: 81, max: 100, count: 0, color: '#6366f1' },
    ];
    students.forEach(s => {
      const b = buckets.find(bk => s.avgAccuracy >= bk.min && s.avgAccuracy <= bk.max);
      if (b) b.count++;
    });
    return buckets;
  }, [students]);

  const CARD = {
    background: '#161622', border: '1px solid #1e1e2e', borderRadius: 24, padding: '1.5rem',
    transition: 'all 0.4s cubic-bezier(0.34,1.56,0.64,1)',
  };

  const LEVEL_COLORS = { 1: '#3b82f6', 2: '#10b981', 3: '#f59e0b', 4: '#ef4444', 5: '#7c3aed' };
  const COMP_METRICS = [
    { key: 'avgAccuracy', label: 'Accuracy', suffix: '%' },
    { key: 'totalStars', label: 'Stars', suffix: '' },
    { key: 'totalSessions', label: 'Sessions', suffix: '' },
    { key: 'streakDays', label: 'Streak', suffix: 'd' },
    { key: 'weightedScore', label: 'Score', suffix: '' },
  ];

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '8rem 2rem' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
          style={{ fontSize: '3rem', display: 'inline-block' }}>📈</motion.div>
        <h3 style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', color: '#e8e8f8', marginTop: '1rem' }}>Analyzing Data...</h3>
        <p style={{ color: '#6b7280' }}>Computing trends and insights</p>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", position: 'relative' }}>
      {/* Ambient */}
      <div style={{ position: 'absolute', top: -60, left: '30%', width: 500, height: 350, background: 'radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)', filter: 'blur(50px)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
          <div style={{ width: 52, height: 52, borderRadius: 18, background: '#6366f118', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, boxShadow: '0 4px 14px rgba(99,102,241,0.2)' }}>📈</div>
          <div>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 24, fontWeight: 800, color: '#e8e8f8', margin: 0 }}>Analytics Dashboard</h2>
            <p style={{ fontSize: 13, color: '#6b7280', margin: 0, fontWeight: 600 }}>Deep insights — trends, distributions, comparisons & weak areas</p>
          </div>
        </div>

        {/* ═══ ROW 1: Trend Charts ═══ */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ ...CARD, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 16, fontWeight: 800, color: '#e8e8f8', margin: 0 }}>📈 Accuracy Trend</h3>
            <div style={{ display: 'flex', gap: 6 }}>
              {['weekly', 'monthly'].map(t => (
                <button key={t} onClick={() => setTrendTab(t)} style={{
                  padding: '6px 16px', borderRadius: 50, border: 'none', fontSize: 12, fontWeight: 800, cursor: 'pointer',
                  background: trendTab === t ? '#6366f1' : 'rgba(255,255,255,.06)', color: trendTab === t ? '#fff' : '#6b7280',
                  transition: 'all 0.2s', boxShadow: trendTab === t ? '0 4px 12px rgba(99,102,241,0.3)' : 'none',
                }}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
              ))}
            </div>
          </div>
          <AreaChart data={trendTab === 'weekly' ? d.weeklyTrend : d.monthlyTrend} color="#6366f1" />
        </motion.div>

        {/* ═══ ROW 2: Skill Breakdown + Accuracy Distribution + Level Dist ═══ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 260px', gap: 16, marginBottom: 20 }}>
          {/* Skill Breakdown */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            style={CARD}>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 14, fontWeight: 800, color: '#6366f1', letterSpacing: 0.5, margin: '0 0 16px' }}>🧠 Skill Performance</h3>
            {skills.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 30, color: '#6b7280' }}>No skill data yet</div>
            ) : (
              skills.map((sk, i) => (
                <HBar key={i} label={sk.skill || 'Other'} value={sk.avg} color={sk.avg >= 70 ? '#10b981' : sk.avg >= 50 ? '#f59e0b' : '#ef4444'} />
              ))
            )}
          </motion.div>

          {/* Accuracy Distribution */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            style={CARD}>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 14, fontWeight: 800, color: '#10b981', letterSpacing: 0.5, margin: '0 0 16px' }}>📊 Accuracy Distribution</h3>
            <BarChart data={accBuckets} labelKey="label" valueKey="count" color="#10b981" maxH={120} />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
              {accBuckets.map((b, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: b.color }} />
                  <span style={{ fontSize: 10, color: '#6b7280', fontWeight: 700 }}>{b.label}: {b.count}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Level & Diagnosis */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Level Distribution */}
            <div style={CARD}>
              <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 13, fontWeight: 800, color: '#f59e0b', letterSpacing: 0.5, margin: '0 0 12px' }}>⭐ Level Breakdown</h3>
              <div style={{ display: 'flex', gap: 6 }}>
                {levelDist.map((l, i) => {
                  const maxC = Math.max(...levelDist.map(x => x.count), 1);
                  return (
                    <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                      <div style={{ height: 60, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                        <motion.div initial={{ height: 0 }} animate={{ height: `${Math.max((l.count / maxC) * 100, 15)}%` }}
                          transition={{ delay: 0.3 + i * 0.1 }}
                          style={{ width: '70%', background: LEVEL_COLORS[parseInt(l.level.replace('Lv', '')) || 1] || '#6366f1', borderRadius: '4px 4px 0 0' }}
                        />
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 900, color: LEVEL_COLORS[parseInt(l.level.replace('Lv', '')) || 1] || '#6366f1', marginTop: 4 }}>{l.level}</div>
                      <div style={{ fontSize: 10, color: '#6b7280' }}>{l.count}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Diagnosis Distribution */}
            {diagDist.length > 0 && (
              <div style={CARD}>
                <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 13, fontWeight: 800, color: '#ec4899', letterSpacing: 0.5, margin: '0 0 10px' }}>🏥 Diagnosis</h3>
                <DonutChart data={diagDist} size={100} />
                <div style={{ marginTop: 8 }}>
                  {diagDist.map((dd, i) => {
                    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4'];
                    return (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                        <span style={{ fontSize: 10, color: '#9ca3af', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{dd.diagnosis}</span>
                        <span style={{ fontSize: 10, fontWeight: 900, color: '#e8e8f8' }}>{dd.count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* ═══ ROW 3: Strong & Weak Areas ═══ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
          {/* Strong Areas */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}
            style={CARD}>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 14, fontWeight: 800, color: '#10b981', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              💪 Strong Areas <span style={{ fontSize: 10, background: '#10b98120', color: '#10b981', borderRadius: 50, padding: '3px 10px', fontWeight: 900 }}>Top performing</span>
            </h3>
            {strongAreas.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 20, color: '#6b7280' }}>No data yet</div>
            ) : strongAreas.map((sk, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px', borderRadius: 14, background: '#10b98108', border: '1px solid #10b98118', marginBottom: 8 }}>
                <div style={{ width: 42, height: 42, borderRadius: 14, background: '#10b98118', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                  {['🥇', '🥈', '🥉'][i]}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#e8e8f8' }}>{sk.skill || 'Other'}</div>
                  <div style={{ fontSize: 11, color: '#6b7280' }}>{sk.count} sessions practiced</div>
                </div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#10b981' }}>{sk.avg}%</div>
              </div>
            ))}
          </motion.div>

          {/* Weak Areas */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            style={CARD}>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 14, fontWeight: 800, color: '#ef4444', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              ⚠️ Weak Areas <span style={{ fontSize: 10, background: '#ef444420', color: '#ef4444', borderRadius: 50, padding: '3px 10px', fontWeight: 900 }}>Needs attention</span>
            </h3>
            {weakAreas.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 20, color: '#6b7280' }}>No data yet</div>
            ) : weakAreas.map((sk, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px', borderRadius: 14, background: '#ef444408', border: '1px solid #ef444418', marginBottom: 8 }}>
                <div style={{ width: 42, height: 42, borderRadius: 14, background: '#ef444418', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                  {['🔴', '🟠', '🟡'][i]}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#e8e8f8' }}>{sk.skill || 'Other'}</div>
                  <div style={{ fontSize: 11, color: '#6b7280' }}>{sk.count} sessions • Below class avg</div>
                </div>
                <div style={{ fontSize: 18, fontWeight: 900, color: sk.avg >= 50 ? '#f59e0b' : '#ef4444' }}>{sk.avg}%</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* ═══ ROW 4: Student Comparison ═══ */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          style={CARD}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 15, fontWeight: 800, color: '#e8e8f8', margin: 0 }}>👩‍🎓 Student Comparison</h3>
            {/* Metric selector */}
            <div style={{ display: 'flex', gap: 6 }}>
              {COMP_METRICS.map(m => (
                <button key={m.key} onClick={() => setCompMetric(m.key)} style={{
                  padding: '5px 12px', borderRadius: 50, border: 'none', fontSize: 11, fontWeight: 800, cursor: 'pointer',
                  background: compMetric === m.key ? '#6366f1' : 'rgba(255,255,255,.06)', color: compMetric === m.key ? '#fff' : '#6b7280',
                  transition: 'all 0.2s',
                }}>{m.label}</button>
              ))}
            </div>
          </div>

          {compared.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: '#6b7280' }}>No students enrolled yet</div>
          ) : (
            <div style={{ maxHeight: 440, overflowY: 'auto', scrollbarWidth: 'thin' }}>
              {compared.map((s, i) => {
                const cm = COMP_METRICS.find(m => m.key === compMetric);
                const val = s[compMetric] || 0;
                const maxVal = Math.max(...compared.map(x => x[compMetric] || 0), 1);
                const pct = (val / maxVal) * 100;
                const lc = LEVEL_COLORS[s.level] || '#6366f1';
                const isHov = hovRow === s._id;

                return (
                  <motion.div key={s._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    onMouseEnter={() => setHovRow(s._id)} onMouseLeave={() => setHovRow(null)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 14, marginBottom: 4,
                      background: isHov ? 'rgba(255,255,255,.04)' : 'transparent', transition: 'all 0.2s', cursor: 'default',
                    }}>
                    {/* Rank */}
                    <div style={{ width: 26, textAlign: 'center', fontSize: 12, fontWeight: 900, color: i < 3 ? '#f59e0b' : '#6b7280' }}>
                      {i < 3 ? ['🥇', '🥈', '🥉'][i] : `#${i + 1}`}
                    </div>
                    {/* Avatar */}
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: s.photo ? 'none' : lc + '22', border: `2px solid ${lc}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 900, color: lc, overflow: 'hidden', flexShrink: 0 }}>
                      {s.photo ? <img src={s.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : s.name[0]}
                    </div>
                    {/* Name */}
                    <div style={{ width: 120, flexShrink: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#e8e8f8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</div>
                      <div style={{ fontSize: 10, color: '#6b7280' }}>Lv{s.level}</div>
                    </div>
                    {/* Bar */}
                    <div style={{ flex: 1, height: 10, background: 'rgba(255,255,255,.04)', borderRadius: 50, overflow: 'hidden' }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                        transition={{ delay: i * 0.02, duration: 0.6 }}
                        style={{ height: '100%', background: `linear-gradient(90deg, ${lc}, ${lc}aa)`, borderRadius: 50, boxShadow: isHov ? `0 0 12px ${lc}40` : 'none' }}
                      />
                    </div>
                    {/* Value */}
                    <div style={{ width: 60, textAlign: 'right', fontSize: 14, fontWeight: 900, color: lc }}>
                      {val}{cm?.suffix || ''}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* ═══ ROW 5: Quick Stats Footer ═══ */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 20 }}>
          {[
            { icon: '📊', label: 'Avg Accuracy', value: `${cs.avgAccuracy || 0}%`, color: '#6366f1' },
            { icon: '🎯', label: 'Completion', value: `${cs.avgCompletion || 0}%`, color: '#10b981' },
            { icon: '⭐', label: 'Stars Earned', value: cs.totalStarsEarned || 0, color: '#f59e0b' },
            { icon: '🔥', label: 'Best Streak', value: `${cs.bestClassStreak || 0}d`, color: '#ef4444' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.08 }}
              whileHover={{ y: -4, boxShadow: `0 12px 30px ${s.color}20` }}
              style={{ ...CARD, textAlign: 'center', cursor: 'default' }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{s.icon}</div>
              <div style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 22, fontWeight: 900, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 10, fontWeight: 800, color: '#6b7280', letterSpacing: 0.5, marginTop: 4 }}>{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
