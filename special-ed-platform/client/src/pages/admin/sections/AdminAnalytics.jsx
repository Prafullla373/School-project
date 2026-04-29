import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getCognitiveAnalytics, getPlatformUsage, getDashboardStats, getReports } from '../../../services/adminService';

/* ── Canvas Line Chart ── */
function LineChart({ data, color, darkMode, height = 180 }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c || !data.length) return;
    const ctx = c.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const W = c.parentElement.offsetWidth || 500;
    c.width = W * dpr; c.height = height * dpr;
    c.style.width = W + 'px'; c.style.height = height + 'px';
    ctx.scale(dpr, dpr);
    const max = Math.max(...data.map(d => d.val), 1) * 1.2;
    const pad = { t: 16, b: 32, l: 40, r: 12 };
    const pW = W - pad.l - pad.r, pH = height - pad.t - pad.b;
    // grid
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (pH / 4) * i;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y);
      ctx.strokeStyle = darkMode ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = darkMode ? 'rgba(255,255,255,.25)' : '#94a3b8';
      ctx.font = '600 9px Nunito,sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(Math.round(max - (max / 4) * i), pad.l - 6, y);
    }
    const pts = data.map((d, i) => ({ x: pad.l + (i / (data.length - 1 || 1)) * pW, y: pad.t + pH - (d.val / max) * pH }));
    // fill
    const grad = ctx.createLinearGradient(0, pad.t, 0, height);
    grad.addColorStop(0, color + '25'); grad.addColorStop(1, color + '02');
    ctx.beginPath(); ctx.moveTo(pts[0].x, height - pad.b);
    pts.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[pts.length - 1].x, height - pad.b); ctx.closePath(); ctx.fillStyle = grad; ctx.fill();
    // line
    ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
    // dots + labels
    ctx.font = '600 8px Nunito,sans-serif'; ctx.textAlign = 'center';
    pts.forEach((p, i) => {
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = darkMode ? '#111' : '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = darkMode ? 'rgba(255,255,255,.35)' : '#94a3b8';
      ctx.fillText(data[i].label || '', p.x, height - 10);
    });
  }, [data, color, darkMode, height]);
  return <canvas ref={ref} style={{ display: 'block', width: '100%' }} />;
}

/* ── Radar Chart ── */
function RadarChart({ skills, darkMode, size = 220 }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c || !skills.length) return;
    const ctx = c.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    c.width = size * dpr; c.height = size * dpr;
    c.style.width = size + 'px'; c.style.height = size + 'px';
    ctx.scale(dpr, dpr);
    const cx = size / 2, cy = size / 2, r = size / 2 - 30;
    const n = skills.length;
    const max = Math.max(...skills.map(s => s.avgAccuracy), 1);
    // rings
    [0.25, 0.5, 0.75, 1].forEach(f => {
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const ang = (Math.PI * 2 / n) * i - Math.PI / 2;
        const x = cx + Math.cos(ang) * r * f, y = cy + Math.sin(ang) * r * f;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.strokeStyle = darkMode ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)'; ctx.lineWidth = 1; ctx.stroke();
    });
    // data
    ctx.beginPath();
    skills.forEach((s, i) => {
      const ang = (Math.PI * 2 / n) * i - Math.PI / 2;
      const val = Math.min(s.avgAccuracy / max, 1);
      const x = cx + Math.cos(ang) * r * val, y = cy + Math.sin(ang) * r * val;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.closePath(); ctx.fillStyle = '#3b82f620'; ctx.fill();
    ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 2; ctx.stroke();
    // labels
    ctx.font = '700 9px Nunito,sans-serif'; ctx.textAlign = 'center';
    skills.forEach((s, i) => {
      const ang = (Math.PI * 2 / n) * i - Math.PI / 2;
      const x = cx + Math.cos(ang) * (r + 18), y = cy + Math.sin(ang) * (r + 18);
      ctx.fillStyle = darkMode ? 'rgba(255,255,255,.5)' : '#64748b';
      const name = (s._id || '').length > 8 ? (s._id || '').slice(0, 7) + '…' : (s._id || '');
      ctx.fillText(name, x, y + 3);
    });
  }, [skills, darkMode, size]);
  return <canvas ref={ref} />;
}

const SKILL_COLORS = ['#3b82f6','#7c3aed','#10b981','#f59e0b','#ec4899','#0ea5e9','#ef4444','#84cc16'];

