/* ═══════════════════════════════════════════════════════════════════
   📚 TEACHER HOME — Premium 5-Row Dashboard
   Route: /teacher/dashboard
   ALL data from backend — graceful fallback only on API error
═══════════════════════════════════════════════════════════════════ */
import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getStudents, getAssignments, getDashboardAnalytics, getAllProgress, getPlannerEvents } from '../../services/teacherService';
import { onProgressUpdated } from '../../services/notificationSocket.js';

/* ── DashCard: shared wrapper with staggered fadeUp ── */
function DashCard({ children, delay = 0, style = {} }) {
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), 60 + delay * 80); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{
      background: 'rgba(255,255,255,.035)', border: '1px solid rgba(255,255,255,.07)',
      borderRadius: 22, padding: 24, overflow: 'hidden',
      transition: 'all .5s cubic-bezier(.4,0,.2,1)',
      opacity: vis ? 1 : 0, transform: vis ? 'translateY(0)' : 'translateY(18px)',
      ...style,
    }}>{children}</div>
  );
}

/* ── Animated count-up ── */
function CountUp({ to, dur = 1100 }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const n = typeof to === 'string' ? parseInt(to) || 0 : (to || 0);
    if (n === 0) { setV(0); return; }
    const steps = 28, inc = n / steps;
    let step = 0;
    const t = setInterval(() => { step++; setV(Math.min(Math.round(inc * step), n)); if (step >= steps) clearInterval(t); }, dur / steps);
    return () => clearInterval(t);
  }, [to, dur]);
  return v;
}

/* ── SVG Donut ── */
function DonutChart({ data, size = 140 }) {
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const COL = ['#d97706', '#7c3aed', '#3b82f6', '#10b981', '#ef4444', '#ec4899', '#06b6d4'];
  let cum = 0;
  return (
    <svg width={size} height={size} viewBox="0 0 42 42" style={{ display: 'block', margin: '0 auto' }}>
      <circle cx="21" cy="21" r="15.9" fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="3.8" />
      {data.map((d, i) => {
        const pct = (d.count / total) * 100;
        const off = 100 - cum + 25;
        cum += pct;
        return <circle key={i} cx="21" cy="21" r="15.9" fill="none" stroke={COL[i % COL.length]} strokeWidth="3.8" strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={off} strokeLinecap="round" style={{ transition: 'all 1s ease' }} />;
      })}
      <text x="21" y="22" textAnchor="middle" fill="#fff" fontSize="6" fontWeight="900" fontFamily="'Plus Jakarta Sans',sans-serif">{total}</text>
      <text x="21" y="27" textAnchor="middle" fill="rgba(255,255,255,.35)" fontSize="2.6">activities</text>
    </svg>
  );
}

