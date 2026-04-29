import { useState, useEffect, useRef, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getStudents, getAssignments, createFeedback, getStudentFeedback, getDashboardAnalytics } from '../../services/teacherService';
import { DashboardLayout, ROLE_CFG, SearchAndCards, WorksheetsSection } from '../../components/dashboard/DashboardShared.jsx';
import TeacherAIInsights from '../../components/dashboard/TeacherAIInsights.jsx';
import TeacherPlannerSection from './TeacherSchedule.jsx';
import TeacherFeedbackPage from './TeacherFeedbackPage.jsx';
import TeacherParentMessages from './TeacherParentMessages.jsx';
import TeacherRewardsProgress from './TeacherRewardsProgress.jsx';
import TeacherAnnouncements from './TeacherAnnouncements.jsx';
import TeacherNotifications from './TeacherNotifications.jsx';
import TeacherPerformanceAnalytics from './TeacherPerformanceAnalytics.jsx';
import TestimonialForm from '../../components/dashboard/TestimonialForm.jsx';
import { onProgressUpdated } from '../../services/notificationSocket.js';

/* ════════════════════════════════════════════════════════════════
   📚 TEACHER DASHBOARD — Premium 5-Row Dynamic Layout
════════════════════════════════════════════════════════════════ */

/* ── Shared DashCard wrapper with staggered fadeUp ── */
function DashCard({ children, delay = 0, style = {} }) {
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), 80 + delay * 90); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{
      background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 22,
      padding: 22, transition: 'all .5s cubic-bezier(.4,0,.2,1)', opacity: vis ? 1 : 0,
      transform: vis ? 'translateY(0)' : 'translateY(20px)', ...style,
    }}>{children}</div>
  );
}

/* ── Animated count-up ── */
function CountUp({ to, dur = 1200, prefix = '', suffix = '' }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (to === 0) return;
    const steps = 30; const inc = to / steps; let cur = 0; let step = 0;
    const t = setInterval(() => { step++; cur = Math.min(Math.round(inc * step), to); setV(cur); if (step >= steps) clearInterval(t); }, dur / steps);
    return () => clearInterval(t);
  }, [to, dur]);
  return <>{prefix}{v}{suffix}</>;
}

/* ── SVG Donut ── */
function DonutChart({ data, size = 140 }) {
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const COLORS = ['#d97706', '#7c3aed', '#3b82f6', '#10b981', '#ef4444', '#ec4899', '#06b6d4', '#f59e0b'];
  let cum = 0;
  return (
    <svg width={size} height={size} viewBox="0 0 42 42" style={{ display: 'block', margin: '0 auto' }}>
      <circle cx="21" cy="21" r="15.9155" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="4" />
      {data.map((d, i) => {
        const pct = (d.count / total) * 100;
        const off = 100 - cum + 25;
        cum += pct;
        return <circle key={i} cx="21" cy="21" r="15.9155" fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="4" strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={off} strokeLinecap="round" style={{ transition: 'all .8s ease' }} />;
      })}
      <text x="21" y="22" textAnchor="middle" fill="#fff" fontSize="6" fontWeight="900" fontFamily="'Plus Jakarta Sans',sans-serif">{total}</text>
      <text x="21" y="27" textAnchor="middle" fill="rgba(255,255,255,.4)" fontSize="2.5">total</text>
    </svg>
  );
}

/* ── Mini Calendar ── */
function MiniCal({ events }) {
  const now = new Date();
  const year = now.getFullYear(), month = now.getMonth();
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(d);
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 900, color: '#d97706', letterSpacing: 1, marginBottom: 8, textAlign: 'center' }}>{MONTHS[month]} {year}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2 }}>
        {['S','M','T','W','T','F','S'].map((d,i) => <div key={i} style={{ textAlign: 'center', fontSize: 8, fontWeight: 900, color: 'rgba(255,255,255,.3)', padding: 2 }}>{d}</div>)}
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} />;
          const isToday = d === now.getDate();
          const hasEvent = (events || []).some(e => { const dt = new Date(e); return dt.getDate() === d && dt.getMonth() === month; });
          return (
            <div key={d} style={{ textAlign: 'center', fontSize: 9, fontWeight: isToday ? 900 : 600, color: isToday ? '#d97706' : '#fff', background: isToday ? 'rgba(217,119,6,.2)' : 'transparent', borderRadius: 6, padding: '3px 0', position: 'relative' }}>
              {d}
              {hasEvent && <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: 4, height: 4, borderRadius: '50%', background: '#10b981' }} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