export default function AdminAnalytics({ cfg, darkMode }) {
  const D = darkMode;
  const tc = D ? '#fff' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.5)' : '#64748b';
  const cardBg = D ? 'rgba(255,255,255,.035)' : '#fff';
  const cardBr = D ? 'rgba(255,255,255,.07)' : '#e2e8f0';
  const [hovSkill, setHovSkill] = useState(null);

  const { data: statsRes, isLoading: l1 } = useQuery({ refetchInterval: 1000,  queryKey: ['adminDashboardStats'], queryFn: getDashboardStats });
  const { data: cogRes, isLoading: l2 } = useQuery({ refetchInterval: 1000,  queryKey: ['adminCognitive'], queryFn: getCognitiveAnalytics });
  const { data: usageRes, isLoading: l3 } = useQuery({ refetchInterval: 1000,  queryKey: ['adminUsage'], queryFn: getPlatformUsage });
  const { data: repRes, isLoading: l4 } = useQuery({ refetchInterval: 1000,  queryKey: ['adminReports'], queryFn: getReports });

  const isLoading = l1 || l2 || l3 || l4;
  const st = statsRes?.data || {};
  const skills = cogRes?.data?.skills || [];
  const usage = (usageRes?.data?.usage || []).map(u => ({ label: `${u._id.d}/${u._id.m}`, val: u.sessions }));
  const reports = repRes?.data?.reports || [];
  const totalSessions = skills.reduce((s, sk) => s + sk.sessions, 0);

  if (isLoading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80, gap: 12 }}>
      <div style={{ width: 28, height: 28, border: `3px solid ${cfg.color}33`, borderTopColor: cfg.color, borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
      <span style={{ color: sc, fontWeight: 700 }}>Crunching analytics...</span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ animation: 'cardIn .4s ease' }}>
      <h2 style={{ margin: '0 0 20px', fontSize: 22, fontWeight: 900, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>📈 Platform Analytics</h2>

      {/* ═══ TOP: Usage Chart ═══ */}
      <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', marginBottom: 20, animation: 'cardIn .4s ease .05s both' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>📊 Daily Sessions (14 Days)</h3>
          <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 12px', borderRadius: 8, background: '#3b82f615', color: '#3b82f6' }}>{usage.reduce((s, d) => s + d.val, 0)} total</span>
        </div>
        {usage.length > 0 ? <LineChart data={usage} color="#3b82f6" darkMode={D} height={200} /> : (
          <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: sc }}>No session data yet — students need to complete activities first.</div>
        )}
      </div>

      {/* ═══ MIDDLE: Radar + Skill Table ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 20, marginBottom: 20 }}>
        {/* Radar */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .1s both' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 800, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>🧠 Skill Radar</h3>
          {skills.length >= 3 ? (
            <div style={{ display: 'flex', justifyContent: 'center' }}><RadarChart skills={skills.slice(0, 8)} darkMode={D} size={220} /></div>
          ) : (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: sc, textAlign: 'center', fontSize: 13 }}>Need at least 3 cognitive skills practiced to render radar chart</div>
          )}
        </div>

        {/* Skill Table */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .15s both' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 800, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>🎯 Cognitive Skill Breakdown</h3>
          {skills.length > 0 ? (
            <div style={{ maxHeight: 260, overflowY: 'auto' }}>
              {skills.map((sk, i) => {
                const col = SKILL_COLORS[i % SKILL_COLORS.length];
                const pct = totalSessions ? Math.round((sk.sessions / totalSessions) * 100) : 0;
                const isHov = hovSkill === sk._id;
                return (
                  <div key={sk._id || i} onMouseEnter={() => setHovSkill(sk._id)} onMouseLeave={() => setHovSkill(null)}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 10px', borderRadius: 12, marginBottom: 4, transition: 'all .2s', background: isHov ? col + '08' : 'transparent' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: col, flexShrink: 0 }} />
                    <div style={{ flex: 1, fontSize: 13, fontWeight: 700, color: tc, textTransform: 'capitalize' }}>{sk._id || 'Unknown'}</div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: col }}>{sk.sessions} sessions</div>
                    <div style={{ width: 60, height: 6, borderRadius: 3, background: D ? 'rgba(255,255,255,.06)' : '#f1f5f9', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', borderRadius: 3, background: col, transition: 'width .8s ease' }} />
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: sc, width: 40, textAlign: 'right' }}>{Math.round(sk.avgAccuracy)}%</div>
                  </div>
                );
              })}
            </div>
          ) : <div style={{ padding: 30, textAlign: 'center', color: sc }}>No cognitive data yet</div>}
        </div>
      </div>

      {/* ═══ BOTTOM: Key Metrics + Reports ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Key Metrics */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .2s both' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 800, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>🏆 Key Metrics</h3>
          {[
            ['Total Sessions', totalSessions, '#3b82f6'],
            ['Avg Accuracy', (st.avgAccuracy || 0) + '%', '#10b981'],
            ['Skills Tracked', skills.length, '#7c3aed'],
            ['Active This Week', st.activeWeek || 0, '#f59e0b'],
            ['Active This Month', st.activeMonth || 0, '#ec4899'],
            ['Reports Generated', reports.length, '#0ea5e9'],
          ].map(([lbl, val, col], i) => (
            <div key={lbl} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 10px', borderRadius: 10, marginBottom: 4, transition: 'all .2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = col + '08'; e.currentTarget.style.transform = 'translateX(4px)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'none'; }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: col + '12', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>📊</div>
              <div style={{ flex: 1, fontSize: 13, fontWeight: 700, color: tc }}>{lbl}</div>
              <div style={{ fontSize: 16, fontWeight: 900, color: col, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{val}</div>
            </div>
          ))}
        </div>

        {/* Reports */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .25s both' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 800, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>📋 Generated Reports</h3>
          {reports.length > 0 ? reports.slice(0, 6).map((r, i) => (
            <div key={r._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 10px', borderRadius: 10, marginBottom: 4, transition: 'all .2s' }}
              onMouseEnter={e => e.currentTarget.style.background = D ? 'rgba(255,255,255,.03)' : '#f8fafc'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: '#0ea5e912', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>📋</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: tc, textTransform: 'capitalize' }}>{r.reportType || 'Report'}</div>
                <div style={{ fontSize: 10, color: sc }}>{new Date(r.createdAt).toLocaleDateString()}</div>
              </div>
              <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 6, background: '#10b98115', color: '#10b981' }}>✓ Ready</span>
            </div>
          )) : (
            <div style={{ textAlign: 'center', padding: '30px 0' }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>📋</div>
              <div style={{ fontSize: 13, color: sc }}>No reports generated yet</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