/* ── Mini Calendar ── */
function MiniCal({ events = [] }) {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth();
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const MN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const cells = Array.from({ length: first }, () => null).concat(Array.from({ length: days }, (_, i) => i + 1));
  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 900, color: '#d97706', letterSpacing: 1, marginBottom: 10, textAlign: 'center' }}>{MN[m]} {y}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 3 }}>
        {['S','M','T','W','T','F','S'].map((d, i) => <div key={i} style={{ textAlign:'center', fontSize:10, fontWeight:900, color:'rgba(255,255,255,.3)', padding:3 }}>{d}</div>)}
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} />;
          const isToday = d === now.getDate();
          const has = events.some(e => { const dt = new Date(e); return dt.getDate() === d && dt.getMonth() === m; });
          return (
            <div key={d} style={{ textAlign:'center', fontSize:11, fontWeight: isToday ? 900 : 600, color: isToday ? '#d97706' : '#fff', background: isToday ? 'rgba(217,119,6,.2)' : 'transparent', borderRadius: 7, padding:'4px 0', position:'relative' }}>
              {d}
              {has && <div style={{ position:'absolute', bottom:1, left:'50%', transform:'translateX(-50%)', width:5, height:5, borderRadius:'50%', background:'#10b981' }} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════ */
const LEVEL_NAMES = { 1:'Beginner', 2:'Explorer', 3:'Achiever', 4:'Master', 5:'Champion' };
const LEVEL_COLORS = { 1:'#3b82f6', 2:'#10b981', 3:'#f59e0b', 4:'#ef4444', 5:'#7c3aed' };
const MOOD_MAP = { happy:'😄', good:'🙂', okay:'😐', meh:'😕', sad:'😢' };
const DAYS_SHORT = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

export default function TeacherHome() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [tick, setTick] = useState(0);
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [hovRow, setHovRow] = useState(null);

  /* ── Fetch ALL data from backend ── */
  const { data: studentsRes, isLoading: sL, isError: sE } = useQuery({ refetchInterval: 30000,  queryKey: ['teacherStudents'], queryFn: getStudents });
  const { data: assignmentsRes, isLoading: aL, isError: aE } = useQuery({ refetchInterval: 30000,  queryKey: ['teacherAssignments'], queryFn: getAssignments });
  const { data: progressRes, isLoading: pL } = useQuery({ refetchInterval: 30000,  queryKey: ['teacherProgressAll'], queryFn: getAllProgress });
  const { data: plannerRes } = useQuery({ refetchInterval: 30000,  queryKey: ['teacherPlanner'], queryFn: getPlannerEvents });
  const { data: analyticsRes, isLoading: anL, isError: anE } = useQuery({ refetchInterval: 30000, 
    queryKey: ['teacherDashAnalytics'],
    queryFn: getDashboardAnalytics,
    staleTime: 30000,
    retry: 2,
  });

  useEffect(() => {
    const unsub = onProgressUpdated(() => {
      qc.invalidateQueries({ queryKey: ['teacherStudents'] });
      qc.invalidateQueries({ queryKey: ['teacherAssignments'] });
      qc.invalidateQueries({ queryKey: ['teacherProgressAll'] });
      qc.invalidateQueries({ queryKey: ['teacherDashAnalytics'] });
    });
    return () => {
      unsub();
    };
  }, [qc]);

  const students = studentsRes?.data?.students || [];
  const assignments = assignmentsRes?.data?.assignments || [];
  const progressData = progressRes?.data?.progress || [];
  const an = analyticsRes?.data || {};

  /* ═══ COMPUTE REAL STATS FROM DATABASE ═══ */
  const totalStudents = an.totalStudents || students.length;
  // Compute active today from progress data if not available in an
  const activeToday = an.activeToday || (() => {
      const today = new Date();
      today.setHours(0,0,0,0);
      const activeIds = new Set(progressData.filter(p => new Date(p.sessionDate) >= today).map(p => String(p.studentId?._id)));
      return activeIds.size;
  })();
  // pending feedback disabled by design
  const pendingReviews = 0;
  const completedAssignments = progressData; // Progress is inherently completed tasks!
  const avgAcc = Number.isFinite(an.classAvgAccuracy)
    ? an.classAvgAccuracy
    : (completedAssignments.length
      ? Math.round(completedAssignments.reduce((s, a) => s + (a.accuracy || 0), 0) / completedAssignments.length)
      : 0);
  /* ═══ COMPUTE ALL DYNAMIC STATS FROM REAL DATA ═══ */

  // Weekly accuracy — group completed assignments by day-of-week
  const weeklyAcc = (() => {
    if (an.weeklyAccuracy?.some(v => v > 0)) return an.weeklyAccuracy;
    const buckets = [[], [], [], [], [], [], []]; // Mon-Sun
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    completedAssignments.filter(a => new Date(a.sessionDate) >= oneWeekAgo).forEach(a => {
      const d = new Date(a.sessionDate);
      const day = d.getDay(); // 0=Sun
      const idx = day === 0 ? 6 : day - 1; // Mon=0 .. Sun=6
      buckets[idx].push(a.accuracy || 0);
    });
    return buckets.map(b => b.length ? Math.round(b.reduce((x, v) => x + v, 0) / b.length) : 0);
  })();

  // Skill breakdown — group by cognitiveSkillPracticed
  const skills = (() => {
    if (an.skillBreakdown?.length) return an.skillBreakdown;
    const map = {};
    completedAssignments.forEach(a => {
      const skill = a.cognitiveSkillPracticed || a.activityId?.cognitiveSkills?.[0] || 'General';
      if (!map[skill]) map[skill] = { skill, total: 0, count: 0 };
      map[skill].total += a.accuracy || 0;
      map[skill].count++;
    });
    return Object.values(map).map(s => ({ skill: s.skill, avg: Math.round(s.total / s.count), count: s.count })).sort((a, b) => b.count - a.count).slice(0, 6);
  })();

  // Level distribution — from student.currentLevel
  const levelDist = (() => {
    if (an.levelDistribution?.length) return an.levelDistribution;
    const map = {};
    students.forEach(s => {
      const lvl = s.currentLevel || 1;
      map[lvl] = (map[lvl] || 0) + 1;
    });
    return Object.entries(map).map(([level, count]) => ({ level: Number(level), count })).sort((a, b) => a.level - b.level);
  })();

  // Activity types — from completed assignments
  const actTypes = (() => {
    if (an.activityTypes?.length) return an.activityTypes;
    const map = {};
    completedAssignments.forEach(a => {
      const type = a.activityId?.type || 'Other';
      map[type] = (map[type] || 0) + 1;
    });
    return Object.entries(map).map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count);
  })();

  const pendingFb = [];

  // Mood data
  const moodData = an.moodSummary || { sad: 0, meh: 0, okay: 0, good: 0, happy: 0 };

  // Recent feed — from latest progress records
  const recentFeed = (() => {
    if (an.recentFeed?.length) return an.recentFeed;
    return progressData
      .slice(0, 8)
      .map(p => ({
        student: p.studentId?.userId?.name || 'Student',
        photo: p.studentId?.userId?.profilePhoto || '',
        activity: p.activityId?.title || 'Activity',
        type: p.activityId?.type || '',
        accuracy: p.accuracy || 0,
        stars: p.starsEarned || 0,
        time: p.sessionDate,
      }));
  })();

  const anStudents = an.students || [];
  
  // Today's dynamic tasks
  const todaysTasks = (() => {
    let tasks = [];
    if (plannerRes?.data?.events) {
      const today = new Date();
      today.setHours(0,0,0,0);
      const tomorrow = new Date(today.getTime() + 86400000);
      tasks = plannerRes.data.events
        .filter(e => {
            const edate = new Date(e.date);
            return e.type === 'task' || (edate >= today && edate < tomorrow);
        })
        .map(t => ({
           t: t.title,
           s: t.completed ? 'done' : (new Date(t.date) < new Date() ? 'urgent' : 'pending'),
           i: t.type === 'deadline' ? '⏳' : (t.type === 'meeting' ? '👥' : '📋')
        }));
    }
    
    // Add built-in priority tasks if applicable and we lack general tasks
    if (tasks.length < 4) {
       // pending feedback disabled by design
       if (activeToday > 0 && !tasks.find(x => x.i === '👀')) tasks.push({ t:`Check on ${activeToday} active students`, s: 'done', i:'👀' });
    }
    
    // Fill the rest with fallback system tasks if entirely empty
    if (tasks.length === 0) {
      tasks.push({ t:'Update weekly planner', s:'pending', i:'📅' });
      tasks.push({ t:'Send parent notifications', s:'done', i:'📧' });
    }
    return tasks.slice(0, 4);
  })();

  /* ── Ticker ── */
  const tickerItems = [
    `👨🎓 ${totalStudents} students enrolled in your class`,
    `📊 Class average accuracy: ${avgAcc}%`,
    `⚡ ${activeToday} students active today`,
  ];
  useEffect(() => { const t = setInterval(() => setTick(p => (p + 1) % tickerItems.length), 3500); return () => clearInterval(t); }, [tickerItems.length]);

  /* ── Loading ── */
  if (sL || aL) return (
    <div style={{ textAlign:'center', padding:80, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
      <div style={{ fontSize:52, marginBottom:16, animation:'pulse 1.5s infinite' }}>📚</div>
      <div style={{ fontSize:20, fontWeight:700, color:'#e8e8f8' }}>Loading Classroom...</div>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
    </div>
  );

  /* ── Overdue feedback ── */
  const overdue = [];

  /* ═══════════════════════════════════════════════════════════
     RENDER — Premium 5-Row Dashboard
  ═══════════════════════════════════════════════════════════ */
  return (
    <div style={{ display:'grid', gap:20, fontFamily:"'Inter',sans-serif" }}>
      <style>{`
        @keyframes fIT{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
      `}</style>

      {/* pending feedback disabled by design */}

      {/* ═══ ROW 1: 4 Stat Cards ═══ */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
        {[
          { ico:'👨‍🎓', val:totalStudents, lbl:'Total Students', col:'#7c3aed', pct:100 },
          { ico:'⚡', val:activeToday, lbl:'Active Today', col:'#10b981', pct: totalStudents ? Math.round((activeToday/totalStudents)*100) : 0 },
          { ico:'📌', val:assignments.length, lbl:'Assignments', col:'#8b5cf6', pct: 100 },
          { ico:'📊', val:avgAcc, lbl:'Avg Accuracy', col:'#d97706', pct:avgAcc, suf:'%' },
        ].map((s,i) => (
          <DashCard key={i} delay={i} style={{ textAlign:'center', position:'relative', cursor:'default' }}>
            <div style={{ position:'absolute', bottom:0, left:0, right:0, height:`${Math.max(s.pct,6)}%`, background:`linear-gradient(180deg,${s.col}22,${s.col}06)`, transition:'height 1.4s cubic-bezier(.4,0,.2,1)', borderRadius:'0 0 22px 22px' }} />
            <div style={{ position:'relative', zIndex:1 }}>
              <div style={{ fontSize:36, marginBottom:8 }}>{s.ico}</div>
              <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:40, fontWeight:900, color:s.col, lineHeight:1 }}>
                <CountUp to={s.val} />{s.suf || ''}
              </div>
              <div style={{ fontSize:14, fontWeight:800, color:'rgba(255,255,255,.45)', letterSpacing:.5, marginTop:8 }}>{s.lbl}</div>
              <div style={{ marginTop:12, height:6, background:'rgba(255,255,255,.06)', borderRadius:50, overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${Math.min(s.pct,100)}%`, background:`linear-gradient(90deg,${s.col},${s.col}aa)`, borderRadius:50, transition:'width 1.4s cubic-bezier(.4,0,.2,1)', boxShadow:`0 0 10px ${s.col}55` }} />
              </div>
            </div>
          </DashCard>
        ))}
      </div>

      {/* ═══ ROW 2: Weekly Chart + Today's Tasks + Mini Calendar ═══ */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 220px', gap:16 }}>
        {/* Weekly Accuracy */}
        <DashCard delay={4}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <span style={{ fontSize:14, fontWeight:900, color:'#d97706', letterSpacing:1 }}>📊 WEEKLY ACCURACY</span>
            <span style={{ fontSize:12, color:'#10b981', fontWeight:800 }}>7 Day View</span>
          </div>
          <div style={{ display:'flex', alignItems:'flex-end', gap:10, height:110, padding:'0 4px' }}>
            {weeklyAcc.map((v,i) => (
              <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:5 }}>
                <div style={{ fontSize:11, fontWeight:900, color:'#d97706' }}>{v}%</div>
                <div style={{ width:'100%', background:`linear-gradient(180deg,#d97706,#f59e0b)`, borderRadius:'5px 5px 0 0', height:`${Math.max(v,3)}%`, opacity:.5+(i/7)*.5, transition:'height .8s ease', minHeight: v > 0 ? 4 : 1 }} />
                <div style={{ fontSize:10, fontWeight:800, color:'rgba(255,255,255,.35)' }}>{DAYS_SHORT[i]}</div>
              </div>
            ))}
          </div>
          {weeklyAcc.every(v => v === 0) && <div style={{ textAlign:'center', color:'rgba(255,255,255,.25)', fontSize:13, marginTop:8 }}>No data this week yet</div>}
        </DashCard>

        {/* Today's Tasks */}
        <DashCard delay={5}>
          <div style={{ fontSize:14, fontWeight:900, color:'#3b82f6', letterSpacing:1, marginBottom:14 }}>📋 TODAY'S TASKS</div>
          {todaysTasks.map((tk,j) => {
            const STC = { urgent:{bg:'#ef444420',col:'#ef4444',label:'URGENT'}, pending:{bg:'#f59e0b20',col:'#f59e0b',label:'PENDING'}, done:{bg:'#10b98120',col:'#10b981',label:'DONE'} };
            const st = STC[tk.s];
            return (
              <div key={j} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 12px', borderRadius:14, marginBottom:6, background: hovRow===`t${j}` ? 'rgba(255,255,255,.05)' : 'transparent', transition:'all .2s', cursor:'default' }}
                onMouseEnter={() => setHovRow(`t${j}`)} onMouseLeave={() => setHovRow(null)}>
                <span style={{ fontSize:20 }}>{tk.i}</span>
                <div style={{ flex:1, fontSize:14, fontWeight:700, color: tk.s==='done' ? 'rgba(255,255,255,.35)' : '#e8e8f8', textDecoration: tk.s==='done' ? 'line-through' : 'none' }}>{tk.t}</div>
                <span style={{ fontSize:10, fontWeight:900, background:st.bg, color:st.col, borderRadius:50, padding:'3px 10px' }}>{st.label}</span>
              </div>
            );
          })}
        </DashCard>

        {/* Mini Calendar */}
        <DashCard delay={6}>
          <MiniCal events={[]} />
        </DashCard>
      </div>

      {/* ═══ ROW 3: Student Table + Skill Breakdown ═══ */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:16 }}>
        {/* Student Table */}
        <DashCard delay={7} style={{ overflow:'auto' }}>
          <div style={{ fontSize:14, fontWeight:900, color:'#7c3aed', letterSpacing:1, marginBottom:14 }}>👨‍🎓 STUDENT OVERVIEW</div>
          {students.length === 0 ? (
            <div style={{ textAlign:'center', padding:40, color:'rgba(255,255,255,.3)' }}>
              <div style={{ fontSize:44, marginBottom:10 }}>👨‍🎓</div>
              <div style={{ fontSize:16, fontWeight:800, color:'rgba(255,255,255,.5)' }}>No students assigned yet</div>
              <div style={{ fontSize:13, marginTop:4 }}>Register students to see their data here</div>
            </div>
          ) : (
            <>
              <table style={{ width:'100%', borderCollapse:'separate', borderSpacing:'0 5px' }}>
                <thead>
                  <tr>{['Student','Level','Accuracy','Stars','Streak','Status'].map(h => (
                    <th key={h} style={{ fontSize:11, fontWeight:900, color:'rgba(255,255,255,.35)', letterSpacing:1, padding:'8px 12px', textAlign:'left', borderBottom:'1px solid rgba(255,255,255,.05)' }}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {students.slice(0,8).map((s,i) => {
                    const name = s.userId?.name || 'Student';
                    const lvl = s.currentLevel || 1;
                    const comps = assignments.filter(a => String(a.studentId?._id) === String(s._id) && a.isCompleted && a.accuracy != null);
                    const acc = comps.length ? Math.round(comps.reduce((x,a) => x + a.accuracy, 0) / comps.length) : 0;
                    const isActive = s.lastActivityDate && (Date.now() - new Date(s.lastActivityDate).getTime()) < 86400000;
                    return (
                      <tr key={s._id}
                        onClick={() => navigate('/teacher/progress')}
                        style={{ cursor:'pointer', background: hovRow===`s${i}` ? 'rgba(255,255,255,.04)' : 'transparent', transition:'all .2s' }}
                        onMouseEnter={() => setHovRow(`s${i}`)} onMouseLeave={() => setHovRow(null)}>
                        <td style={{ padding:'10px 12px', borderRadius:'12px 0 0 12px' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                            <div style={{ width:34, height:34, borderRadius:'50%', background:LEVEL_COLORS[lvl]+'22', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:900, color:LEVEL_COLORS[lvl], flexShrink:0, overflow:'hidden' }}>
                              {s.userId?.profilePhoto ? <img src={s.userId.profilePhoto} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} /> : name[0]}
                            </div>
                            <span style={{ fontSize:14, fontWeight:800, color:'#e8e8f8' }}>{name}</span>
                          </div>
                        </td>
                        <td style={{ padding:'10px 12px' }}>
                          <span style={{ fontSize:11, fontWeight:900, background:LEVEL_COLORS[lvl]+'20', color:LEVEL_COLORS[lvl], borderRadius:50, padding:'4px 12px', whiteSpace:'nowrap' }}>Lv{lvl} {LEVEL_NAMES[lvl]||''}</span>
                        </td>
                        <td style={{ padding:'10px 12px' }}>
                          <span style={{ fontSize:14, fontWeight:900, color: acc>=80?'#10b981':acc>=50?'#f59e0b':'#ef4444', background:(acc>=80?'#10b981':acc>=50?'#f59e0b':'#ef4444')+'15', borderRadius:10, padding:'4px 12px' }}>{acc}%</span>
                        </td>
                        <td style={{ padding:'10px 12px', fontSize:14, color:'#fbbf24', fontWeight:700 }}>⭐ {s.totalStars||0}</td>
                        <td style={{ padding:'10px 12px', fontSize:14, color:'#e8e8f8', fontWeight:700 }}>🔥 {s.streakDays||0}d</td>
                        <td style={{ padding:'10px 12px', borderRadius:'0 12px 12px 0' }}>
                          <span style={{ fontSize:11, fontWeight:900, background: isActive?'#10b98120':'#ef444420', color: isActive?'#10b981':'#ef4444', borderRadius:50, padding:'4px 12px' }}>{isActive ? '● Online' : '○ Offline'}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {students.length > 8 && <div style={{ textAlign:'center', fontSize:13, color:'rgba(255,255,255,.4)', marginTop:10, cursor:'pointer', fontWeight:700 }} onClick={() => navigate('/teacher/students')}>View all {students.length} students →</div>}
            </>
          )}
        </DashCard>

        {/* Skill Breakdown + Level Distribution */}
        <div style={{ display:'grid', gap:16 }}>
          <DashCard delay={8}>
            <div style={{ fontSize:14, fontWeight:900, color:'#06b6d4', letterSpacing:1, marginBottom:14 }}>🧠 SKILL BREAKDOWN</div>
            {skills.length === 0 ? (
              <div style={{ textAlign:'center', padding:20, color:'rgba(255,255,255,.25)', fontSize:13 }}>No skill data yet — students need to complete activities</div>
            ) : skills.slice(0,6).map((sk,i) => (
              <div key={i} style={{ marginBottom:12 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                  <span style={{ fontSize:13, fontWeight:800, color:'#e8e8f8' }}>{sk.skill}</span>
                  <span style={{ fontSize:13, fontWeight:900, color:'#06b6d4' }}>{sk.avg}%</span>
                </div>
                <div style={{ height:8, background:'rgba(255,255,255,.05)', borderRadius:50 }}>
                  <div style={{ height:'100%', width:`${sk.avg}%`, background:'linear-gradient(90deg,#06b6d4,#3b82f6)', borderRadius:50, transition:'width 1s ease', boxShadow:'0 0 8px #06b6d455' }} />
                </div>
              </div>
            ))}
          </DashCard>

          <DashCard delay={9}>
            <div style={{ fontSize:14, fontWeight:900, color:'#f59e0b', letterSpacing:1, marginBottom:12 }}>📊 LEVEL DISTRIBUTION</div>
            {levelDist.length === 0 ? (
              <div style={{ textAlign:'center', padding:20, color:'rgba(255,255,255,.25)', fontSize:13 }}>No level data yet</div>
            ) : (
              <div style={{ display:'flex', gap:10, alignItems:'flex-end' }}>
                {levelDist.map((l,i) => {
                  const max = Math.max(...levelDist.map(x => x.count), 1);
                  return (
                    <div key={i} style={{ flex:1, textAlign:'center' }}>
                      <div style={{ height:55, display:'flex', alignItems:'flex-end', justifyContent:'center' }}>
                        <div style={{ width:'65%', height:`${Math.max((l.count/max)*100,8)}%`, background:LEVEL_COLORS[l.level]||'#d97706', borderRadius:'5px 5px 0 0', transition:'height 1s ease' }} />
                      </div>
                      <div style={{ fontSize:12, fontWeight:900, color:LEVEL_COLORS[l.level]||'#d97706', marginTop:5 }}>Lv{l.level}</div>
                      <div style={{ fontSize:11, color:'rgba(255,255,255,.4)', fontWeight:700 }}>{l.count} students</div>
                    </div>
                  );
                })}
              </div>
            )}
          </DashCard>
        </div>
      </div>

      {/* ═══ ROW 4: Activity Donut + Recent Feed ═══ */}
      <div style={{ display:'grid', gridTemplateColumns:'220px 1fr', gap:16 }}>
        {/* Activity Donut */}
        <DashCard delay={10}>
          <div style={{ fontSize:12, fontWeight:900, color:'#7c3aed', letterSpacing:1, marginBottom:12, textAlign:'center' }}>🎯 ACTIVITY TYPES</div>
          {actTypes.length === 0 ? (
            <div style={{ textAlign:'center', padding:20, color:'rgba(255,255,255,.25)', fontSize:13 }}>No activity data yet</div>
          ) : (
            <>
              <DonutChart data={actTypes} size={130} />
              <div style={{ marginTop:12 }}>
                {actTypes.slice(0,5).map((a,i) => {
                  const COL = ['#d97706','#7c3aed','#3b82f6','#10b981','#ef4444'];
                  return (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:5 }}>
                      <div style={{ width:10, height:10, borderRadius:'50%', background:COL[i], flexShrink:0 }} />
                      <span style={{ fontSize:11, color:'rgba(255,255,255,.5)', flex:1 }}>{a.type}</span>
                      <span style={{ fontSize:12, fontWeight:900, color:'#e8e8f8' }}>{a.count}</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </DashCard>

        {/* Recent Feed */}
        <DashCard delay={11}>
          <div style={{ fontSize:14, fontWeight:900, color:'#10b981', letterSpacing:1, marginBottom:14 }}>⚡ LIVE ACTIVITY FEED</div>
          {recentFeed.length === 0 ? (
            <div style={{ textAlign:'center', padding:28, color:'rgba(255,255,255,.25)' }}>
              <div style={{ fontSize:40, marginBottom:8 }}>📡</div>
              <div style={{ fontSize:15, fontWeight:800, color:'rgba(255,255,255,.5)' }}>No recent activity</div>
              <div style={{ fontSize:13, marginTop:4 }}>Activity will appear here when students complete tasks</div>
            </div>
          ) : recentFeed.slice(0,5).map((f,i) => {
            const timeAgo = (() => {
              const ms = Date.now() - new Date(f.time).getTime();
              const mins = Math.floor(ms/60000);
              if (mins < 60) return `${mins}m ago`;
              const hrs = Math.floor(mins/60);
              if (hrs < 24) return `${hrs}h ago`;
              return `${Math.floor(hrs/24)}d ago`;
            })();
            return (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 0', borderBottom: i<4 ? '1px solid rgba(255,255,255,.04)' : 'none' }}>
                <div style={{ width:30, height:30, borderRadius:10, background:'#10b98122', overflow:'hidden', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:900, color:'#10b981', flexShrink:0 }}>
                  {f.photo ? <img src={f.photo} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} /> : (f.student||'S')[0]}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13, fontWeight:800, color:'#e8e8f8' }}>{f.student}</div>
                  <div style={{ fontSize:11, color:'rgba(255,255,255,.35)' }}>{f.activity} · {timeAgo}</div>
                </div>
                <div style={{ fontSize:13, fontWeight:900, color: f.accuracy>=80 ? '#10b981' : '#f59e0b' }}>{f.accuracy}%</div>
                <div style={{ fontSize:13 }}>{'⭐'.repeat(Math.min(f.stars||0,3))}</div>
              </div>
            );
          })}
        </DashCard>
      </div>

      {/* ═══ ROW 5: Quick Actions + Class Mood ═══ */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:16 }}>
        {/* Quick Actions */}
        <DashCard delay={13}>
          <div style={{ fontSize:14, fontWeight:900, color:'#d97706', letterSpacing:1, marginBottom:16 }}>⚡ QUICK ACTIONS</div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
            {[
              { i:'📝', l:'Give Feedback', c:'#ef4444', to:'/teacher/feedback' },
              { i:'📋', l:'Assign Activity', c:'#3b82f6', to:'/teacher/assign-activities' },
              { i:'👨‍🎓', l:'Register Student', c:'#7c3aed', to:'/teacher/students/register' },
              { i:'📅', l:'Open Planner', c:'#10b981', to:'/teacher/schedule' },
              { i:'📊', l:'View Reports', c:'#f59e0b', to:'/teacher/analytics' },
              { i:'🤖', l:'AI Insights', c:'#06b6d4', to:'/teacher/ai-recommendations' },
            ].map((a,j) => (
              <div key={j} onClick={() => navigate(a.to)}
                style={{ background:a.c+'10', border:`1px solid ${a.c}30`, borderRadius:16, padding:'18px 12px', textAlign:'center', cursor:'pointer', transition:'all .25s' }}
                onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow=`0 8px 24px ${a.c}22`; e.currentTarget.style.borderColor=a.c+'66'; }}
                onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none'; e.currentTarget.style.borderColor=a.c+'30'; }}>
                <div style={{ fontSize:28, marginBottom:8 }}>{a.i}</div>
                <div style={{ fontSize:13, fontWeight:800, color:a.c }}>{a.l}</div>
              </div>
            ))}
          </div>
        </DashCard>

        {/* Class Mood */}
        <DashCard delay={14}>
          <div style={{ fontSize:14, fontWeight:900, color:'#ec4899', letterSpacing:1, marginBottom:16 }}>🌈 CLASS MOOD TODAY</div>
          {/* Summary counts */}
          <div style={{ display:'flex', gap:10, justifyContent:'center', marginBottom:18 }}>
            {Object.entries(MOOD_MAP).map(([k, emoji]) => (
              <div key={k} style={{ textAlign:'center', flex:1 }}>
                <div style={{ fontSize:30, marginBottom:3 }}>{emoji}</div>
                <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:22, fontWeight:900, color:'#e8e8f8' }}>{moodData[k]||0}</div>
                <div style={{ fontSize:10, fontWeight:800, color:'rgba(255,255,255,.35)', textTransform:'capitalize' }}>{k}</div>
              </div>
            ))}
          </div>
          {/* Per-student mood grid */}
          <div style={{ fontSize:12, fontWeight:900, color:'rgba(255,255,255,.3)', letterSpacing:1, marginBottom:8 }}>STUDENT MOODS</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
            {(anStudents.length ? anStudents : students).slice(0,12).map((s,i) => {
              const studentMood = s.mood || null;
              return (
                <div key={i} style={{ background:'rgba(255,255,255,.04)', borderRadius:12, padding:'5px 10px', display:'flex', alignItems:'center', gap:6, fontSize:12 }}>
                  <span style={{ fontWeight:800, color:'rgba(255,255,255,.55)' }}>{(s.name || s.userId?.name || 'S').split(' ')[0]}</span>
                  <span style={{ fontSize:16 }}>{studentMood ? (MOOD_MAP[studentMood] || '😐') : '—'}</span>
                </div>
              );
            })}
            {students.length === 0 && <div style={{ fontSize:13, color:'rgba(255,255,255,.25)' }}>No students to show</div>}
          </div>
        </DashCard>
      </div>
    </div>
  );
}
