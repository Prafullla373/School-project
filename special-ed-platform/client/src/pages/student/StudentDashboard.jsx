import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getGamification, getMyProgress, getAssignedActivities, getAssignedWorksheets, startActivity, completeActivity, submitWorksheet, getDashboard, getTodayMood, logMood, getStudentAnnouncements } from '../../services/studentService';
import { useQueryClient } from '@tanstack/react-query';
import { DashboardLayout, ROLE_CFG, SearchAndCards, FeedbackSection, useStagger } from '../../components/dashboard/DashboardShared.jsx';
import WorksheetLibrarySection from './WorksheetLibrarySection.jsx';
import StudentHome from './StudentHome.jsx';
import StudentFeedback from './StudentFeedback.jsx';
import FloatingAccessibility from '../../components/FloatingAccessibility.jsx';
import ActivityEngine from '../../components/activities/ActivityEngine.jsx';
import StudentAnnouncements from './StudentAnnouncements.jsx';
import useDashboardData from '../../hooks/useDashboardData.js';
import DashboardStatCards from './dashboard/DashboardStatCards.jsx';
import TestimonialForm from '../../components/dashboard/TestimonialForm.jsx';
import WeeklyStarsChart from './dashboard/WeeklyStarsChart.jsx';
import ActivityTypeDonut from './dashboard/ActivityTypeDonut.jsx';
import CognitiveSkillBars from './dashboard/CognitiveSkillBars.jsx';
import AccuracyTrendLine from './dashboard/AccuracyTrendLine.jsx';
import LearningTimeChart from './dashboard/LearningTimeChart.jsx';
import ActivityHeatmap from './dashboard/ActivityHeatmap.jsx';
import StreakCalendar from './dashboard/StreakCalendar.jsx';
import TodaysMissions from './dashboard/TodaysMissions.jsx';
import RecentBadges from './dashboard/RecentBadges.jsx';
import { staggerContainer, fadeInUp } from '../../utils/animations.js';
import { motion } from 'framer-motion';
import NotificationBanner from './dashboard/NotificationBanner.jsx';
import { getStudentNotifications } from '../../services/studentDashboard.service.js';
import MyRewards from './MyRewards.jsx';
import { onNewNotification, onProgressUpdated } from '../../services/notificationSocket.js';