function DashTeacherContent({ user, cfg, darkMode, activePage, setBannerStats, setBannerMeta }) {
  const qc = useQueryClient();
  const [tick, setTick] = useState(0);
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [hovRow, setHovRow] = useState(null);

  /* ── Fetch data ── */
  const { data: studentsRes, isLoading: sL } = useQuery({ refetchInterval: 30000,  queryKey: ['teacherStudents'], queryFn: getStudents });
  const { data: assignmentsRes, isLoading: aL } = useQuery({ refetchInterval: 30000,  queryKey: ['teacherAssignments'], queryFn: getAssignments });
  const { data: analyticsRes, isLoading: anL } = useQuery({ refetchInterval: 30000,  queryKey: ['teacherDashAnalytics'], queryFn: getDashboardAnalytics, staleTime: 30000 });

  useEffect(() => {
    if (!user) return undefined;
    const unsub = onProgressUpdated(() => {
      qc.invalidateQueries({ queryKey: ['teacherStudents'] });
      qc.invalidateQueries({ queryKey: ['teacherAssignments'] });
      qc.invalidateQueries({ queryKey: ['teacherProgressAll'] });
      qc.invalidateQueries({ queryKey: ['teacherDashAnalytics'] });
      qc.invalidateQueries({ queryKey: ['teacherAnalytics'] });
      qc.invalidateQueries({ queryKey: ['teacherPerformanceAnalytics'] });
      qc.invalidateQueries({ queryKey: ['teacherStudentProgress'] });
      qc.invalidateQueries({ queryKey: ['progress'] });
    });
    return () => {
      unsub();
    };
  }, [user, qc]);

  const students = studentsRes?.data?.students || [];
  const assignments = assignmentsRes?.data?.assignments || [];
  const an = analyticsRes?.data || {};

  // pending feedback disabled by design
  const pendingReviews = 0;
  const completedAssignments = assignments.filter(a => a.isCompleted && a.accuracy);
  const avgAcc = Number.isFinite(an.classAvgAccuracy)
    ? an.classAvgAccuracy
    : (completedAssignments.length ? Math.round(completedAssignments.reduce((s, a) => s + a.accuracy, 0) / completedAssignments.length) : 0);
  const activeToday = an.activeToday || Math.floor(students.length * 0.7);

  /* ── Mock fallbacks ── */
  const weeklyAcc = (an.weeklyAccuracy && an.weeklyAccuracy.some(v => v > 0)) ? an.weeklyAccuracy : [65, 72, 68, 78, 74, 81, 70];
  const skills = an.skillBreakdown?.length ? an.skillBreakdown : [{ skill: 'Memory', avg: 78, count: 40 }, { skill: 'Visual', avg: 72, count: 35 }, { skill: 'Language', avg: 68, count: 28 }, { skill: 'Logic', avg: 82, count: 22 }, { skill: 'Motor', avg: 74, count: 18 }, { skill: 'Reasoning', avg: 70, count: 15 }];
  const levelDist = an.levelDistribution?.length ? an.levelDistribution : [{ level: 1, count: Math.max(1, Math.floor(students.length * .4)) }, { level: 2, count: Math.max(1, Math.floor(students.length * .3)) }, { level: 3, count: Math.max(1, Math.floor(students.length * .2)) }, { level: 4, count: Math.max(0, Math.floor(students.length * .1)) }];
  const actTypes = an.activityTypes?.length ? an.activityTypes : [{ type: 'Cognitive', count: 30 }, { type: 'Motor', count: 25 }, { type: 'Language', count: 20 }, { type: 'Creative', count: 15 }, { type: 'Sensory', count: 10 }];
  const pendingFb = [];
  const moodData = an.moodSummary || { sad: 0, meh: 0, okay: 0, good: 0, happy: 0 };
  const recentFeed = an.recentFeed?.length ? an.recentFeed : [];

  const LEVEL_NAMES = { 1: 'Beginner', 2: 'Explorer', 3: 'Achiever', 4: 'Master', 5: 'Champion' };
  const LEVEL_COLORS = { 1: '#3b82f6', 2: '#10b981', 3: '#f59e0b', 4: '#ef4444', 5: '#7c3aed' };
  const MOOD_MAP = { happy: '😄', good: '🙂', okay: '😐', meh: '😕', sad: '😢' };
  const DAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const tickerItems = [
    `👨🎓 ${students.length} students enrolled`,
    `📊 Class avg accuracy: ${avgAcc}%`,
    `⚡ ${activeToday} students active today`,
  ];
  useEffect(() => { const t = setInterval(() => setTick(p => (p + 1) % tickerItems.length), 3000); return () => clearInterval(t); }, [tickerItems.length]);

  if (sL || aL) return <div style={{ textAlign: "center", padding: "60px", color: "#d97706", fontSize: 20 }}>📚 Loading Classroom...</div>;

  /* ── Push dynamic stats to banner ── */
  useEffect(() => {
    if (!sL && !aL) setBannerStats([["👨🎓", `${students.length} Students`], ["📊", `${avgAcc}% Avg`]]);
  }, [sL, aL, students.length, avgAcc, setBannerStats]);

  useEffect(() => {
    if (!sL && !aL) setBannerMeta({ streak: 0, activitiesToday: 0 });
  }, [sL, aL, setBannerMeta]);

  /* ── Page routing ── */
  if (activePage === 'home' || activePage === 'activities') return <SearchAndCards cfg={cfg} darkMode={darkMode} isTeacher={true} />;
  if (activePage === 'worksheets') return <WorksheetsSection cfg={cfg} darkMode={darkMode} isTeacher={true} />;
  if (activePage === 'feedback') return <TeacherFeedbackPage />;
  if (activePage === 'messages') return <TeacherParentMessages />;
  if (activePage === 'insights') return <TeacherAIInsights students={students} assignments={assignments} darkMode={darkMode} cfg={cfg} />;
  if (activePage === 'planner') return <TeacherPlannerSection students={students} darkMode={darkMode} cfg={cfg} />;
  
  if (activePage === 'rewards' || activePage === 'progress') {
    return <TeacherRewardsProgress students={students} avgAcc={avgAcc} />;
  }
  if (activePage === 'announcements') return <TeacherAnnouncements />;
  if (activePage === 'notifications') return <TeacherNotifications darkMode={darkMode} />;
  if (activePage === 'analytics') return <TeacherPerformanceAnalytics darkMode={darkMode} />;
  if (activePage === 'testimonial') return <TestimonialForm cfg={cfg} darkMode={darkMode} />;

  /* ══════════════════════════════════════════════════════════════
     DASHBOARD — Premium 5-Row Layout
  ══════════════════════════════════════════════════════════════ */

  const overdue = [];

  return (
    <div style={{ display: 'grid', gap: 20, fontFamily: "'Nunito',sans-serif" }}>
      <style>{`@keyframes fIT{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>

      {/* pending feedback disabled by design */}

      {/* ═══ ROW 1: 4 Stat Cards ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
        {[
          { ico: '👨‍🎓', val: students.length, lbl: 'Total Students', col: '#7c3aed', pct: 100 },
          { ico: '⚡', val: activeToday, lbl: 'Active Today', col: '#10b981', pct: students.length ? Math.round((activeToday / students.length) * 100) : 0 },
          { ico: '🎯', val: assignments.length, lbl: 'Assignments', col: '#8b5cf6', pct: 100 },
          { ico: '📊', val: avgAcc, lbl: 'Avg Accuracy', col: '#d97706', pct: avgAcc, suffix: '%' },
        ].map((s, i) => (
          <DashCard key={i} delay={i} style={{ textAlign: 'center', position: 'relative', overflow: 'hidden', cursor: 'default' }}>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${Math.max(s.pct, 8)}%`, background: `linear-gradient(180deg, ${s.col}22, ${s.col}08)`, transition: 'height 1.2s ease', borderRadius: '0 0 22px 22px' }} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ fontSize: 28, marginBottom: 6 }}>{s.ico}</div>
              <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 32, fontWeight: 900, color: s.col }}>
                <CountUp to={typeof s.val === 'number' ? s.val : parseInt(s.val) || 0} suffix={s.suffix || ''} />
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,.5)', letterSpacing: .5, marginTop: 4 }}>{s.lbl}</div>
              <div style={{ marginTop: 8, height: 4, background: 'rgba(255,255,255,.06)', borderRadius: 50 }}>
                <div style={{ height: '100%', width: `${Math.min(s.pct, 100)}%`, background: s.col, borderRadius: 50, transition: 'width 1.2s ease', boxShadow: `0 0 8px ${s.col}55` }} />
              </div>
            </div>
          </DashCard>
        ))}
      </div>

      {/* ═══ ROW 2: Weekly Chart + Today's Tasks + Mini Calendar ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 200px', gap: 14 }}>
        {/* Weekly Stars Chart */}
        <DashCard delay={4}>
          <div style={{ fontSize: 12, fontWeight: 900, color: '#d97706', letterSpacing: 1, marginBottom: 12 }}>📊 WEEKLY ACCURACY</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 100, padding: '0 4px' }}>
            {weeklyAcc.map((v, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div style={{ fontSize: 9, fontWeight: 900, color: '#d97706' }}>{v}%</div>
                <div style={{ width: '100%', height: `${Math.max(v, 5)}%`, background: `linear-gradient(180deg, #d97706, #f59e0b)`, borderRadius: '4px 4px 0 0', opacity: .5 + (i / 7) * .5, transition: 'height .8s ease' }} />
                <div style={{ fontSize: 8, fontWeight: 800, color: 'rgba(255,255,255,.35)' }}>{DAYS_SHORT[i]}</div>
              </div>
            ))}
          </div>
        </DashCard>

        {/* Today's Tasks */}
        <DashCard delay={5}>
          <div style={{ fontSize: 12, fontWeight: 900, color: '#3b82f6', letterSpacing: 1, marginBottom: 12 }}>📋 TODAY'S TASKS</div>
          {(() => {
            const tasks = [
              { t: `Check ${activeToday} active students`, s: 'pending', i: '👀' },
              { t: `Check ${activeToday} active students`, s: 'pending', i: '👀' },
              { t: 'Update weekly planner', s: 'pending', i: '📅' },
              { t: 'Send parent notifications', s: 'done', i: '📧' },
            ];
            const STATUS = { urgent: { bg: '#ef444420', col: '#ef4444', label: 'URGENT' }, pending: { bg: '#f59e0b20', col: '#f59e0b', label: 'PENDING' }, done: { bg: '#10b98120', col: '#10b981', label: 'DONE' } };
            return tasks.map((tk, i) => {
              const st = STATUS[tk.s];
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 12, marginBottom: 6, background: hovRow === `t${i}` ? 'rgba(255,255,255,.05)' : 'transparent', transition: 'all .2s' }}
                  onMouseEnter={() => setHovRow(`t${i}`)} onMouseLeave={() => setHovRow(null)}>
                  <span style={{ fontSize: 16 }}>{tk.i}</span>
                  <div style={{ flex: 1, fontSize: 11, fontWeight: 700, color: tk.s === 'done' ? 'rgba(255,255,255,.4)' : '#fff', textDecoration: tk.s === 'done' ? 'line-through' : 'none' }}>{tk.t}</div>
                  <span style={{ fontSize: 8, fontWeight: 900, background: st.bg, color: st.col, borderRadius: 50, padding: '2px 8px' }}>{st.label}</span>
                </div>
              );
            });
          })()}
        </DashCard>

        {/* Mini Calendar */}
        <DashCard delay={6}>
          <MiniCal events={[]} />
        </DashCard>
      </div>

      {/* ═══ ROW 3: Student Table + Skill Breakdown ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 14 }}>
        {/* Student Table */}
        <DashCard delay={7} style={{ overflow: 'auto' }}>
          <div style={{ fontSize: 12, fontWeight: 900, color: '#7c3aed', letterSpacing: 1, marginBottom: 12 }}>👨‍🎓 STUDENT OVERVIEW</div>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 4px' }}>
            <thead>
              <tr>{['Student', 'Level', 'Accuracy', 'Stars', 'Streak', 'Status'].map(h => (
                <th key={h} style={{ fontSize: 9, fontWeight: 900, color: 'rgba(255,255,255,.35)', letterSpacing: 1, padding: '6px 10px', textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,.06)' }}>{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {students.slice(0, 8).map((s, i) => {
                const name = s.userId?.name || 'Student';
                const lvl = s.currentLevel || 1;
                const completedForStudent = assignments.filter(a => String(a.studentId?._id) === String(s._id) && a.isCompleted && a.accuracy);
                const acc = completedForStudent.length ? Math.round(completedForStudent.reduce((x, a) => x + a.accuracy, 0) / completedForStudent.length) : 0;
                const isActive = s.lastActivityDate && (Date.now() - new Date(s.lastActivityDate).getTime()) < 24 * 60 * 60 * 1000;
                return (
                  <tr key={s._id} style={{ cursor: 'pointer', background: hovRow === `s${i}` ? 'rgba(255,255,255,.04)' : 'transparent', transition: 'all .2s' }}
                    onMouseEnter={() => setHovRow(`s${i}`)} onMouseLeave={() => setHovRow(null)}>
                    <td style={{ padding: '8px 10px', borderRadius: '10px 0 0 10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 28, height: 28, borderRadius: '50%', background: LEVEL_COLORS[lvl] + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 900, color: LEVEL_COLORS[lvl], flexShrink: 0 }}>{name[0]}</div>
                        <span style={{ fontSize: 12, fontWeight: 800, color: '#fff' }}>{name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '8px 10px' }}>
                      <span style={{ fontSize: 9, fontWeight: 900, background: LEVEL_COLORS[lvl] + '20', color: LEVEL_COLORS[lvl], borderRadius: 50, padding: '3px 10px' }}>Lv{lvl} {LEVEL_NAMES[lvl] || ''}</span>
                    </td>
                    <td style={{ padding: '8px 10px' }}>
                      <span style={{ fontSize: 12, fontWeight: 900, color: acc >= 80 ? '#10b981' : acc >= 50 ? '#f59e0b' : '#ef4444', background: (acc >= 80 ? '#10b981' : acc >= 50 ? '#f59e0b' : '#ef4444') + '15', borderRadius: 8, padding: '3px 10px' }}>{acc}%</span>
                    </td>
                    <td style={{ padding: '8px 10px', fontSize: 12, color: '#fbbf24' }}>⭐ {s.totalStars || 0}</td>
                    <td style={{ padding: '8px 10px', fontSize: 12, color: '#fff' }}>🔥 {s.streakDays || 0}d</td>
                    <td style={{ padding: '8px 10px', borderRadius: '0 10px 10px 0' }}>
                      <span style={{ fontSize: 9, fontWeight: 900, background: isActive ? '#10b98120' : '#ef444420', color: isActive ? '#10b981' : '#ef4444', borderRadius: 50, padding: '3px 10px' }}>{isActive ? '● Online' : '○ Offline'}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {students.length > 8 && <div style={{ textAlign: 'center', fontSize: 11, color: 'rgba(255,255,255,.35)', marginTop: 8 }}>+{students.length - 8} more students</div>}
        </DashCard>

        {/* Skill Breakdown + Level Distribution */}
        <div style={{ display: 'grid', gap: 14 }}>
          <DashCard delay={8}>
            <div style={{ fontSize: 12, fontWeight: 900, color: '#06b6d4', letterSpacing: 1, marginBottom: 12 }}>🧠 SKILL BREAKDOWN</div>
            {skills.slice(0, 6).map((sk, i) => (
              <div key={i} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                  <span style={{ fontSize: 10, fontWeight: 800, color: '#fff' }}>{sk.skill}</span>
                  <span style={{ fontSize: 10, fontWeight: 900, color: '#06b6d4' }}>{sk.avg}%</span>
                </div>
                <div style={{ height: 6, background: 'rgba(255,255,255,.06)', borderRadius: 50 }}>
                  <div style={{ height: '100%', width: `${sk.avg}%`, background: 'linear-gradient(90deg, #06b6d4, #3b82f6)', borderRadius: 50, transition: 'width 1s ease', boxShadow: '0 0 8px #06b6d455' }} />
                </div>
              </div>
            ))}
          </DashCard>

          <DashCard delay={9}>
            <div style={{ fontSize: 12, fontWeight: 900, color: '#f59e0b', letterSpacing: 1, marginBottom: 10 }}>📊 LEVEL DISTRIBUTION</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {levelDist.map((l, i) => (
                <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ height: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                    <div style={{ width: '60%', height: `${Math.max((l.count / Math.max(...levelDist.map(x => x.count), 1)) * 100, 10)}%`, background: LEVEL_COLORS[l.level] || '#d97706', borderRadius: '4px 4px 0 0', transition: 'height .8s ease' }} />
                  </div>
                  <div style={{ fontSize: 10, fontWeight: 900, color: LEVEL_COLORS[l.level] || '#d97706', marginTop: 4 }}>Lv{l.level}</div>
                  <div style={{ fontSize: 9, color: 'rgba(255,255,255,.4)' }}>{l.count}</div>
                </div>
              ))}
            </div>
          </DashCard>
        </div>
      </div>

      {/* ═══ ROW 4: Activity Donut + Recent Feed ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 14 }}>
        {/* Activity Donut */}
        <DashCard delay={10}>
          <div style={{ fontSize: 10, fontWeight: 900, color: '#7c3aed', letterSpacing: 1, marginBottom: 10, textAlign: 'center' }}>🎯 TYPES</div>
          <DonutChart data={actTypes} size={120} />
          <div style={{ marginTop: 10 }}>
            {actTypes.slice(0, 5).map((a, i) => {
              const COLORS = ['#d97706', '#7c3aed', '#3b82f6', '#10b981', '#ef4444'];
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i], flexShrink: 0 }} />
                  <span style={{ fontSize: 9, color: 'rgba(255,255,255,.5)', flex: 1 }}>{a.type}</span>
                  <span style={{ fontSize: 9, fontWeight: 900, color: '#fff' }}>{a.count}</span>
                </div>
              );
            })}
          </div>
        </DashCard>

        {/* Recent Feed */}
        <DashCard delay={11}>
          <div style={{ fontSize: 12, fontWeight: 900, color: '#10b981', letterSpacing: 1, marginBottom: 12 }}>⚡ LIVE ACTIVITY FEED</div>
          {recentFeed.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 20, color: 'rgba(255,255,255,.3)', fontSize: 12 }}>No recent activity</div>
          ) : recentFeed.slice(0, 5).map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '6px 0', borderBottom: i < 4 ? '1px solid rgba(255,255,255,.05)' : 'none' }}>
              <div style={{ width: 26, height: 26, borderRadius: 8, background: '#10b98122', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 900, color: '#10b981', flexShrink: 0 }}>
                {f.photo ? <img src={f.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (f.student || 'S')[0]}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 10, fontWeight: 800, color: '#fff' }}>{f.student}</div>
                <div style={{ fontSize: 8, color: 'rgba(255,255,255,.35)' }}>{f.activity}</div>
              </div>
              <div style={{ fontSize: 10, fontWeight: 900, color: f.accuracy >= 80 ? '#10b981' : '#f59e0b' }}>{f.accuracy}%</div>
              <div style={{ fontSize: 10 }}>{'⭐'.repeat(Math.min(f.stars || 0, 3))}</div>
            </div>
          ))}
        </DashCard>
      </div>

      {/* ═══ ROW 5: Quick Actions + Class Mood ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 14 }}>
        {/* Quick Actions */}
        <DashCard delay={13}>
          <div style={{ fontSize: 12, fontWeight: 900, color: '#d97706', letterSpacing: 1, marginBottom: 14 }}>⚡ QUICK ACTIONS</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
            {[
              { i: '📝', l: 'Give Feedback', c: '#ef4444' },
              { i: '📋', l: 'Assign Activity', c: '#3b82f6' },
              { i: '👨‍🎓', l: 'Register Student', c: '#7c3aed' },
              { i: '📅', l: 'Open Planner', c: '#10b981' },
              { i: '📊', l: 'View Reports', c: '#f59e0b' },
              { i: '🤖', l: 'AI Insights', c: '#06b6d4' },
            ].map((a, j) => (
              <div key={j} style={{ background: a.c + '10', border: `1px solid ${a.c}30`, borderRadius: 14, padding: '14px 10px', textAlign: 'center', cursor: 'pointer', transition: 'all .25s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${a.c}22`; e.currentTarget.style.borderColor = a.c + '66'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = a.c + '30'; }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{a.i}</div>
                <div style={{ fontSize: 10, fontWeight: 800, color: a.c }}>{a.l}</div>
              </div>
            ))}
          </div>
        </DashCard>

        {/* Class Mood */}
        <DashCard delay={14}>
          <div style={{ fontSize: 12, fontWeight: 900, color: '#ec4899', letterSpacing: 1, marginBottom: 14 }}>🌈 CLASS MOOD TODAY</div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 16 }}>
            {Object.entries(MOOD_MAP).map(([k, emoji]) => (
              <div key={k} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, marginBottom: 2 }}>{emoji}</div>
                <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 18, fontWeight: 900, color: '#fff' }}>{moodData[k] || 0}</div>
                <div style={{ fontSize: 8, fontWeight: 800, color: 'rgba(255,255,255,.35)', textTransform: 'capitalize' }}>{k}</div>
              </div>
            ))}
          </div>
          {/* Per-student mood grid */}
          <div style={{ fontSize: 10, fontWeight: 900, color: 'rgba(255,255,255,.3)', letterSpacing: 1, marginBottom: 6 }}>STUDENT MOODS</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {students.slice(0, 12).map((s, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,.04)', borderRadius: 10, padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 4, fontSize: 10 }}>
                <span style={{ fontWeight: 800, color: 'rgba(255,255,255,.6)' }}>{(s.userId?.name || 'S').split(' ')[0]}</span>
                <span>{['😄', '🙂', '😐', '😕', '😢'][i % 5]}</span>
              </div>
            ))}
          </div>
        </DashCard>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   TEACHER FEEDBACK SECTION
