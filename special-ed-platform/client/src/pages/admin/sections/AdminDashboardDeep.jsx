import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDashboardStats, getCognitiveAnalytics, getPlatformUsage } from '../../../services/adminService';

/* ── Canvas Area Chart ── */
function AreaChart({ data, color, darkMode, height = 140 }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c || !data.length) return;
    const ctx = c.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const W = c.parentElement.offsetWidth || 400;
    c.width = W * dpr; c.height = height * dpr;
    c.style.width = W + 'px'; c.style.height = height + 'px';
    ctx.scale(dpr, dpr);
    const max = Math.max(...data.map(d => d.sessions), 1) * 1.2;
    const pad = { t: 10, b: 30, l: 8, r: 8 };
    const plotW = W - pad.l - pad.r, plotH = height - pad.t - pad.b;
    const pts = data.map((d, i) => ({
      x: pad.l + (i / (data.length - 1 || 1)) * plotW,
      y: pad.t + plotH - (d.sessions / max) * plotH
    }));
    // gradient fill
    const grad = ctx.createLinearGradient(0, pad.t, 0, height);
    grad.addColorStop(0, color + '30'); grad.addColorStop(1, color + '02');
    ctx.beginPath(); ctx.moveTo(pts[0].x, height - pad.b);
    pts.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[pts.length - 1].x, height - pad.b); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
    // line
    ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
    // dots
    pts.forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = darkMode ? '#111' : '#fff'; ctx.lineWidth = 2; ctx.stroke(); });
    // labels
    ctx.font = '600 9px Nunito,sans-serif'; ctx.fillStyle = darkMode ? 'rgba(255,255,255,.35)' : '#94a3b8'; ctx.textAlign = 'center';
    data.forEach((d, i) => { const x = pad.l + (i / (data.length - 1 || 1)) * plotW; ctx.fillText(d.label || '', x, height - 8); });
  }, [data, color, darkMode, height]);
  return <canvas ref={ref} style={{ display: 'block', width: '100%' }} />;
}

/* ── Horizontal Bar ── */
function HBar({ label, value, max, color, darkMode, icon }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: darkMode ? '#fff' : '#1e293b' }}>{icon} {label}</span>
        <span style={{ fontSize: 11, fontWeight: 800, color }}>{value} sessions · {pct}%</span>
      </div>
      <div style={{ height: 10, borderRadius: 6, background: darkMode ? 'rgba(255,255,255,.06)' : '#f1f5f9', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', borderRadius: 6, background: `linear-gradient(90deg, ${color}, ${color}aa)`, transition: 'width 1s cubic-bezier(.4,0,.2,1)' }} />
      </div>
    </div>
  );
}

/* ── Radial Progress ── */
function RadialProgress({ value, label, color, size = 90, darkMode }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    c.width = size * dpr; c.height = size * dpr;
    c.style.width = size + 'px'; c.style.height = size + 'px';
    ctx.scale(dpr, dpr);
    const cx = size / 2, cy = size / 2, r = size / 2 - 10, lw = 8;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = darkMode ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)'; ctx.lineWidth = lw; ctx.stroke();
    const pct = Math.min(value, 100) / 100;
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
    ctx.fillStyle = darkMode ? '#fff' : '#1e293b';
    ctx.font = `bold ${size * 0.22}px 'Plus Jakarta Sans',sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(value)}%`, cx, cy - 4);
    ctx.font = `700 ${size * 0.1}px Nunito,sans-serif`;
    ctx.fillStyle = darkMode ? 'rgba(255,255,255,.4)' : '#94a3b8';
    ctx.fillText(label, cx, cy + 12);
  }, [value, color, size, darkMode, label]);
  return <canvas ref={ref} />;
}

const SKILL_COLORS = ['#3b82f6', '#7c3aed', '#10b981', '#f59e0b', '#ec4899', '#0ea5e9', '#ef4444', '#84cc16'];
const SKILL_ICONS = { memory: '🧠', pattern: '🔢', matching: '🔗', sorting: '📊', puzzle: '🧩', wordPuzzle: '📝', spatialVisual: '👁️', colorRecognition: '🎨', fineMotor: '✋', pictureReasoning: '🖼️', findDifference: '🔍' };