/* ════════════════════════════════════════════════════════════════
   🎒 STUDENT DASHBOARD — Dynamic data from API
════════════════════════════════════════════════════════════════ */
function DashStudentContent({ user, cfg, darkMode, activePage, setBannerStats, setBannerMeta, setBannerMood, setBannerMoodCb, onToggleDark }) {
  const canvasRef = useRef(null);
  const [xpFill, setXpFill] = useState(0);
  const [burst, setBurst]   = useState(false);
  const [cnt, setCnt]       = useState(0);
  const qc = useQueryClient();

  /* ── Fetch real data ── */
  const { data: gamificationRes, isLoading: gL } = useQuery({ refetchInterval: 1000,  queryKey: ['gamification'], queryFn: getGamification });
  const { data: progressRes } = useQuery({ refetchInterval: 1000,  queryKey: ['myProgress'], queryFn: getMyProgress });
  const { data: actRes } = useQuery({ refetchInterval: 1000,  queryKey: ['assignedActivities'], queryFn: getAssignedActivities });
  const { data: workRes } = useQuery({ refetchInterval: 1000,  queryKey: ['assignedWorksheets'], queryFn: getAssignedWorksheets });
  const dashData = useDashboardData();
  const isHomePage = !activePage || activePage === 'home';
  const { data: notifData, refetch: refetchNotifs } = useQuery({
    queryKey: ['myNotifications', isHomePage ? 'home' : 'other'],
    queryFn: () => getStudentNotifications(isHomePage ? 'home' : undefined),
    enabled: !!user,
    refetchInterval: 3000
  });

  useEffect(() => {
    if (!user) return undefined;
    const unsub = onNewNotification(() => {
      refetchNotifs();
    });
    return () => {
      unsub();
    };
  }, [user, refetchNotifs]);

  useEffect(() => {
    if (!user) return undefined;
    const unsub = onProgressUpdated(() => {
      qc.invalidateQueries({ queryKey: ['assignedActivities'] });
      qc.invalidateQueries({ queryKey: ['assignedWorksheets'] });
      qc.invalidateQueries({ queryKey: ['gamification'] });
      qc.invalidateQueries({ queryKey: ['myProgress'] });
      qc.invalidateQueries({ queryKey: ['streakCalendar'] });
      qc.invalidateQueries({ queryKey: ['studentDashboard'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['worksheetLibrary'] });
      qc.invalidateQueries({ queryKey: ['inProgress'] });
      qc.invalidateQueries({ queryKey: ['myBadges'] });
    });
    return () => {
      unsub();
    };
  }, [user, qc]);
  const { data: annData } = useQuery({ queryKey: ['studentAnnouncements'], queryFn: getStudentAnnouncements, enabled: !!user, refetchInterval: 30000 });

  const gData = gamificationRes?.data || { totalStars: 0, totalBadges: 0, currentLevel: 1, worksheetsCompleted: 0, level: { name: 'Beginner', maxStars: 100, maxWorksheets: 15 } };
  const pData = progressRes?.data?.progress || [];
  const activities = actRes?.data?.assignments || [];
  const worksheets = workRes?.data?.worksheets || [];

  const completedToday = pData.filter(p => new Date(p.sessionDate).toDateString() === new Date().toDateString()).length;

  const dynamicTasks = activities.map(a => ({
    i: a.activityId?.thumbnailUrl ? "🖼️" : "🎮",
    n: a.activityId?.title || "Activity",
    s: a.activityId?.cognitiveSkill || "General",
    st: a.starsEarned || 0,
    done: a.isCompleted,
    c: "#a855f7"
  })).concat(worksheets.map(w => ({
    i: "📄",
    n: w.title || "Worksheet",
    s: w.subject || "General",
    st: 0,
    done: false,
    c: "#10b981"
  })));

  const m = {
    level: gData.currentLevel,
    levelName: gData.level?.name || 'Beginner',
    stars: gData.totalStars,
    worksheetsCompleted: gData.worksheetsCompleted || 0,
    next: gData.level?.maxWorksheets || 15,
    streak: gData.streakDays || 0,
    badges: gData.totalBadges,
    doneToday: completedToday,
    total: dynamicTasks.length,
    badge: "🏆 First Step",
    tasks: dynamicTasks.length > 0 ? dynamicTasks.slice(0, 3) : [
      { i: "🎉", n: "Welcome!", s: "Platform", st: 0, done: true, c: "#f59e0b" }
    ],
  };

  /* ── Animated counter (worksheets completed) ── */
  useEffect(() => {
    const target = m.worksheetsCompleted;
    const step = Math.max(1, Math.ceil(target / 60));
    const t = setInterval(() => {
      setCnt(p => { if (p + step >= target) { clearInterval(t); return target; } return p + step; });
    }, 25);
    return () => clearInterval(t);
  }, [m.worksheetsCompleted]);

  /* ── XP bar fill ── */
  useEffect(() => {
    setTimeout(() => {
      setXpFill(Math.min(100, (m.worksheetsCompleted / m.next) * 100));
      setTimeout(() => setBurst(true), 800);
    }, 600);
  }, [m.worksheetsCompleted, m.next]);

  /* ── Push dynamic stats to banner ── */
  useEffect(() => {
    if (!gL) setBannerStats([["⭐", `${m.stars} Stars`], ["🔥", `${m.streak}d Streak`], ["🏆", `${m.badges} Badges`]]);
  }, [gL, m.stars, m.streak, m.badges, setBannerStats]);

  useEffect(() => {
    if (!gL) setBannerMeta({ streak: m.streak, activitiesToday: m.total });
  }, [gL, m.streak, m.total, setBannerMeta]);

  /* ── Mood query + mutation for banner ── */
  const { data: moodRes } = useQuery({ refetchInterval: 1000,  queryKey: ['todayMood'], queryFn: getTodayMood });
  const moodMut = useMutation({ mutationFn: (mood) => logMood(mood), onSuccess: () => qc.invalidateQueries({ queryKey: ['todayMood'] }) });

  useEffect(() => {
    if (moodRes?.data?.mood) setBannerMood(moodRes.data.mood);
    else setBannerMood(null);
  }, [moodRes, setBannerMood]);

  useEffect(() => {
    setBannerMoodCb(() => (mood) => moodMut.mutate(mood));
  }, [setBannerMoodCb, moodMut]);

  /* ── Cosmic canvas ── */
  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext("2d"); let id;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; }; resize(); window.addEventListener("resize", resize);
    const stars = Array.from({ length: 120 }, () => ({ x: Math.random(), y: Math.random(), r: .5 + Math.random() * 2, a: .3 + Math.random() * .7, tw: Math.random() * Math.PI * 2, ts: .02 + Math.random() * .04 }));
    const meteors = Array.from({ length: 3 }, () => ({ x: 1, y: 0, vx: -.003, vy: .004, len: .12, active: false, timer: Math.random() * 200 }));
    const draw = () => {
      const W = c.offsetWidth, H = c.offsetHeight; c.width = W; c.height = H;
      const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "#0a0015"); bg.addColorStop(.5, "#0d0628"); bg.addColorStop(1, "#05091a"); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      [[.2, .3, 200, "#7c3aed"], [.8, .7, 160, "#ec4899"], [.5, .5, 120, "#3b82f6"]].forEach(([rx, ry, r, col]) => { const g = ctx.createRadialGradient(rx * W, ry * H, 0, rx * W, ry * H, r); g.addColorStop(0, col + "22"); g.addColorStop(1, "transparent"); ctx.beginPath(); ctx.arc(rx * W, ry * H, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); });
      stars.forEach(s => { s.tw += s.ts; ctx.globalAlpha = s.a * (.5 + .5 * Math.sin(s.tw)); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2); ctx.fill(); });
      meteors.forEach(mt => { if (!mt.active) { mt.timer--; if (mt.timer <= 0) { mt.active = true; mt.x = 1.1; mt.y = Math.random() * .5; mt.timer = 300 + Math.random() * 400; } return; } mt.x += mt.vx; mt.y += mt.vy; if (mt.x < -mt.len || mt.y > 1) { mt.active = false; return; } const g2 = ctx.createLinearGradient(mt.x * W, mt.y * H, (mt.x + mt.len) * W, (mt.y - mt.len * .5) * H); g2.addColorStop(0, "transparent"); g2.addColorStop(1, "rgba(255,255,255,.8)"); ctx.globalAlpha = 1; ctx.strokeStyle = g2; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mt.x * W, mt.y * H); ctx.lineTo((mt.x + mt.len) * W, (mt.y - mt.len * .5) * H); ctx.stroke(); });
      ctx.globalAlpha = 1; id = requestAnimationFrame(draw);
    }; draw();
    return () => { cancelAnimationFrame(id); window.removeEventListener("resize", resize); };
  }, []);

  if (gL) return <div style={{ textAlign: "center", padding: "60px", color: "#c4b5fd", fontSize: 20 }}>🦄 Loading your dashboard...</div>;

  /* ── Accessibility wrapper — renders on every page ── */
  const pageData = {
    userName: user?.firstName || user?.name?.split(' ')[0] || 'Student',
    activitiesCount: activities.length,
    worksheetsCount: worksheets.length,
    stars: m.stars,
    streak: m.streak,
    badges: m.badges,
    feedbackCount: 0  // will be filled per-page if needed
  };
  const withAccess = (content) => (
    <>
      {isHomePage && (
        <NotificationBanner notifications={notifData?.data?.notifications || notifData?.notifications} onChange={refetchNotifs} />
      )}
      {content}
      <FloatingAccessibility darkMode={darkMode} onToggleDark={onToggleDark} activePage={activePage} pageData={pageData} />
    </>
  );

  /* ── Page: Home ── */
  if (activePage === 'home') {
    return withAccess(<StudentHome cfg={cfg} darkMode={darkMode} user={user} onToggleDark={onToggleDark} />);
  }
  
  /* ── Page: Worksheets ── */
  if (activePage === 'worksheets') {
    return withAccess(<WorksheetLibrarySection cfg={cfg} darkMode={darkMode} user={user} />);
  }

  /* ── Page: Feedback ── */
  if (activePage === 'feedback') {
    return withAccess(<StudentFeedback cfg={cfg} darkMode={darkMode} user={user} />);
  }

  /* ── Page: My Activities (teacher-assigned) ── */
  if (activePage === 'activities') {
    return withAccess(<MyActivitiesSection activities={activities} worksheets={worksheets} darkMode={darkMode} cfg={cfg} user={user} gamification={m} />);
  }

  /* ── Page: Rewards ── */
  if (activePage === 'rewards') {
    return withAccess(
      <MyRewards user={user} cfg={cfg} darkMode={darkMode} />
    );
  }

  /* ── Page: Announcements ── */
  if (activePage === 'announcements') {
    return withAccess(
      <StudentAnnouncements cfg={cfg} darkMode={darkMode} />
    );
  }

  /* ── Page: Testimonial ── */
  if (activePage === 'testimonial') {
    return withAccess(<TestimonialForm cfg={cfg} darkMode={darkMode} />);
  }

  /* ── Page: Progress ── */
  if (activePage === 'progress') {
    /* Compute skill breakdown from pData */
    const skillMap = {};
    pData.forEach(p => {
      const sk = p.cognitiveSkillPracticed || 'General';
      if (!skillMap[sk]) skillMap[sk] = { sum: 0, count: 0, stars: 0 };
      skillMap[sk].sum += (p.accuracy || 0);
      skillMap[sk].count += 1;
      skillMap[sk].stars += (p.starsEarned || 0);
    });
    const skillColors = ['#7c3aed', '#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#8b5cf6'];
    const skills = Object.keys(skillMap).map((sk, i) => ({
      name: sk,
      accuracy: skillMap[sk].count ? Math.round(skillMap[sk].sum / skillMap[sk].count) : 0,
      sessions: skillMap[sk].count,
      stars: skillMap[sk].stars,
      color: skillColors[i % skillColors.length],
    }));

    /* Overall accuracy */
    const overallAcc = pData.length ? Math.round(pData.reduce((s, p) => s + (p.accuracy || 0), 0) / pData.length) : 0;
    const totalStarsEarned = pData.reduce((s, p) => s + (p.starsEarned || 0), 0);
    const totalSessions = pData.length;

    /* Recent sessions (last 7) */
    const recentSessions = [...pData]
      .sort((a, b) => new Date(b.sessionDate) - new Date(a.sessionDate))
      .slice(0, 7)
      .map(p => ({
        date: new Date(p.sessionDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        skill: p.cognitiveSkillPracticed || 'General',
        accuracy: p.accuracy || 0,
        stars: p.starsEarned || 0,
        activity: p.activityId?.title || p.worksheetId?.title || 'Activity',
      }));

    /* Weekly dots (last 7 days) */
    const weekDots = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      const dayStr = d.toDateString();
      const daySessions = pData.filter(p => new Date(p.sessionDate).toDateString() === dayStr);
      return {
        label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        count: daySessions.length,
        acc: daySessions.length ? Math.round(daySessions.reduce((s, p) => s + (p.accuracy || 0), 0) / daySessions.length) : 0,
      };
    });

    const D = darkMode;
    const cardBg = D ? "rgba(255,255,255,.04)" : "#fff";
    const cardBd = D ? "rgba(255,255,255,.08)" : "#f1f5f9";
    const tc = D ? "#fff" : "#1e293b";
    const sc = D ? "rgba(255,255,255,.5)" : "#64748b";

    return withAccess(
      <div style={{ animation: "cardIn .4s ease" }}>
        {/* ── Existing: Level Progress + Today's Activity ── */}
        <div style={{ background: cardBg, border: `1.5px solid ${cardBd}`, borderRadius: 22, padding: "28px", marginBottom: 20 }}>
          <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 20, color: tc, margin: "0 0 16px" }}>📈 My Progress</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div style={{ background: "#7c3aed12", border: "1px solid #7c3aed30", borderRadius: 16, padding: "18px" }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#7c3aed", marginBottom: 8 }}>LEVEL PROGRESS</div>
              <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 32, color: "#7c3aed" }}>Lv.{m.level}</div>
              <div style={{ fontSize: 12, color: sc }}>{m.levelName} · {m.worksheetsCompleted}/{m.next} to next level</div>
              <div style={{ background: "rgba(124,58,237,.15)", borderRadius: 99, height: 8, marginTop: 10 }}>
                <div style={{ width: `${Math.min(100, (m.worksheetsCompleted / m.next) * 100)}%`, height: "100%", background: "#7c3aed", borderRadius: 99, transition: "width 1s ease" }} />
              </div>
            </div>
            <div style={{ background: "#3b82f612", border: "1px solid #3b82f630", borderRadius: 16, padding: "18px" }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#3b82f6", marginBottom: 8 }}>TODAY'S ACTIVITY</div>
              <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 32, color: "#3b82f6" }}>{m.doneToday}/{m.total}</div>
              <div style={{ fontSize: 12, color: sc }}>Activities completed today</div>
            </div>
          </div>
        </div>

        {/* ── NEW: Student Progress Card ── */}
        <div style={{ background: D ? "linear-gradient(160deg,rgba(124,58,237,.08),rgba(59,130,246,.06))" : "linear-gradient(160deg,#f8f5ff,#eff6ff)", border: `1.5px solid ${cardBd}`, borderRadius: 22, padding: "28px", position: "relative", overflow: "hidden" }}>
          {/* Floating background elements */}
          {["📊","🧠","⭐","🎯","📈","✨"].map((e, i) => (
            <div key={i} style={{ position: "absolute", fontSize: 18 + (i % 3) * 6, left: `${5 + i * 15}%`, top: `${8 + (i % 3) * 30}%`, opacity: .06, pointerEvents: "none", animation: `floatB ${4 + i * .5}s ease-in-out ${i * .3}s infinite` }}>{e}</div>
          ))}

          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: "linear-gradient(135deg,#7c3aed,#a855f7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, boxShadow: "0 4px 16px rgba(124,58,237,.3)" }}>🧠</div>
              <div>
                <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 18, color: tc, margin: 0 }}>Cognitive Progress Report</h3>
                <div style={{ fontSize: 11, fontWeight: 700, color: sc }}>{totalSessions} sessions · {totalStarsEarned} ⭐ earned</div>
              </div>
            </div>

            {/* ── Overview stats row ── */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
              {[
                ["🎯", `${overallAcc}%`, "Accuracy", "#7c3aed"],
                ["📚", totalSessions, "Sessions", "#3b82f6"],
                ["⭐", totalStarsEarned, "Stars", "#f59e0b"],
                ["🔥", `${m.streak}d`, "Streak", "#ef4444"],
              ].map(([ico, val, lbl, col], i) => (
                <div key={i} style={{ background: D ? "rgba(255,255,255,.05)" : "#fff", border: `1px solid ${col}25`, borderRadius: 14, padding: "14px 10px", textAlign: "center", transition: "all .3s", cursor: "default", animation: `cardIn .4s ease ${i * .08}s both` }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px) scale(1.03)"; e.currentTarget.style.boxShadow = `0 8px 28px ${col}18`; e.currentTarget.style.borderColor = col + "55"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.borderColor = col + "25"; }}>
                  <div style={{ fontSize: 22, marginBottom: 4 }}>{ico}</div>
                  <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 22, color: col, lineHeight: 1 }}>{val}</div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: sc, marginTop: 4 }}>{lbl}</div>
                </div>
              ))}
            </div>

            {/* ── Skill breakdown ── */}
            <div style={{ background: D ? "linear-gradient(145deg, rgba(255,255,255,.05), rgba(255,255,255,.03))" : "linear-gradient(145deg, #ffffff, #f8f5ff)", borderRadius: 18, padding: "20px", marginBottom: 16, border: `1px solid ${D ? "rgba(255,255,255,.08)" : "rgba(124,58,237,.14)"}`, boxShadow: D ? "0 10px 25px rgba(0,0,0,.18)" : "0 10px 28px rgba(124,58,237,.08)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div style={{ fontSize: 15, fontWeight: 900, color: tc, fontFamily: "'Fredoka One',cursive", letterSpacing: .3 }}>🧠 Cognitive Skills</div>
                <div style={{ fontSize: 11, fontWeight: 800, color: sc }}>{skills.length} skills practiced</div>
              </div>
              {skills.length > 0 ? skills.map((sk, i) => (
                <div key={i} style={{ marginBottom: 12, animation: `cardIn .4s ease ${i * .06}s both` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 9, height: 9, borderRadius: "50%", background: sk.color, boxShadow: `0 0 8px ${sk.color}66` }} />
                      <span style={{ fontSize: 13, fontWeight: 900, color: tc }}>{sk.name}</span>
                      <span style={{ fontSize: 10, background: sk.color + "18", color: sk.color, borderRadius: 50, padding: "2px 8px", fontWeight: 900 }}>{sk.sessions} sessions</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: 12, color: "#f59e0b", fontWeight: 900 }}>⭐{sk.stars}</span>
                      <span style={{ fontSize: 13, fontWeight: 900, color: sk.color }}>{sk.accuracy}%</span>
                    </div>
                  </div>
                  <div style={{ background: D ? "rgba(255,255,255,.09)" : "rgba(0,0,0,.06)", borderRadius: 99, height: 9, overflow: "hidden" }}>
                    <div style={{ width: `${sk.accuracy}%`, height: "100%", background: `linear-gradient(90deg,${sk.color},${sk.color}88)`, borderRadius: 99, transition: "width 1.2s cubic-bezier(.34,1.2,.64,1)", boxShadow: `0 0 10px ${sk.color}44` }} />
                  </div>
                </div>
              )) : (
                <div style={{ textAlign: "center", padding: "20px", color: sc, fontSize: 13 }}>
                  <span style={{ fontSize: 32 }}>🎮</span>
                  <div style={{ marginTop: 8 }}>No sessions yet. Start an activity to see your skills!</div>
                </div>
              )}
            </div>

            {/* ── Weekly Activity Heat ── */}
            <div style={{ background: D ? "rgba(255,255,255,.04)" : "rgba(59,130,246,.04)", borderRadius: 16, padding: "18px", marginBottom: 16, border: `1px solid ${D ? "rgba(255,255,255,.06)" : "rgba(59,130,246,.1)"}` }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: tc, fontFamily: "'Fredoka One',cursive", marginBottom: 14 }}>📅 This Week's Activity</div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 6 }}>
                {weekDots.map((d, i) => {
                  const intensity = d.count > 0 ? Math.min(1, d.count / 3) : 0;
                  const dotCol = d.count > 0 ? `rgba(124,58,237,${.3 + intensity * .7})` : (D ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.06)");
                  return (
                    <div key={i} style={{ flex: 1, textAlign: "center", animation: `cardIn .3s ease ${i * .05}s both` }}>
                      <div style={{ width: 32, height: 32, borderRadius: 10, background: dotCol, margin: "0 auto 6px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 900, color: d.count > 0 ? "#fff" : sc, transition: "all .3s", cursor: "default", border: d.count > 0 ? "2px solid rgba(124,58,237,.3)" : `1px solid ${D ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.06)"}` }}
                        onMouseEnter={e => { if (d.count > 0) { e.currentTarget.style.transform = "scale(1.2)"; e.currentTarget.style.boxShadow = "0 4px 16px rgba(124,58,237,.3)"; }}}
                        onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
                        {d.count || "·"}
                      </div>
                      <div style={{ fontSize: 9, fontWeight: 700, color: sc }}>{d.label}</div>
                      {d.acc > 0 && <div style={{ fontSize: 8, fontWeight: 800, color: "#7c3aed", marginTop: 2 }}>{d.acc}%</div>}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── Recent Sessions Timeline ── */}
            <div style={{ background: D ? "rgba(255,255,255,.04)" : "rgba(16,185,129,.04)", borderRadius: 16, padding: "18px", border: `1px solid ${D ? "rgba(255,255,255,.06)" : "rgba(16,185,129,.1)"}` }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: tc, fontFamily: "'Fredoka One',cursive", marginBottom: 14 }}>⚡ Recent Sessions</div>
              {recentSessions.length > 0 ? recentSessions.map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: D ? "rgba(255,255,255,.03)" : "#fff", borderRadius: 12, marginBottom: 8, border: `1px solid ${D ? "rgba(255,255,255,.05)" : "#f1f5f9"}`, transition: "all .25s", cursor: "default", animation: `cardIn .35s ease ${i * .06}s both` }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateX(6px)"; e.currentTarget.style.background = D ? "rgba(255,255,255,.06)" : "#f8f5ff"; e.currentTarget.style.borderColor = "#7c3aed33"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.background = D ? "rgba(255,255,255,.03)" : "#fff"; e.currentTarget.style.borderColor = D ? "rgba(255,255,255,.05)" : "#f1f5f9"; }}>
                  <div style={{ width: 36, height: 36, borderRadius: 11, background: `${s.accuracy >= 80 ? "#10b981" : s.accuracy >= 50 ? "#f59e0b" : "#ef4444"}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0, border: `1px solid ${s.accuracy >= 80 ? "#10b981" : s.accuracy >= 50 ? "#f59e0b" : "#ef4444"}30` }}>
                    {s.accuracy >= 80 ? "🎯" : s.accuracy >= 50 ? "📝" : "💪"}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: tc, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.activity}</div>
                    <div style={{ display: "flex", gap: 6, marginTop: 2 }}>
                      <span style={{ fontSize: 9, background: "#7c3aed18", color: "#7c3aed", borderRadius: 50, padding: "1px 6px", fontWeight: 700 }}>{s.skill}</span>
                      <span style={{ fontSize: 9, color: sc }}>{s.date}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 900, color: s.accuracy >= 80 ? "#10b981" : s.accuracy >= 50 ? "#f59e0b" : "#ef4444" }}>{s.accuracy}%</div>
                    <div style={{ fontSize: 10, color: "#f59e0b" }}>⭐{s.stars}</div>
                  </div>
                </div>
              )) : (
                <div style={{ textAlign: "center", padding: "24px", color: sc }}>
                  <span style={{ fontSize: 36 }}>📊</span>
                  <div style={{ marginTop: 8, fontSize: 13 }}>No sessions recorded yet. Complete an activity to track your progress!</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Page: Dashboard (default) → Stats + Missions ── */
  return withAccess(
    <div>
      <div style={{ position: "relative", borderRadius: 28, overflow: "hidden", marginBottom: 28 }}>
        <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
        {["⭐", "🌟", "✨", "💫", "🎮", "🧩", "🎨", "🏆", "🎯", "🌈"].map((e, i) => (<div key={i} style={{ position: "absolute", fontSize: 16 + (i % 3) * 6, left: `${5 + i * 9}%`, top: `${8 + (i % 4) * 18}%`, animation: `f${i % 3} ${3 + i * .4}s ease-in-out infinite`, opacity: .45, zIndex: 1, pointerEvents: "none" }}>{e}</div>))}
        <div style={{ position: "relative", zIndex: 2, padding: "26px 22px" }}>
          <div style={{ display: "flex", gap: 14, marginBottom: 18, flexWrap: "wrap" }}>
            <div style={{ flex: "0 0 auto", background: "linear-gradient(135deg,#7c3aed,#a855f7)", borderRadius: 18, padding: "16px 20px", minWidth: 130, boxShadow: "0 8px 28px rgba(124,58,237,.5)" }}>
              <div style={{ fontSize: 9, fontWeight: 800, color: "rgba(255,255,255,.7)", letterSpacing: 2, marginBottom: 3 }}>LEVEL</div>
              <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 36, color: "#fff", lineHeight: 1 }}>Lv.{m.level}</div>
              <div style={{ fontSize: 12, color: "#e9d5ff", fontWeight: 700, marginTop: 3 }}>{m.levelName} 🧠</div>
            </div>
            <div style={{ flex: 1, minWidth: 170 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <span style={{ fontSize: 26, filter: "drop-shadow(0 0 10px #fbbf24)" }}>📄</span>
                  <div><div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 30, color: "#fbbf24", lineHeight: 1 }}>{cnt}</div><div style={{ fontSize: 9, color: "rgba(255,255,255,.5)", fontWeight: 700 }}>WORKSHEETS DONE</div></div>
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,.5)", fontWeight: 700 }}>{Math.max(0, m.next - m.worksheetsCompleted)} to Lv.{m.level + 1}</div>
              </div>
              <div style={{ background: "rgba(255,255,255,.1)", borderRadius: 99, height: 11, overflow: "hidden", position: "relative" }}>
                <div style={{ height: "100%", width: `${xpFill}%`, background: "linear-gradient(90deg,#7c3aed,#a855f7,#ec4899)", borderRadius: 99, transition: "width 1.4s cubic-bezier(.34,1.2,.64,1)", boxShadow: "0 0 16px rgba(168,85,247,.7)" }} />
                {burst && <div style={{ position: "absolute", right: `${100 - xpFill}%`, top: -3, fontSize: 15, animation: "starBurst .5s ease" }}>✨</div>}
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                {[
                  { ico: "🔥", value: `${m.streak}d`, label: "streak", col: "#f59e0b" },
                  { ico: "🏅", value: `${m.badges}`, label: "badges", col: "#10b981" },
                  { ico: "📅", value: `${m.doneToday}/${m.total}`, label: "done", col: "#3b82f6" },
                  { ico: "🎯", value: `${pData.length ? Math.round(pData.reduce((s,p) => s + (p.accuracy||0), 0) / pData.length) : 0}%`, label: "avg acc", col: "#a855f7" },
                  { ico: "⏱️", value: (() => {
                    const avgSec = pData.length ? Math.round(pData.reduce((s,p) => s + (p.timeTaken||0), 0) / pData.length) : 0;
                    if (avgSec <= 0) return '—';
                    if (avgSec < 60) return `${avgSec}s`;
                    return `${Math.round(avgSec / 60)}m`;
                  })(), label: "avg time", col: "#0ea5e9" }
                ].map((item, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 7, background: item.col + "22", border: `1px solid ${item.col}44`, borderRadius: 11, padding: "6px 11px" }}>
                    <span style={{ fontSize: 13 }}>{item.ico}</span>
                    <span style={{ fontSize: 16, fontWeight: 900, color: "#fff", lineHeight: 1 }}>{item.value}</span>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,.82)", textTransform: "uppercase", letterSpacing: .3 }}>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes f0{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-18px) rotate(5deg)}}@keyframes f1{0%,100%{transform:translateY(0) rotate(3deg)}50%{transform:translateY(-14px) rotate(-3deg)}}@keyframes f2{0%,100%{transform:translateY(0)}50%{transform:translateY(-22px)}}@keyframes starBurst{0%{opacity:0;transform:scale(0)}50%{transform:scale(1.5)}100%{opacity:1;transform:scale(1)}}`}</style>
      
      {/* ── NOTIFICATION BANNER MOVED TO HOME PAGE ── */}

      {/* ── NEW 10-SECTION DASHBOARD ── */}
      <motion.div variants={staggerContainer} initial="hidden" animate="show">
        <DashboardStatCards data={dashData.stats} isLoading={dashData.isLoading} darkMode={darkMode} />
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
          <div className="md:col-span-7"><WeeklyStarsChart data={dashData.weeklyStars} isLoading={dashData.isLoading} darkMode={darkMode} /></div>
          <div className="md:col-span-5"><ActivityTypeDonut data={dashData.activityTypes} isLoading={dashData.isLoading} darkMode={darkMode} /></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
          <div className="md:col-span-6"><CognitiveSkillBars data={dashData.skillMap} isLoading={dashData.isLoading} darkMode={darkMode} /></div>
          <div className="md:col-span-6 flex flex-col gap-6">
            <div className="flex-1 min-h-[160px]"><AccuracyTrendLine data={dashData.accuracyTrend} isLoading={dashData.isLoading} darkMode={darkMode} /></div>
            <div className="flex-1 min-h-[160px]"><LearningTimeChart data={dashData.learningTime} isLoading={dashData.isLoading} darkMode={darkMode} /></div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
          <div className="md:col-span-8"><ActivityHeatmap data={dashData.heatmap} isLoading={dashData.isLoading} darkMode={darkMode} /></div>
          <div className="md:col-span-4"><StreakCalendar data={dashData.streakCalendar} isLoading={dashData.isLoading} darkMode={darkMode} /></div>
        </div>

        <div className="mb-6"><TodaysMissions data={dashData.missions} isLoading={dashData.isLoading} darkMode={darkMode} /></div>
        <div className="mb-6"><RecentBadges data={dashData.badges} isLoading={dashData.isLoading} darkMode={darkMode} /></div>
      </motion.div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   🎮 MY ACTIVITIES SECTION — Teacher-assigned only
════════════════════════════════════════════════════════════════ */
function MyActivitiesSection({ activities, worksheets, darkMode, cfg, user, gamification }) {
  const qc = useQueryClient();
  const { data: dashRes } = useQuery({ refetchInterval: 1000,  queryKey: ['studentDashboard'], queryFn: getDashboard, staleTime: 300000 });
  const { data: myProgressRes } = useQuery({ refetchInterval: 1000, queryKey: ['myProgress'], queryFn: getMyProgress, staleTime: 300000 });
  const studentProfile = dashRes?.data?.student || dashRes?.data || {};
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(null);
  const [activityEngineItem, setActivityEngineItem] = useState(null); // item being played in ActivityEngine
  const [hov, setHov] = useState(null);

  const D = darkMode;
  const C = cfg.color;
  const tc = D ? "#fff" : "#1e293b";
  const sc = D ? "rgba(255,255,255,.5)" : "#64748b";

  // Merge activities and worksheets into one list
  // Activities come from two sources:
  // 1. ActivityAssignment records (teacher-assigned) — may have activityId OR worksheetId
  // 2. Worksheet.assignedTo records (direct worksheet assignments)
  const allItems = [
    // Teacher-assigned activities (ActivityAssignment with activityId)
    ...activities.filter(a => a.activityId).map(a => ({
      id: a.activityId?._id || a._id,
      assignId: a._id,
      title: a.activityId?.title || 'Activity',
      skill: a.activityId?.cognitiveSkill || 'General',
      type: a.activityId?.type || 'Cognitive',
      level: a.activityId?.difficultyLevel || 'Beginner',
      desc: a.activityId?.description || a.activityId?.instructions || 'Complete this activity assigned by your teacher.',
      isCompleted: a.isCompleted || false,
      starsEarned: a.starsEarned || 0,
      accuracy: a.accuracy || 0,
      timeTaken: a.timeTaken || 0,
      completedAt: a.completedAt || a.updatedAt || a.createdAt,
      assignedAt: a.assignedAt || a.createdAt,
      kind: 'activity',
      color: '#a855f7',
      icon: '🎮',
    })),
    // Teacher-assigned worksheets (ActivityAssignment with worksheetId)
    ...activities.filter(a => a.worksheetId && !a.activityId).map(a => ({
      id: a.worksheetId?._id || a._id,
      assignId: a._id,
      worksheetId: a.worksheetId?._id,
      title: a.worksheetId?.title || 'Worksheet',
      skill: a.worksheetId?.category || 'General',
      type: 'Worksheet',
      level: a.worksheetId?.difficultyLevel || 'Beginner',
      desc: a.worksheetId?.description || 'Complete this worksheet assigned by your teacher.',
      isCompleted: a.isCompleted || false,
      starsEarned: a.starsEarned || 0,
      accuracy: a.accuracy || 0,
      timeTaken: a.timeTaken || 0,
      completedAt: a.completedAt || a.updatedAt || a.createdAt,
      assignedAt: a.assignedAt || a.createdAt,
      kind: 'worksheet',
      color: '#10b981',
      icon: '📄',
      category: a.worksheetId?.category || '',
    })),
    // Direct worksheet assignments (from Worksheet.assignedTo)
    ...worksheets
      .filter(w => !activities.some(a => a.worksheetId && String(a.worksheetId._id || a.worksheetId) === String(w._id)))
      .map(w => ({
        id: w._id,
        assignId: w._id,
        worksheetId: w._id,
        title: w.title || 'Worksheet',
        skill: w.category || 'General',
        type: 'Worksheet',
        level: w.difficultyLevel || 'Beginner',
        desc: w.description || 'Complete this worksheet assigned by your teacher.',
        isCompleted: w.isCompleted || false,
        starsEarned: w.starsEarned || 0,
        accuracy: w.accuracy || 0,
        timeTaken: w.timeTaken || 0,
        completedAt: w.completedAt || w.updatedAt || w.createdAt,
        assignedAt: w.createdAt,
        kind: 'worksheet',
        color: '#10b981',
        icon: '📄',
        category: w.category || '',
      })),
  ];

  const filtered = filter === 'all' ? allItems
    : filter === 'pending' ? allItems.filter(a => !a.isCompleted)
    : allItems.filter(a => a.isCompleted);

  const pendingCount = allItems.filter(a => !a.isCompleted).length;
  const doneCount = allItems.filter(a => a.isCompleted).length;

  /* Overall averages */
  const completedItems = allItems.filter(a => a.isCompleted);
  const progressRows = myProgressRes?.data?.progress || [];
  const avgAccuracy = progressRows.length ? Math.round(progressRows.reduce((s, p) => s + (p.accuracy || 0), 0) / progressRows.length) : 0;
  const avgTime = progressRows.length ? Math.round(progressRows.reduce((s, p) => s + (p.timeTaken || 0), 0) / progressRows.length) : 0;
  const totalStars = allItems.reduce((s, a) => s + a.starsEarned, 0);
  const fmtTime = (sec) => { const m = Math.floor(sec / 60); const s = sec % 60; return m > 0 ? `${m}m ${s}s` : `${s}s`; };

  const handleStart = async (item) => {
    setLoading(item.id);
    try {
      if (item.kind === 'activity') {
        await startActivity(item.id);
      }
      // Launch ActivityEngine
      setActivityEngineItem(item);
    } catch (e) {
      console.error(e);
    }
    setLoading(null);
  };

  const handleActivityEngineComplete = async (resultData) => {
    if (!activityEngineItem) return;
    setLoading(activityEngineItem.id);
    try {
      const payload = {
        accuracy: resultData.accuracy,
        timeTaken: resultData.timeTaken,
        completionRate: resultData.completionRate || 100,
        difficultyLevel: resultData.difficultyLevel || 'medium',
        cognitiveSkillPracticed: resultData.cognitiveSkillPracticed || activityEngineItem.skill || 'General',
      };

      if (activityEngineItem.kind === 'worksheet') {
        // Use the worksheet submit endpoint which handles gamification + assignment status
        await submitWorksheet(activityEngineItem.worksheetId || activityEngineItem.id, payload);
      } else {
        // Use the activity complete endpoint
        await completeActivity(activityEngineItem.id, payload);
      }

      // Invalidate ALL caches to force real-time refresh everywhere
      qc.invalidateQueries({ queryKey: ['assignedActivities'] });
      qc.invalidateQueries({ queryKey: ['assignedWorksheets'] });
      qc.invalidateQueries({ queryKey: ['gamification'] });
      qc.invalidateQueries({ queryKey: ['myProgress'] });
      qc.invalidateQueries({ queryKey: ['streakCalendar'] });
      qc.invalidateQueries({ queryKey: ['studentDashboard'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['worksheetLibrary'] });
      qc.invalidateQueries({ queryKey: ['inProgress'] });
      qc.invalidateQueries({ queryKey: ['myBadges'] });
      qc.invalidateQueries({ queryKey: ['myNotifications'] });
    } catch (e) {
      console.error(e);
    }
    setLoading(null);
  };

  const handleActivityEngineClose = () => {
    setActivityEngineItem(null);
  };

  /* ── Generate PDF Report ── */
  const generateReport = () => {
    const name = user?.name || 'Student';
    const rollNo = studentProfile.rollNumber || studentProfile.rollNo || 'N/A';
    const school = studentProfile.schoolName || 'City Pride School';
    const age = studentProfile.age || 'N/A';
    const date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

    const rows = completedItems.map((a, i) => {
      const cDate = a.completedAt ? new Date(a.completedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A';
      return `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #f1f5f9;font-weight:600">${i + 1}. ${a.title}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #f1f5f9;text-align:center">${cDate}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #f1f5f9;text-align:center">${fmtTime(a.timeTaken)}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #f1f5f9;text-align:center;color:${a.accuracy >= 80 ? '#10b981' : a.accuracy >= 50 ? '#f59e0b' : '#ef4444'};font-weight:700">${a.accuracy}%</td>
        <td style="padding:10px 14px;border-bottom:1px solid #f1f5f9;text-align:center;color:#f59e0b;font-weight:700">⭐ ${a.starsEarned}</td>
      </tr>`;
    }).join('');

    const html = `
    <!DOCTYPE html>
    <html><head><title>Activity Report - ${name}</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&family=Fredoka+One&display=swap');
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: 'Nunito', sans-serif; background: #fff; color: #1e293b; padding: 40px; }
      .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #7c3aed; padding-bottom: 20px; }
      .header h1 { font-family: 'Fredoka One', cursive; font-size: 26px; color: #7c3aed; }
      .header p { font-size: 13px; color: #64748b; margin-top: 4px; }
      .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 24px; }
      .info-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 16px; }
      .info-label { font-size: 10px; font-weight: 800; color: #94a3b8; letter-spacing: 1px; text-transform: uppercase; }
      .info-value { font-size: 15px; font-weight: 800; color: #1e293b; margin-top: 2px; }
      .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
      .summary-card { text-align: center; padding: 16px; border-radius: 14px; border: 1.5px solid; }
      .summary-icon { font-size: 24px; }
      .summary-val { font-family: 'Fredoka One', cursive; font-size: 22px; margin: 4px 0; }
      .summary-lbl { font-size: 10px; font-weight: 700; color: #64748b; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
      th { background: #7c3aed; color: #fff; padding: 12px 14px; font-size: 11px; font-weight: 800; letter-spacing: .5px; text-transform: uppercase; }
      th:first-child { border-radius: 10px 0 0 0; } th:last-child { border-radius: 0 10px 0 0; }
      td { font-size: 13px; }
      tr:nth-child(even) td { background: #f8fafc; }
      .footer { text-align: center; margin-top: 30px; padding-top: 16px; border-top: 2px solid #e2e8f0; font-size: 11px; color: #94a3b8; }
      @media print { body { padding: 20px; } }
    </style>
    </head><body>
      <div class="header">
        <h1>📊 Student Activity Report</h1>
        <p>Generated on ${date}</p>
      </div>
      <div class="info-grid">
        <div class="info-item"><div class="info-label">Student Name</div><div class="info-value">${name}</div></div>
        <div class="info-item"><div class="info-label">Roll Number</div><div class="info-value">${rollNo}</div></div>
        <div class="info-item"><div class="info-label">School Name</div><div class="info-value">${school}</div></div>
        <div class="info-item"><div class="info-label">Age</div><div class="info-value">${age} years</div></div>
      </div>
      <div class="summary">
        <div class="summary-card" style="background:#10b98108;border-color:#10b98130">
          <div class="summary-icon">🎯</div><div class="summary-val" style="color:#10b981">${avgAccuracy}%</div><div class="summary-lbl">Avg Accuracy</div>
        </div>
        <div class="summary-card" style="background:#3b82f608;border-color:#3b82f630">
          <div class="summary-icon">⏱️</div><div class="summary-val" style="color:#3b82f6">${fmtTime(avgTime)}</div><div class="summary-lbl">Avg Time</div>
        </div>
        <div class="summary-card" style="background:#f59e0b08;border-color:#f59e0b30">
          <div class="summary-icon">⭐</div><div class="summary-val" style="color:#f59e0b">${totalStars}</div><div class="summary-lbl">Total Stars</div>
        </div>
        <div class="summary-card" style="background:#7c3aed08;border-color:#7c3aed30">
          <div class="summary-icon">✅</div><div class="summary-val" style="color:#7c3aed">${doneCount}/${allItems.length}</div><div class="summary-lbl">Completed</div>
        </div>
      </div>
      <h3 style="font-family:'Fredoka One',cursive;font-size:16px;color:#7c3aed;margin-bottom:12px">📋 Activity Details</h3>
      ${completedItems.length > 0 ? `
        <table>
          <thead><tr><th>Activity Name</th><th>Completion Date</th><th>Completion Time</th><th>Accuracy</th><th>Stars Earned</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      ` : '<p style="text-align:center;color:#94a3b8;padding:30px">No completed activities yet.</p>'}
      ${pendingCount > 0 ? `<p style="font-size:12px;color:#64748b;margin-bottom:20px">📌 <strong>${pendingCount}</strong> activities are still pending completion.</p>` : ''}
      <div class="footer">
        <p>🏫 ${school} — Special Education Platform</p>
        <p style="margin-top:4px">This report was auto-generated. For questions, contact your teacher.</p>
      </div>
    </body></html>`;

    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    setTimeout(() => w.print(), 500);
  };

  return (
    <div style={{ animation: "cardIn .4s ease" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: cfg.gradient, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, boxShadow: `0 4px 16px ${C}44` }}>🎮</div>
          <div>
            <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 20, color: tc, margin: 0 }}>My Activities</h3>
            <div style={{ fontSize: 11, fontWeight: 700, color: sc }}>{allItems.length} assigned · {pendingCount} pending · {doneCount} done</div>
          </div>
        </div>
        {/* Filter tabs + Report button */}
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          {[['all', `All (${allItems.length})`], ['pending', `Pending (${pendingCount})`], ['completed', `Done (${doneCount})`]].map(([key, lbl]) => (
            <button key={key} onClick={() => setFilter(key)} style={{
              padding: "8px 16px", borderRadius: 12, fontSize: 12, fontWeight: 800, cursor: "pointer",
              fontFamily: "'Nunito',sans-serif", transition: "all .2s", border: `1.5px solid ${filter === key ? C : D ? "rgba(255,255,255,.1)" : "#e2e8f0"}`,
              background: filter === key ? C : D ? "rgba(255,255,255,.05)" : "#fff", color: filter === key ? "#fff" : tc,
            }}>{lbl}</button>
          ))}
          <button onClick={generateReport} style={{
            padding: "8px 16px", borderRadius: 12, fontSize: 12, fontWeight: 800, cursor: "pointer",
            fontFamily: "'Nunito',sans-serif", transition: "all .2s", marginLeft: 4,
            border: "1.5px solid #7c3aed44", background: "linear-gradient(135deg,#7c3aed,#a855f7)",
            color: "#fff", boxShadow: "0 4px 16px rgba(124,58,237,.25)",
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 24px rgba(124,58,237,.4)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 16px rgba(124,58,237,.25)"; }}>
            📄 Activity Report
          </button>
        </div>
      </div>

      {/* Overall Averages Bar */}
      {completedItems.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
          {[
            ["🎯", `${avgAccuracy}%`, "Avg Accuracy", avgAccuracy >= 80 ? "#10b981" : avgAccuracy >= 50 ? "#f59e0b" : "#ef4444"],
            ["⏱️", fmtTime(avgTime), "Avg Time", "#3b82f6"],
            ["⭐", totalStars, "Total Stars", "#f59e0b"],
            ["✅", doneCount, "Completed", "#10b981"],
          ].map(([ico, val, lbl, col], i) => (
            <div key={i} style={{ background: D ? "rgba(255,255,255,.04)" : "#fff", border: `1.5px solid ${col}25`, borderRadius: 16, padding: "14px", textAlign: "center", transition: "all .3s", animation: `cardIn .4s ease ${i * .06}s both` }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = `0 8px 24px ${col}18`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ fontSize: 22, marginBottom: 4 }}>{ico}</div>
              <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 20, color: col, lineHeight: 1 }}>{val}</div>
              <div style={{ fontSize: 10, fontWeight: 700, color: sc, marginTop: 4 }}>{lbl}</div>
            </div>
          ))}
        </div>
      )}

      {/* Activity Cards */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: sc }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>{filter === 'completed' ? '📭' : '🎯'}</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: tc }}>
            {filter === 'completed' ? 'No completed activities yet' : filter === 'pending' ? 'All caught up!' : 'No activities assigned yet'}
          </div>
          <div style={{ fontSize: 13, marginTop: 5 }}>
            {filter === 'pending' ? 'Great job! Check back later for new assignments.' : 'Your teacher will assign activities for you soon.'}
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
          {filtered.map((item, idx) => (
            <div key={item.assignId} onMouseEnter={() => setHov(item.assignId)} onMouseLeave={() => setHov(null)}
              style={{
                background: hov === item.assignId ? (D ? "rgba(255,255,255,.07)" : "#fff") : (D ? "rgba(255,255,255,.04)" : "#fff"),
                borderRadius: 22, border: `2px solid ${hov === item.assignId ? item.color + "66" : D ? "rgba(255,255,255,.07)" : "#f1f5f9"}`,
                padding: "22px", transition: "all .3s", position: "relative", overflow: "hidden",
                transform: hov === item.assignId ? "translateY(-6px)" : "none",
                boxShadow: hov === item.assignId ? `0 16px 48px ${item.color}20` : "0 2px 12px rgba(0,0,0,.04)",
                animation: `cardIn .4s ease ${idx * .05}s both`,
              }}>
              {/* Status badge */}
              <div style={{
                position: "absolute", top: 12, right: 12, fontSize: 9, fontWeight: 900, padding: "3px 10px",
                borderRadius: 50, letterSpacing: .5, fontFamily: "'Nunito',sans-serif",
                background: item.isCompleted ? "#10b981" : "#f59e0b20",
                color: item.isCompleted ? "#fff" : "#f59e0b",
                border: item.isCompleted ? "none" : "1px solid #f59e0b44",
              }}>
                {item.isCompleted ? "✅ Completed" : "⏳ Pending"}
              </div>

              {/* Icon */}
              <div style={{
                width: 52, height: 52, borderRadius: 16, background: item.color + "18", display: "flex",
                alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: 12,
                transition: "transform .3s", transform: hov === item.assignId ? "scale(1.12) rotate(-5deg)" : "none",
                border: `1px solid ${item.color}30`,
              }}>{item.icon}</div>

              {/* Title */}
              <h4 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 16, color: item.color, margin: "0 0 8px", lineHeight: 1.2, paddingRight: 70 }}>{item.title}</h4>

              {/* Tags */}
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 10 }}>
                <span style={{ fontSize: 9, background: item.color + "18", color: item.color, borderRadius: 50, padding: "3px 8px", fontWeight: 800 }}>{item.type}</span>
                <span style={{ fontSize: 9, background: D ? "rgba(255,255,255,.08)" : "#f8fafc", color: sc, borderRadius: 50, padding: "3px 8px", fontWeight: 700 }}>{item.level}</span>
                <span style={{ fontSize: 9, background: D ? "rgba(255,255,255,.08)" : "#f8fafc", color: sc, borderRadius: 50, padding: "3px 8px", fontWeight: 700 }}>🧠 {item.skill}</span>
              </div>

              {/* Description */}
              <p style={{ fontSize: 12, color: sc, lineHeight: 1.5, margin: "0 0 14px", fontFamily: "'Nunito',sans-serif" }}>{item.desc}</p>

              {/* Completed stats */}
              {item.isCompleted && (
                <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                  <div style={{ flex: 1, background: "#10b98118", borderRadius: 10, padding: "8px", textAlign: "center" }}>
                    <div style={{ fontSize: 16, fontWeight: 900, color: "#10b981" }}>{item.accuracy}%</div>
                    <div style={{ fontSize: 9, color: sc }}>Accuracy</div>
                  </div>
                  <div style={{ flex: 1, background: "#3b82f618", borderRadius: 10, padding: "8px", textAlign: "center" }}>
                    <div style={{ fontSize: 16, fontWeight: 900, color: "#3b82f6" }}>{fmtTime(item.timeTaken)}</div>
                    <div style={{ fontSize: 9, color: sc }}>Time</div>
                  </div>
                  <div style={{ flex: 1, background: "#f59e0b18", borderRadius: 10, padding: "8px", textAlign: "center" }}>
                    <div style={{ fontSize: 16, fontWeight: 900, color: "#f59e0b" }}>⭐ {item.starsEarned}</div>
                    <div style={{ fontSize: 9, color: sc }}>Stars</div>
                  </div>
                </div>
              )}

              {/* Action button */}
              <button
                onClick={() => !item.isCompleted && handleStart(item)}
                disabled={item.isCompleted || loading === item.id}
                style={{
                  width: "100%", padding: "12px", borderRadius: 14, border: "none", fontWeight: 900, fontSize: 14,
                  cursor: item.isCompleted ? "default" : "pointer", fontFamily: "'Fredoka One',cursive",
                  background: item.isCompleted ? (D ? "rgba(255,255,255,.06)" : "#f1f5f9") : (hov === item.assignId ? item.color : item.color + "22"),
                  color: item.isCompleted ? sc : (hov === item.assignId ? "#fff" : item.color),
                  boxShadow: !item.isCompleted && hov === item.assignId ? `0 6px 24px ${item.color}44` : "none",
                  transition: "all .3s", letterSpacing: .3, opacity: loading === item.id ? .6 : 1,
                }}>
                {loading === item.id ? "⏳ Loading..." : item.isCompleted ? "✅ Already Completed" : "▶ Start Activity"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ── ActivityEngine (fullscreen game) ── */}
      {activityEngineItem && (
        <ActivityEngine
          activity={{
            title: activityEngineItem.title,
            category: activityEngineItem.type || activityEngineItem.skill || 'cognitive',
            skill: activityEngineItem.skill || 'General',
            level: activityEngineItem.level || 'Beginner',
            difficultyLevel: activityEngineItem.level || 'beginner',
            icon: activityEngineItem.icon || '🎮',
            color: activityEngineItem.color || '#a855f7',
            type: activityEngineItem.type || 'cognitive',
          }}
          studentName={user?.firstName || user?.name?.split(' ')[0] || 'Student'}
          totalStars={gamification?.totalStars || 0}
          onComplete={handleActivityEngineComplete}
          onClose={handleActivityEngineClose}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}

export default function StudentDashboard() {
  const cfg = ROLE_CFG.student;
  return (
    <DashboardLayout cfg={cfg}>
      {(props) => <DashStudentContent {...props} />}
    </DashboardLayout>
  );
}
