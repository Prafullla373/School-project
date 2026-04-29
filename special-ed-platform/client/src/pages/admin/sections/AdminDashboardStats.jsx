import { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDashboardStats } from '../../../services/adminService';
import { useSchoolSettings } from '../../../context/SchoolSettingsContext';

/* ── Animated Counter Hook ── */
function useAnimatedCount(target, duration = 800) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!target) { setVal(0); return; }
    let start = 0; const step = Math.ceil(target / (duration / 16));
    const t = setInterval(() => { start = Math.min(start + step, target); setVal(start); if (start >= target) clearInterval(t); }, 16);
    return () => clearInterval(t);
  }, [target, duration]);
  return val;
}

/* ── Canvas Donut Chart ── */
function DonutChart({ data, size = 160, darkMode }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    c.width = size * dpr; c.height = size * dpr;
    c.style.width = size + 'px'; c.style.height = size + 'px';
    ctx.scale(dpr, dpr);
    const cx = size / 2, cy = size / 2, r = size / 2 - 18, lw = 22;
    const total = data.reduce((s, d) => s + d.value, 0) || 1;
    let angle = -Math.PI / 2;
    // bg ring
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = darkMode ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)'; ctx.lineWidth = lw; ctx.stroke();
    data.forEach(d => {
      const sweep = (d.value / total) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx, cy, r, angle, angle + sweep);
      ctx.strokeStyle = d.color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
      angle += sweep + 0.04;
    });
    // center text
    ctx.fillStyle = darkMode ? '#fff' : '#1e293b';
    ctx.font = `bold ${size * 0.16}px 'Plus Jakarta Sans',sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(total, cx, cy - 6);
    ctx.font = `600 ${size * 0.075}px 'Nunito',sans-serif`;
    ctx.fillStyle = darkMode ? 'rgba(255,255,255,.45)' : '#94a3b8';
    ctx.fillText('TOTAL', cx, cy + 12);
  }, [data, size, darkMode]);
  return <canvas ref={ref} />;
}

/* ── Mini Bar Chart ── */
function MiniBarChart({ data, color, darkMode, height = 80 }) {
  const max = Math.max(...data.map(d => d.count), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <div style={{ width: '100%', borderRadius: 6, background: `linear-gradient(180deg, ${color}, ${color}88)`, height: `${Math.max((d.count / max) * 100, 8)}%`, minHeight: 4, transition: 'height .6s cubic-bezier(.4,0,.2,1)', transitionDelay: `${i * 80}ms` }} />
          <span style={{ fontSize: 9, color: darkMode ? 'rgba(255,255,255,.4)' : '#94a3b8', fontWeight: 700 }}>{d.day}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Role color helper ── */
const ROLE_COLORS = { student: '#7c3aed', teacher: '#d97706', parent: '#0891b2', admin: '#2563eb' };
const ROLE_ICONS = { student: '🎒', teacher: '📚', parent: '👨‍👩‍👧', admin: '🛡️' };

export default function AdminDashboardStats({ cfg, darkMode, setBannerStats, setBannerMeta }) {
  const school = useSchoolSettings();
  const [hovCard, setHovCard] = useState(null);

  const { data: statsRes, isLoading } = useQuery({ refetchInterval: 1000, 
    queryKey: ['adminDashboardStats'],
    queryFn: getDashboardStats,
  });

  const st = statsRes?.data || {
    totalUsers: 0, students: 0, teachers: 0, parents: 0, admins: 0,
    activeToday: 0, activeWeek: 0, activeMonth: 0,
    totalActivities: 0, approvedActivities: 0, pendingActivities: 0,
    totalWorksheets: 0, totalAnnouncements: 0, avgAccuracy: 0,
    recentUsers: [], pendingActivityList: [], regTrend: [], recentProgress: []
  };

  const cUsers = useAnimatedCount(st.totalUsers);
  const cActive = useAnimatedCount(st.activeToday);
  const cAct = useAnimatedCount(st.totalActivities);
  const cWs = useAnimatedCount(st.totalWorksheets);
  const cAcc = useAnimatedCount(st.avgAccuracy);
  const cAnn = useAnimatedCount(st.totalAnnouncements);

  useEffect(() => {
    if (!isLoading && setBannerStats) {
      setBannerStats([["👥", `${st.totalUsers} Users`], ["⏳", `${st.pendingActivities} Pending`], ["🔥", `${st.activeToday} Active`]]);
    }
  }, [isLoading, st.totalUsers, st.pendingActivities, st.activeToday]);

  useEffect(() => {
    if (!isLoading && setBannerMeta) setBannerMeta({ streak: 0, activitiesToday: st.pendingActivities });
  }, [isLoading, st.pendingActivities]);

  const D = darkMode;
  const tc = D ? '#fff' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.5)' : '#64748b';
  const cardBg = D ? 'rgba(255,255,255,.035)' : '#fff';
  const cardBr = D ? 'rgba(255,255,255,.07)' : '#e2e8f0';

  if (isLoading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80, gap: 12 }}>
      <div style={{ width: 28, height: 28, border: `3px solid ${cfg.color}33`, borderTopColor: cfg.color, borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
      <span style={{ color: sc, fontWeight: 700 }}>Loading dashboard data...</span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const metricCards = [
    { ico: '👥', val: cUsers, label: 'Total Users', color: '#3b82f6', sub: `${st.students}S · ${st.teachers}T · ${st.parents}P`, id: 'users' },
    { ico: '🔥', val: cActive, label: 'Active Today', color: '#f59e0b', sub: `${st.activeWeek} this week · ${st.activeMonth} this month`, id: 'active' },
    { ico: '🎮', val: cAct, label: 'Activities', color: '#10b981', sub: `${st.approvedActivities} approved · ${st.pendingActivities} pending`, id: 'act' },
    { ico: '📄', val: cWs, label: 'Worksheets', color: '#8b5cf6', sub: 'Learning content available', id: 'ws' },
    { ico: '🎯', val: cAcc, label: 'Avg Accuracy', color: '#ec4899', sub: 'Platform-wide student accuracy', id: 'acc', suffix: '%' },
    { ico: '📢', val: cAnn, label: 'Announcements', color: '#0ea5e9', sub: 'Published school-wide', id: 'ann' },
  ];

  const donutData = [
    { label: 'Students', value: st.students, color: '#7c3aed' },
    { label: 'Teachers', value: st.teachers, color: '#d97706' },
    { label: 'Parents', value: st.parents, color: '#0891b2' },
    { label: 'Admins', value: st.admins, color: '#2563eb' },
  ];

  return (
    <div style={{ animation: 'cardIn .4s ease' }}>

      {/* ═══ METRIC CARDS ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        {metricCards.map((m, i) => (
          <div key={m.id}
            onMouseEnter={() => setHovCard(m.id)} onMouseLeave={() => setHovCard(null)}
            style={{
              background: hovCard === m.id ? (D ? 'rgba(255,255,255,.06)' : '#fff') : cardBg,
              border: `1.5px solid ${hovCard === m.id ? m.color + '44' : cardBr}`,
              borderRadius: 20, padding: '20px 22px', position: 'relative', overflow: 'hidden',
              transition: 'all .35s cubic-bezier(.4,0,.2,1)', cursor: 'default',
              transform: hovCard === m.id ? 'translateY(-4px)' : 'none',
              boxShadow: hovCard === m.id ? `0 16px 40px ${m.color}18` : '0 2px 8px rgba(0,0,0,.03)',
              animation: `cardIn .4s ease ${i * 60}ms both`,
            }}>
            {/* accent bar */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${m.color}, ${m.color}66)`, opacity: hovCard === m.id ? 1 : 0.5, transition: 'opacity .3s' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 50, height: 50, borderRadius: 15, background: m.color + '12',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
                transition: 'transform .3s', transform: hovCard === m.id ? 'scale(1.12) rotate(-5deg)' : 'none',
              }}>{m.ico}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 30, fontWeight: 900, color: tc, lineHeight: 1, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{m.val}{m.suffix || ''}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: sc, marginTop: 2 }}>{m.label}</div>
              </div>
            </div>
            <div style={{ fontSize: 11, color: m.color, fontWeight: 700, marginTop: 12, opacity: 0.85 }}>↳ {m.sub}</div>
          </div>
        ))}
      </div>

      {/* ═══ MIDDLE ROW: Donut + Trend + Quick Actions ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* User Distribution Donut */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .1s both' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>👥 User Distribution</h3>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <DonutChart data={donutData} size={150} darkMode={D} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16, justifyContent: 'center' }}>
            {donutData.map(d => (
              <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: sc }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color }} />
                {d.label} ({d.value})
              </div>
            ))}
          </div>
        </div>

        {/* Registration Trend */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .15s both' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: tc, margin: '0 0 6px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>📈 Registration Trend</h3>
          <p style={{ fontSize: 11, color: sc, margin: '0 0 16px' }}>New users in the last 7 days</p>
          {st.regTrend.length > 0 ? (
            <MiniBarChart data={st.regTrend} color="#3b82f6" darkMode={D} height={110} />
          ) : (
            <div style={{ height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', color: sc, fontSize: 13 }}>No data yet</div>
          )}
        </div>

        {/* Quick Actions */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .2s both' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>⚡ Quick Actions</h3>
          {[
            ['👥', 'Manage Users', 'Add or edit platform users', '#3b82f6'],
            ['📢', 'New Announcement', 'Post school-wide message', '#f59e0b'],
            ['🏫', 'School Settings', 'Update branding & theme', '#10b981'],
            ['📈', 'View Analytics', 'Check performance reports', '#8b5cf6'],
          ].map(([ico, title, desc, col], i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
              borderRadius: 14, cursor: 'pointer', transition: 'all .25s', marginBottom: 6,
              background: 'transparent', border: `1px solid transparent`,
            }}
            onMouseEnter={e => { e.currentTarget.style.background = col + '10'; e.currentTarget.style.borderColor = col + '30'; e.currentTarget.style.transform = 'translateX(4px)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = 'none'; }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: col + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{ico}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: tc }}>{title}</div>
                <div style={{ fontSize: 10, color: sc }}>{desc}</div>
              </div>
              <span style={{ marginLeft: 'auto', color: col, fontSize: 14, fontWeight: 900 }}>→</span>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ PLATFORM GAMIFICATION STATS ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* Gamification Summary */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .22s both' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: tc, margin: '0 0 18px', fontFamily: "'Plus Jakarta Sans',sans-serif", display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 32, height: 32, borderRadius: 10, background: '#f59e0b15', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🏆</span>
            Platform Gamification
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              ['⭐', st.platformTotalStars || 0, 'Total Stars Earned', '#f59e0b'],
              ['🏅', st.totalBadgesAwarded || 0, 'Badges Awarded', '#a855f7'],
              ['🔥', st.avgStreak || 0, 'Avg Streak (days)', '#ef4444'],
              ['🏆', st.avgBestStreak || 0, 'Avg Best Streak', '#10b981'],
            ].map(([ico, val, lbl, col], i) => (
              <div key={i} style={{
                background: D ? 'rgba(255,255,255,.03)' : col + '06',
                border: `1px solid ${col}20`, borderRadius: 16,
                padding: '16px 14px', textAlign: 'center',
                transition: 'all .3s',
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.03)'; e.currentTarget.style.boxShadow = `0 8px 24px ${col}18`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ fontSize: 24, marginBottom: 6, filter: `drop-shadow(0 2px 4px ${col}33)` }}>{ico}</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: col, lineHeight: 1, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{val}</div>
                <div style={{ fontSize: 10, fontWeight: 700, color: sc, marginTop: 4, textTransform: 'uppercase', letterSpacing: .3 }}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Students Leaderboard */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .25s both' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans',sans-serif", display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 32, height: 32, borderRadius: 10, background: '#7c3aed15', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🌟</span>
            Top Performing Students
          </h3>
          {(st.topStudents || []).length > 0 ? (st.topStudents || []).map((s, i) => {
            const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
            const medalColors = ['#f59e0b', '#94a3b8', '#cd7f32', '#64748b', '#64748b'];
            return (
              <div key={s._id || i} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
                borderRadius: 14, marginBottom: 6, transition: 'all .25s',
                background: i === 0 ? (D ? 'rgba(245,158,11,.06)' : '#fffbeb') : 'transparent',
                border: i === 0 ? `1px solid ${D ? 'rgba(245,158,11,.15)' : '#fef3c7'}` : '1px solid transparent',
                animation: `cardIn .3s ease ${i * 60}ms both`,
              }}
                onMouseEnter={e => { e.currentTarget.style.background = D ? 'rgba(255,255,255,.04)' : '#f8fafc'; e.currentTarget.style.transform = 'translateX(4px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = i === 0 ? (D ? 'rgba(245,158,11,.06)' : '#fffbeb') : 'transparent'; e.currentTarget.style.transform = 'none'; }}
              >
                <div style={{ fontSize: 20, flexShrink: 0, width: 28, textAlign: 'center' }}>{medals[i] || `${i + 1}`}</div>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: medalColors[i] + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 900, color: medalColors[i], flexShrink: 0, overflow: 'hidden' }}>
                  {s.profilePhoto ? <img src={s.profilePhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : s.name?.[0] || '?'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: tc, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</div>
                  <div style={{ fontSize: 10, color: sc }}>Lv.{s.currentLevel} {s.levelName} · 🔥 {s.streakDays}d streak</div>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 14, fontWeight: 900, color: '#f59e0b', lineHeight: 1 }}>{s.totalStars}</div>
                    <div style={{ fontSize: 8, color: sc, fontWeight: 700, textTransform: 'uppercase' }}>Stars</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 14, fontWeight: 900, color: '#a855f7', lineHeight: 1 }}>{s.totalBadges}</div>
                    <div style={{ fontSize: 8, color: sc, fontWeight: 700, textTransform: 'uppercase' }}>Badges</div>
                  </div>
                </div>
              </div>
            );
          }) : (
            <div style={{ textAlign: 'center', padding: '30px 0', color: sc, fontSize: 13 }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>📊</div>
              No student data yet
            </div>
          )}
        </div>
      </div>

      {/* ═══ BOTTOM ROW: Recent Users + Pending ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Recent Registrations */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .25s both' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: tc, margin: 0, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>👤 Recent Registrations</h3>
            <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 10px', borderRadius: 8, background: '#3b82f615', color: '#3b82f6' }}>Last {st.recentUsers.length}</span>
          </div>
          {st.recentUsers.length > 0 ? st.recentUsers.slice(0, 6).map((u, i) => {
            const rc = ROLE_COLORS[u.role] || '#64748b';
            return (
              <div key={u._id} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '9px 10px',
                borderRadius: 12, marginBottom: 4, transition: 'all .2s', cursor: 'default',
                animation: `cardIn .3s ease ${i * 50}ms both`,
              }}
              onMouseEnter={e => { e.currentTarget.style.background = D ? 'rgba(255,255,255,.04)' : '#f8fafc'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                <div style={{ width: 34, height: 34, borderRadius: '50%', background: rc + '18', color: rc, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 13, flexShrink: 0, overflow: 'hidden' }}>
                  {u.profilePhoto ? <img src={u.profilePhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : u.name[0]}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: tc, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.name}</div>
                  <div style={{ fontSize: 10, color: sc, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.email}</div>
                </div>
                <div style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 8, background: rc + '15', color: rc, textTransform: 'capitalize', flexShrink: 0 }}>
                  {ROLE_ICONS[u.role] || '👤'} {u.role}
                </div>
              </div>
            );
          }) : <div style={{ textAlign: 'center', padding: 20, color: sc, fontSize: 13 }}>No users registered yet</div>}
        </div>

        {/* Pending Activity Approvals */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '22px', animation: 'cardIn .4s ease .3s both' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: tc, margin: 0, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>⏳ Pending Approvals</h3>
            {st.pendingActivities > 0 && <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 10px', borderRadius: 8, background: '#ef444415', color: '#ef4444' }}>{st.pendingActivities} pending</span>}
          </div>
          {st.pendingActivityList.length > 0 ? st.pendingActivityList.map((a, i) => (
            <div key={a._id} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
              borderRadius: 14, marginBottom: 6, transition: 'all .2s',
              background: D ? 'rgba(245,158,11,.04)' : '#fffbeb', border: `1px solid ${D ? 'rgba(245,158,11,.1)' : '#fef3c7'}`,
              animation: `cardIn .3s ease ${i * 60}ms both`,
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateX(3px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: '#f59e0b18', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>🎮</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: tc, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.title || 'Untitled Activity'}</div>
                <div style={{ fontSize: 10, color: sc }}>{a.activityType || 'General'} · {a.difficulty || 'N/A'}</div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <button style={{ width: 28, height: 28, borderRadius: 8, background: '#10b98118', border: '1px solid #10b98130', color: '#10b981', cursor: 'pointer', fontSize: 13, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#10b981'; e.currentTarget.style.color = '#fff'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#10b98118'; e.currentTarget.style.color = '#10b981'; }}
                  title="Approve">✓</button>
                <button style={{ width: 28, height: 28, borderRadius: 8, background: '#ef444418', border: '1px solid #ef444430', color: '#ef4444', cursor: 'pointer', fontSize: 13, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = '#fff'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#ef444418'; e.currentTarget.style.color = '#ef4444'; }}
                  title="Reject">✗</button>
              </div>
            </div>
          )) : (
            <div style={{ textAlign: 'center', padding: '30px 0' }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🎉</div>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#10b981' }}>All Clear!</div>
              <div style={{ fontSize: 12, color: sc }}>No activities pending approval</div>
            </div>
          )}
        </div>
      </div>

      {/* ═══ SCHOOL INFO FOOTER CARD ═══ */}
      <div style={{ marginTop: 24, background: `linear-gradient(135deg, ${cfg.color}12, ${cfg.color}06)`, border: `1.5px solid ${cfg.color}22`, borderRadius: 20, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 20, animation: 'cardIn .4s ease .35s both' }}>
        <div style={{ width: 52, height: 52, borderRadius: 16, background: cfg.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, flexShrink: 0, overflow: 'hidden' }}>
          {school.schoolLogo ? <img src={school.schoolLogo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🏫'}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 18, fontWeight: 900, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{school.schoolName || 'Your School'}</div>
          <div style={{ fontSize: 12, color: sc, fontWeight: 600 }}>{school.tagline || 'Special Education Platform'} · Academic Year {school.academicYear || '—'}</div>
        </div>
        <div style={{ display: 'flex', gap: 20, flexShrink: 0 }}>
          {[['🔥', st.activeWeek, 'Active/Week'], ['📊', st.avgAccuracy + '%', 'Avg Accuracy'], ['📚', st.totalActivities + st.totalWorksheets, 'Content']].map(([ico, v, l], i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14 }}>{ico}</div>
              <div style={{ fontSize: 16, fontWeight: 900, color: tc }}>{v}</div>
              <div style={{ fontSize: 9, color: sc, fontWeight: 700 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