export default function AdminDashboardDeep({ cfg, darkMode }) {
  const [hovCard, setHovCard] = useState(null);
  const D = darkMode;
  const tc = D ? '#fff' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.5)' : '#64748b';
  const cardBg = D ? 'rgba(255,255,255,.035)' : '#fff';
  const cardBr = D ? 'rgba(255,255,255,.07)' : '#e2e8f0';

  const { data: statsRes, isLoading: l1 } = useQuery({ refetchInterval: 1000,  queryKey: ['adminDashboardStats'], queryFn: getDashboardStats });
  const { data: cogRes, isLoading: l2 } = useQuery({ refetchInterval: 1000,  queryKey: ['adminCognitive'], queryFn: getCognitiveAnalytics });
  const { data: usageRes, isLoading: l3 } = useQuery({ refetchInterval: 1000,  queryKey: ['adminUsage'], queryFn: getPlatformUsage });

  const isLoading = l1 || l2 || l3;

  const st = statsRes?.data || { totalUsers: 0, students: 0, teachers: 0, parents: 0, admins: 0, activeToday: 0, activeWeek: 0, activeMonth: 0, totalActivities: 0, approvedActivities: 0, pendingActivities: 0, totalWorksheets: 0, avgAccuracy: 0 };
  const skills = cogRes?.data?.skills || [];
  const usageDays = (usageRes?.data?.usage || []).map(u => ({ label: `${u._id.d}/${u._id.m}`, sessions: u.sessions }));

  const totalSessions = skills.reduce((s, sk) => s + sk.sessions, 0) || 0;
  const overallAvgAcc = skills.length ? Math.round(skills.reduce((s, sk) => s + sk.avgAccuracy, 0) / skills.length) : 0;

  // Engagement rate = activeMonth / totalStudents
  const engRate = st.students ? Math.min(Math.round((st.activeMonth / st.students) * 100), 100) : 0;
  // Approval rate
  const approvalRate = st.totalActivities ? Math.round((st.approvedActivities / st.totalActivities) * 100) : 0;

  if (isLoading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80, gap: 12 }}>
      <div style={{ width: 28, height: 28, border: `3px solid ${cfg.color}33`, borderTopColor: cfg.color, borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
      <span style={{ color: sc, fontWeight: 700 }}>Crunching analytics data...</span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ animation: 'cardIn .4s ease' }}>
      {/* ═══ TOP: Radial KPIs ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          ['Accuracy', overallAvgAcc, '#3b82f6', '🎯 Avg accuracy across all cognitive sessions'],
          ['Engagement', engRate, '#10b981', `🔥 ${st.activeMonth} active sessions this month`],
          ['Approval', approvalRate, '#f59e0b', `✅ ${st.approvedActivities} of ${st.totalActivities} approved`],
          ['Completion', totalSessions > 0 ? Math.min(Math.round((totalSessions / Math.max(st.students, 1)) * 10), 100) : 0, '#8b5cf6', `📊 ${totalSessions} total sessions logged`],
        ].map(([lbl, val, col, desc], i) => (
          <div key={lbl} onMouseEnter={() => setHovCard(lbl)} onMouseLeave={() => setHovCard(null)}
            style={{
              background: hovCard === lbl ? (D ? 'rgba(255,255,255,.06)' : '#fff') : cardBg,
              border: `1.5px solid ${hovCard === lbl ? col + '44' : cardBr}`, borderRadius: 20,
              padding: '20px', textAlign: 'center', transition: 'all .35s cubic-bezier(.4,0,.2,1)',
              transform: hovCard === lbl ? 'translateY(-4px)' : 'none',
              boxShadow: hovCard === lbl ? `0 16px 40px ${col}18` : '0 2px 8px rgba(0,0,0,.03)',
              animation: `cardIn .4s ease ${i * 60}ms both`,
            }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
              <RadialProgress value={val} label={lbl.toUpperCase()} color={col} size={100} darkMode={D} />
            </div>
            <div style={{ fontSize: 11, color: sc, fontWeight: 600 }}>{desc}</div>
          </div>
        ))}
      </div>

      {/* ═══ MIDDLE: Platform Usage Chart + Cognitive Skills ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* Usage Area Chart */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .15s both' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: tc, margin: 0, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>📈 Platform Usage (14 Days)</h3>
            <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 10px', borderRadius: 8, background: '#3b82f615', color: '#3b82f6' }}>{usageDays.reduce((s, d) => s + d.sessions, 0)} sessions</span>
          </div>
          {usageDays.length > 0 ? (
            <AreaChart data={usageDays} color="#3b82f6" darkMode={D} height={160} />
          ) : (
            <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: sc, fontSize: 13 }}>
              <div style={{ textAlign: 'center' }}><div style={{ fontSize: 36, marginBottom: 8 }}>📊</div>No usage data yet. Sessions will appear here as students complete activities.</div>
            </div>
          )}
        </div>

        {/* Cognitive Skills Breakdown */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .2s both' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>🧠 Cognitive Skills Practiced</h3>
          {skills.length > 0 ? (
            <div style={{ maxHeight: 210, overflowY: 'auto', paddingRight: 4 }}>
              {skills.map((sk, i) => (
                <HBar key={sk._id || i} label={sk._id || 'Unknown'} value={sk.sessions} max={totalSessions}
                  color={SKILL_COLORS[i % SKILL_COLORS.length]} darkMode={D}
                  icon={SKILL_ICONS[sk._id] || '🧩'} />
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '30px 0', color: sc, fontSize: 13 }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>🧠</div>No cognitive data yet
            </div>
          )}
        </div>
      </div>

      {/* ═══ BOTTOM: Activity Breakdown + Content Summary ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Activity Health */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .25s both' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>🎮 Activity Health</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
            {[
              ['Total', st.totalActivities, '#3b82f6', '🎮'],
              ['Approved', st.approvedActivities, '#10b981', '✅'],
              ['Pending', st.pendingActivities, '#f59e0b', '⏳'],
            ].map(([l, v, c, ico]) => (
              <div key={l} style={{ background: c + '0a', border: `1px solid ${c}20`, borderRadius: 14, padding: '14px', textAlign: 'center', transition: 'all .25s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                <div style={{ fontSize: 20 }}>{ico}</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: c, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{v}</div>
                <div style={{ fontSize: 10, fontWeight: 700, color: sc }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: sc, marginBottom: 4 }}>
              <span>Approval Rate</span><span style={{ color: '#10b981' }}>{approvalRate}%</span>
            </div>
            <div style={{ height: 8, borderRadius: 4, background: D ? 'rgba(255,255,255,.06)' : '#f1f5f9', overflow: 'hidden' }}>
              <div style={{ display: 'flex', height: '100%' }}>
                <div style={{ width: `${approvalRate}%`, background: '#10b981', borderRadius: 4, transition: 'width 1s ease' }} />
                <div style={{ width: `${100 - approvalRate}%`, background: '#f59e0b44', transition: 'width 1s ease' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Platform Summary */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .3s both' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>🏫 Platform Summary</h3>
          {[
            ['👥', 'Total Users Registered', st.totalUsers, '#3b82f6'],
            ['🎒', 'Students Enrolled', st.students, '#7c3aed'],
            ['📚', 'Teachers Active', st.teachers, '#d97706'],
            ['👨‍👩‍👧', 'Parents Connected', st.parents, '#0891b2'],
            ['🔥', 'Active This Week', st.activeWeek, '#f59e0b'],
            ['📄', 'Worksheets Available', st.totalWorksheets, '#8b5cf6'],
            ['🧠', 'Cognitive Skills Tracked', skills.length, '#ec4899'],
            ['📊', 'Total Sessions Logged', totalSessions, '#10b981'],
          ].map(([ico, lbl, val, col], i) => (
            <div key={lbl} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '7px 10px',
              borderRadius: 10, marginBottom: 3, transition: 'all .2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = col + '0a'; e.currentTarget.style.transform = 'translateX(4px)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'none'; }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: col + '12', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>{ico}</div>
              <div style={{ flex: 1, fontSize: 12, fontWeight: 700, color: tc }}>{lbl}</div>
              <div style={{ fontSize: 14, fontWeight: 900, color: col, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{val}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