════════════════════════════════════════════════════════════════ */
function TeacherFeedbackSection({ students, darkMode, cfg }) {
  const [selStudent, setSelStudent] = useState(null);
  const [text, setText] = useState("");
  const [sug, setSug] = useState("");
  const [rating, setRating] = useState(5);
  const [behavior, setBehavior] = useState("");
  const [loading, setLoading] = useState(false);
  const [hov, setHov] = useState(null);

  const D = darkMode;
  const C = cfg.color;
  const tc = D ? "#fff" : "#1e293b";
  const sc = D ? "rgba(255,255,255,.5)" : "#64748b";

  const { data: feedbackRes, refetch } = useQuery({ refetchInterval: 1000, 
    queryKey: ['studentFeedback', selStudent?._id],
    queryFn: () => getStudentFeedback(selStudent?._id),
    enabled: !!selStudent
  });

  const existingFeedback = feedbackRes?.feedback || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selStudent || !text) return;
    setLoading(true);
    try {
      await createFeedback({
        studentId: selStudent._id,
        feedbackText: text,
        improvementSuggestions: sug,
        cognitiveRating: rating,
        behavioralNotes: behavior
      });
      setText(""); setSug(""); setBehavior(""); setRating(5);
      refetch();
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div style={{ animation: "cardIn .4s ease", display:"grid", gridTemplateColumns: selStudent ? "300px 1fr" : "1fr", gap:24 }}>
      
      {/* ── Student List ── */}
      <div style={{ background: D ? "rgba(255,255,255,.03)" : "#fff", border: `1.5px solid ${D ? "rgba(255,255,255,.08)" : "#f1f5f9"}`, borderRadius: 24, padding: "20px", maxHeight:"80vh", overflowY:"auto" }}>
        <h4 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:18, color:tc, marginBottom:16 }}>Students</h4>
        <div style={{ display:"grid", gap:10 }}>
          {students.map(s => (
            <div key={s._id} onClick={() => setSelStudent(s)}
              onMouseEnter={() => setHov(s._id)} onMouseLeave={() => setHov(null)}
              style={{
                display:"flex", alignItems:"center", gap:12, padding:"12px", borderRadius:16, cursor: "pointer",
                background: selStudent?._id === s._id ? C+"22" : hov===s._id ? (D?"rgba(255,255,255,.06)":"#f8fafc") : "transparent",
                border: `1.5px solid ${selStudent?._id === s._id ? C : "transparent"}`,
                transition: "all .2s"
              }}>
              <div style={{ width:36, height:36, borderRadius:"50%", background:C+"15", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:800, color:C }}>
                {s.userId?.name?.charAt(0) || "S"}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:800, color:tc }}>{s.userId?.name}</div>
                <div style={{ fontSize:10, color:sc }}>Roll: {s.rollNumber || "N/A"}</div>
              </div>
              {selStudent?._id === s._id && <span style={{ color:C }}>✓</span>}
            </div>
          ))}
        </div>
      </div>

      {/* ── Feedback Form & History ── */}
      {!selStudent ? (
        <div style={{ textAlign:"center", padding:80, background: D ? "rgba(255,255,255,.02)" : "#f8fafc", borderRadius:32, border:`2px dashed ${D?"rgba(255,255,255,.1)":"#e2e8f0"}` }}>
           <div style={{ fontSize:60, marginBottom:16 }}>👨‍🎓</div>
           <h4 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:20, color:tc, margin:"0 0 8px" }}>Select a student</h4>
           <p style={{ fontSize:14, color:sc, fontWeight:600, margin:0 }}>Choose a student from the list to view history or write new feedback.</p>
        </div>
      ) : (
        <div style={{ display:"grid", gap:24 }}>
           {/* Form */}
           <div style={{ background: D ? "rgba(255,255,255,.03)" : "#fff", border: `1.5px solid ${D ? "rgba(255,255,255,.08)" : "#f1f5f9"}`, borderRadius:24, padding: "24px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
                 <div style={{ width:44, height:44, borderRadius:14, background:C+"20", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>✍️</div>
                 <div>
                    <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 20, color: tc, margin: 0 }}>Write Feedback for {selStudent.userId?.name}</h3>
                    <p style={{ fontSize: 12, color: sc, margin:0 }}>Your notes will be visible to both the student and their parent.</p>
                 </div>
              </div>

              <form onSubmit={handleSubmit} style={{ display:"grid", gap:16 }}>
                 <div>
                    <label style={{ fontSize:11, fontWeight:900, color:C, letterSpacing:1, display:"block", marginBottom:6 }}>PERFORMANCE NOTES</label>
                    <textarea value={text} onChange={e => setText(e.target.value)} placeholder="How is the student performing?..." required
                      style={{ width:"100%", padding:14, borderRadius:16, border:`1.5px solid ${D?"rgba(255,255,255,.1)":"#e2e8f0"}`, background:D?"rgba(255,255,255,.05)":"#f8fafc", color:tc, fontSize:14, fontFamily:"'Nunito',sans-serif", minHeight:90, outline:"none", transition:"all .2s", boxSizing:"border-box" }}
                      onFocus={e => e.target.style.borderColor = C} onBlur={e => e.target.style.borderColor = D?"rgba(255,255,255,.1)":"#e2e8f0"} />
                 </div>

                 <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
                    <div>
                       <label style={{ fontSize:11, fontWeight:900, color:sc, letterSpacing:1, display:"block", marginBottom:6 }}>COGNITIVE RATING (1-5)</label>
                       <div style={{ display:"flex", gap:6 }}>
                          {[1,2,3,4,5].map(v => (
                             <button key={v} type="button" onClick={() => setRating(v)}
                               style={{ flex:1, padding:8, borderRadius:10, border:`1.5px solid ${rating===v?C:D?"rgba(255,255,255,.1)":"#e2e8f0"}`, background:rating===v?C:"transparent", color:rating===v?"#fff":tc, fontWeight:900, fontSize:14, cursor:"pointer" }}>{v}</button>
                          ))}
                       </div>
                    </div>
                    <div>
                       <label style={{ fontSize:11, fontWeight:900, color:sc, letterSpacing:1, display:"block", marginBottom:6 }}>BEHAVIORAL NOTES</label>
                       <input value={behavior} onChange={e => setBehavior(e.target.value)} placeholder="Attention, focus, etc."
                         style={{ width:"100%", padding:12, borderRadius:12, border:`1.5px solid ${D?"rgba(255,255,255,.1)":"#e2e8f0"}`, background:D?"rgba(255,255,255,.05)":"#f8fafc", color:tc, fontSize:13, outline:"none", boxSizing:"border-box" }} />
                    </div>
                 </div>

                 <div>
                    <label style={{ fontSize:11, fontWeight:900, color:sc, letterSpacing:1, display:"block", marginBottom:6 }}>IMPROVEMENT SUGGESTIONS</label>
                    <input value={sug} onChange={e => setSug(e.target.value)} placeholder="Specific tips for improvement..."
                      style={{ width:"100%", padding:12, borderRadius:12, border:`1.5px solid ${D?"rgba(255,255,255,.1)":"#e2e8f0"}`, background:D?"rgba(255,255,255,.05)":"#f8fafc", color:tc, fontSize:13, outline:"none", boxSizing:"border-box" }} />
                 </div>

                 <button type="submit" disabled={loading}
                   style={{ width:"100%", padding:"15px", borderRadius:16, border:"none", background:cfg.gradient, color:"#fff", fontWeight:900, fontSize:15, cursor:"pointer", fontFamily: "'Plus Jakarta Sans',sans-serif", boxShadow:`0 8px 24px ${C}44`, transition: "all .3s" }}>
                   {loading ? "🚀 Sending..." : "📢 Post Feedback & Notify Parent/Student"}
                 </button>
              </form>
           </div>

           {/* History */}
           <div style={{ background: D ? "rgba(255,255,255,.03)" : "#fff", border: `1.5px solid ${D ? "rgba(255,255,255,.08)" : "#f1f5f9"}`, borderRadius:24, padding: "24px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
                 <span style={{ fontSize:20 }}>📋</span>
                 <h4 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:17, color:tc, margin:0 }}>Previous Feedback</h4>
              </div>
              
              {existingFeedback.length === 0 ? (
                <div style={{ textAlign:"center", padding:30, color:sc, fontSize:13 }}>No feedback history for this student.</div>
              ) : (
                <div style={{ display:"grid", gap:14 }}>
                   {existingFeedback.map(f => (
                     <div key={f._id} style={{ background: D?"rgba(255,255,255,.03)":"#f8fafc", padding:16, borderRadius:18, border:`1px solid ${D?"rgba(255,255,255,.05)":"#f1f5f9"}` }}>
                        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                           <span style={{ fontSize:11, fontWeight:800, color:sc }}>{new Date(f.createdAt).toLocaleDateString()}</span>
                           <span style={{ fontSize:11, background:C+"20", color:C, borderRadius:50, padding:"2px 8px", fontWeight:900 }}>⭐ {f.cognitiveRating}/5</span>
                        </div>
                        <p style={{ fontSize:13, color:tc, margin:0, fontWeight:600 }}>{f.feedbackText}</p>
                        {f.improvementSuggestions && <div style={{ fontSize:11, color:sc, marginTop:8, borderLeft:`2px solid ${C}`, paddingLeft:8 }}>💡 {f.improvementSuggestions}</div>}
                     </div>
                   ))}
                </div>
              )}
           </div>
        </div>
      )}
    </div>
  );
}

export default function TeacherDashboard() {
  const cfg = ROLE_CFG.teacher;
  return (
    <DashboardLayout cfg={cfg}>
      {(props) => <DashTeacherContent {...props} />}
    </DashboardLayout>
  );
}
