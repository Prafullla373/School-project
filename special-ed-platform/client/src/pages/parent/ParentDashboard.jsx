import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useQueryClient } from '@tanstack/react-query';
import { getChildProfile, getChildProgress, getParentAnnouncements, getChildDashboardStats, getParentMessages, getParentNotifications } from '../../services/parentService';
import { DashboardLayout, ROLE_CFG, FeedbackSection } from '../../components/dashboard/DashboardShared.jsx';
import NotificationBanner from '../student/dashboard/NotificationBanner.jsx';
import ParentMessagesSection from './ParentMessagesSection.jsx';
import ChildPerformanceSection from './ChildPerformanceSection.jsx';
import ParentAnnouncementsSection from './ParentAnnouncementsSection.jsx';
import TestimonialForm from '../../components/dashboard/TestimonialForm.jsx';
import { onNewNotification, onProgressUpdated } from '../../services/notificationSocket.js';

/* ════════════════════════════════════════════════════════════════
   👨‍👩‍👧 PARENT DASHBOARD — Dynamic data from API
   Sidebar: Home · Child Performance · Teacher Feedback ·
            Messages · Announcements · Profile
════════════════════════════════════════════════════════════════ */
const FONT = "'Fredoka One',cursive";
const BODY = "'Plus Jakarta Sans','Inter',sans-serif";

function DashParentContent({ user, cfg, darkMode, activePage, setBannerStats, setBannerMeta }) {
  const qc = useQueryClient();
  const D = darkMode;
  const C = '#0891b2';
  const tc = D ? '#e2e8f0' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.4)' : '#94a3b8';

  /* ── Fetch data for Home page ── */
  const { data: profileRes, isLoading: pL } = useQuery({ queryKey: ['childProfile'], queryFn: getChildProfile, refetchInterval: 1000 });
  const { data: progressRes, isLoading: prL } = useQuery({ queryKey: ['childProgress'], queryFn: getChildProgress, refetchInterval: 1000 });
  const { data: annData } = useQuery({ queryKey: ['parentAnnouncements'], queryFn: getParentAnnouncements, refetchInterval: 1000 });
  const { data: statsRes } = useQuery({ queryKey: ['childDashboardStats'], queryFn: getChildDashboardStats, refetchInterval: 1000 });
  const { data: msgData } = useQuery({ queryKey: ['parentMessagesList'], queryFn: getParentMessages, refetchInterval: 1000 });
  const isHomePage = !activePage || activePage === 'home';
  const { data: notifData, refetch: refetchNotifs } = useQuery({
    queryKey: ['parentNotifications', isHomePage ? 'home' : 'other'],
    queryFn: () => getParentNotifications(isHomePage ? 'home' : undefined),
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
      qc.invalidateQueries({ queryKey: ['childProfile'] });
      qc.invalidateQueries({ queryKey: ['childProgress'] });
      qc.invalidateQueries({ queryKey: ['childDashboardStats'] });
      qc.invalidateQueries({ queryKey: ['childBadges'] });
    });
    return () => {
      unsub();
    };
  }, [user, qc]);

  const unreadCount = msgData?.data?.messages?.filter(m => !m.isRead)?.length || 0;

  const cProf = profileRes?.data?.student || {};
  const cUser = profileRes?.data?.user || {};
  const cProg = progressRes?.data?.progress || [];
  const liveStats = statsRes?.data || {};

  const recentFeedback = profileRes?.data?.recentFeedback || {};

  const child = {
    name: liveStats.studentName || cUser.name || cProf.userId?.name || "Your Child",
    age: cProf.age || 8,
    grade: cProf.standard || "Class 3",
    diagnosis: cProf.diagnosis?.[0] || "None",
    level: liveStats.currentLevel || cProf.currentLevel || 1,
    levelName: liveStats.levelName || ['', 'Explorer 🌟', 'Adventurer 🚀', 'Champion 🏆', 'Master 👑', 'Legend 🌈'][cProf.currentLevel || 1] || 'Learner',
    stars: liveStats.totalStars ?? cProf.totalStars ?? 0,
    badges: liveStats.totalBadges ?? cProf.totalBadges ?? 0,
    streak: liveStats.streakDays ?? cProf.streakDays ?? 0,
    bestStreak: liveStats.bestStreak ?? cProf.bestStreak ?? 0,
    accuracy: liveStats.avgAccuracy ?? (cProg.length ? Math.round(cProg.reduce((s, p) => s + (p.accuracy || 0), 0) / cProg.length) : 0),
    imp: (() => {
      if (cProg.length < 2) return 0;
      const recent = cProg.slice(0, Math.ceil(cProg.length / 2));
      const older  = cProg.slice(Math.ceil(cProg.length / 2));
      const rAvg = recent.reduce((s, p) => s + (p.accuracy || 0), 0) / recent.length;
      const oAvg = older.reduce((s, p) => s + (p.accuracy || 0), 0) / older.length;
      return oAvg > 0 ? Math.round(((rAvg - oAvg) / oAvg) * 100) : 0;
    })(),
    lastActive: cProg.length ? (() => {
      const diff = Date.now() - new Date(cProg[0].sessionDate).getTime();
      const hrs = Math.floor(diff / 3600000);
      if (hrs < 1) return "Just now";
      if (hrs < 24) return `${hrs}h ago`;
      return `${Math.floor(hrs / 24)}d ago`;
    })() : "Never",
    skills: (() => {
      if (!cProg.length) return [];
      const skillsMap = {};
      cProg.forEach(p => {
        if (!p.cognitiveSkillPracticed) return;
        if (!skillsMap[p.cognitiveSkillPracticed]) skillsMap[p.cognitiveSkillPracticed] = { sum: 0, count: 0 };
        skillsMap[p.cognitiveSkillPracticed].sum += (p.accuracy || 0);
        skillsMap[p.cognitiveSkillPracticed].count += 1;
      });
      const colors = ["#0891b2", "#0ea5e9", "#7c3aed", "#f59e0b", "#ec4899", "#ef4444"];
      return Object.keys(skillsMap).map((skill, i) => ({
        l: skill,
        p: Math.round(skillsMap[skill].sum / skillsMap[skill].count),
        c: colors[i % colors.length]
      })).slice(0, 4);
    })(),
    totalSessions: cProg.length,
    totalStars: cProg.reduce((sum, p) => sum + (p.starsEarned || 0), 0),
    fb: {
      teacher: recentFeedback.teacher?.name || "Teacher",
      text: recentFeedback.text || `${cUser.name || 'Your child'} is making great progress!`,
      date: recentFeedback.createdAt ? new Date(recentFeedback.createdAt).toLocaleDateString() : "Recently",
    },
  };

  /* ── Push dynamic stats to banner (hooks before any returns) ── */
  useEffect(() => {
    if (!pL && !prL) setBannerStats([["✅", `${child.totalSessions} Done`], ["📈", `${child.accuracy}% Acc`], ["🏅", `${child.badges} Badges`]]);
  }, [pL, prL, child.totalSessions, child.accuracy, child.badges, setBannerStats]);

  useEffect(() => {
    if (!pL && !prL) setBannerMeta({ streak: child.streak, activitiesToday: child.totalSessions });
  }, [pL, prL, child.totalSessions, child.streak, setBannerMeta]);

  /* ── Loading state ── */
  if (pL || prL) {
    return (
      <div style={{ textAlign: "center", padding: "80px 20px" }}>
        <div style={{ fontSize: 52, marginBottom: 16, animation: 'mascotPop 2s ease-in-out infinite' }}>🌱</div>
        <div style={{ fontFamily: FONT, fontSize: 22, color: C }}>Gathering Insights...</div>
        <div style={{ fontSize: 13, color: sc, fontWeight: 600, marginTop: 8, fontFamily: BODY }}>Loading your child's latest data</div>
      </div>
    );
  }

  /* ════════════════════════════════════════════
     📈 CHILD PERFORMANCE PAGE
  ════════════════════════════════════════════ */
  if (activePage === 'performance') {
    return <ChildPerformanceSection darkMode={darkMode} />;
  }

  /* ════════════════════════════════════════════
     💬 TEACHER FEEDBACK PAGE
  ════════════════════════════════════════════ */
  if (activePage === 'feedback') {
    return (
      <>
        <FeedbackSection cfg={cfg} darkMode={darkMode} role="parent" />
      </>
    );
  }

  /* ════════════════════════════════════════════
     📨 MESSAGES PAGE
  ════════════════════════════════════════════ */
  if (activePage === 'messages') {
    return <ParentMessagesSection user={user} darkMode={darkMode} />;
  }

  /* ════════════════════════════════════════════
     📢 ANNOUNCEMENTS PAGE
  ════════════════════════════════════════════ */
  if (activePage === 'announcements') {
    return <ParentAnnouncementsSection darkMode={darkMode} />;
  }

  if (activePage === 'testimonial') {
    return <TestimonialForm cfg={cfg} darkMode={darkMode} />;
  }

  /* ════════════════════════════════════════════
     🏠 HOME (Default) — Child Overview
  ════════════════════════════════════════════ */
  return (
    <div style={{ fontFamily: BODY }}>
      <NotificationBanner notifications={notifData?.data?.notifications || notifData?.notifications} onChange={refetchNotifs} role="parent" />

      {/* ── Child Profile Hero Card ── */}
      <div style={{
        borderRadius: 28, overflow: 'hidden', position: 'relative', marginBottom: 28,
        background: 'linear-gradient(160deg, #164e63, #155e75, #0891b2)',
        boxShadow: '0 20px 60px rgba(8,145,178,.35)',
      }}>
        {/* Floating decorations */}
        {["📚", "🎓", "📊", "🌟", "💡", "📈", "🏅", "✨"].map((e, i) => (
          <div key={i} style={{
            position: 'absolute', fontSize: 18 + (i % 3) * 8, left: `${8 + i * 11}%`, top: `${8 + (i % 4) * 20}%`,
            animation: `leafF ${4 + i * .5}s ease-in-out ${i * .3}s infinite`, opacity: .15, pointerEvents: 'none', zIndex: 0,
          }}>{e}</div>
        ))}

        <div style={{ position: 'relative', zIndex: 1, padding: '28px 30px' }}>
          {/* Top row — Avatar + Info + Stats */}
          <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: 22 }}>
            {/* Avatar */}
            <div style={{ textAlign: 'center', flexShrink: 0 }}>
              <div style={{
                width: 76, height: 76, borderRadius: '50%',
                background: 'linear-gradient(135deg, #0891b2, #22d3ee)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36,
                boxShadow: '0 10px 32px rgba(8,145,178,.5)', border: '3px solid rgba(255,255,255,.45)',
                marginBottom: 8,
              }}>
                {cUser.profilePhoto
                  ? <img src={cUser.profilePhoto} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  : '😊'}
              </div>
              <div style={{
                background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', borderRadius: 10,
                padding: '3px 12px', display: 'inline-block',
              }}>
                <div style={{ fontSize: 10, fontWeight: 900, color: '#fff', fontFamily: BODY }}>Lv.{child.level} {child.levelName}</div>
              </div>
            </div>

            {/* Name + Tags + Progress bar */}
            <div style={{ flex: 1, minWidth: 170 }}>
              <h2 style={{ fontFamily: FONT, fontSize: 24, color: '#fff', margin: '0 0 8px', textShadow: '0 2px 8px rgba(0,0,0,.2)' }}>
                {child.name}
              </h2>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                {[
                  ["👦", `Age ${child.age}`, "#06b6d4"],
                  ["📚", child.grade, "#3b82f6"],
                  ["🩺", child.diagnosis, "#f59e0b"],
                  ["⚡", `Active ${child.lastActive}`, "#8b5cf6"],
                ].map(([ico, lbl, col], i) => (
                  <span key={i} style={{
                    fontSize: 11, background: col + '28', color: '#fff', borderRadius: 10,
                    padding: '4px 10px', fontWeight: 700, fontFamily: BODY, border: `1px solid ${col}33`,
                  }}>{ico} {lbl}</span>
                ))}
              </div>
              {/* XP Bar */}
              <div style={{ background: 'rgba(255,255,255,.15)', borderRadius: 99, height: 10, overflow: 'hidden' }}>
                <div style={{
                  width: `${Math.min(100, (child.stars / 300) * 100)}%`, height: '100%',
                  background: 'linear-gradient(90deg, #0891b2, #22d3ee, #fbbf24)', borderRadius: 99,
                  transition: 'width 1.2s ease', boxShadow: '0 0 12px rgba(34,211,238,.5)',
                }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,.6)', fontWeight: 700, fontFamily: BODY }}>{child.stars} / 300 stars to next level</span>
                <span style={{ fontSize: 10, color: '#fbbf24', fontWeight: 800, fontFamily: BODY }}>
                  {child.imp > 0 ? `+${child.imp}%` : `${child.imp}%`} trend 📈
                </span>
              </div>
            </div>

            {/* Quick stat grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, minWidth: 160 }}>
              {[
                ["✅", child.totalSessions, "Activities", "#0891b2"],
                ["⭐", child.totalStars, "Stars", "#f59e0b"],
                ["🏅", child.badges, "Badges", "#a855f7"],
                ["📊", `${child.accuracy}%`, "Accuracy", "#3b82f6"],
              ].map(([ico, val, lbl, col], i) => (
                <div key={i} style={{
                  background: col + '20', border: `1px solid ${col}40`, borderRadius: 14,
                  padding: '10px', textAlign: 'center', transition: 'transform .3s',
                }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'none'}
                >
                  <div style={{ fontSize: 18 }}>{ico}</div>
                  <div style={{ fontFamily: FONT, fontSize: 18, color: '#fff', lineHeight: 1 }}>{val}</div>
                  <div style={{ fontSize: 9, color: 'rgba(255,255,255,.55)', fontWeight: 700, fontFamily: BODY }}>{lbl}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom row — Skills + Feedback */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Skills */}
            <div style={{
              background: 'rgba(255,255,255,.1)', backdropFilter: 'blur(16px)',
              borderRadius: 20, padding: '18px 20px', border: '1px solid rgba(255,255,255,.18)',
            }}>
              <h3 style={{ fontFamily: FONT, fontSize: 15, color: '#fff', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                🧠 Cognitive Skills
              </h3>
              {child.skills.length === 0 ? (
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,.45)', fontWeight: 600, fontFamily: BODY, padding: '10px 0' }}>
                  No skills data yet — activities will populate this chart
                </div>
              ) : child.skills.map((s, i) => (
                <div key={i} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: 'rgba(255,255,255,.8)', fontFamily: BODY }}>{s.l}</span>
                    <span style={{ fontSize: 12, fontWeight: 900, color: s.c, fontFamily: FONT }}>{s.p}%</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,.15)', borderRadius: 99, height: 7 }}>
                    <div style={{
                      width: `${s.p}%`, height: '100%', background: s.c, borderRadius: 99,
                      transition: 'width 1.2s ease', boxShadow: `0 0 8px ${s.c}66`,
                    }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Latest Feedback */}
            <div style={{
              background: 'rgba(255,255,255,.1)', backdropFilter: 'blur(16px)',
              borderRadius: 20, padding: '18px 20px', border: '1px solid rgba(255,255,255,.18)',
            }}>
              <h3 style={{ fontFamily: FONT, fontSize: 15, color: '#fff', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                💬 Latest Feedback
              </h3>
              <div style={{
                background: 'rgba(8,145,178,.15)', border: '1px solid rgba(8,145,178,.3)',
                borderRadius: 14, padding: '14px', marginBottom: 10,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#67e8f9', fontFamily: BODY }}>{child.fb.teacher}</span>
                  <span style={{ fontSize: 10, color: 'rgba(255,255,255,.45)', fontFamily: BODY }}>{child.fb.date}</span>
                </div>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,.8)', lineHeight: 1.55, margin: 0, fontFamily: BODY }}>{child.fb.text}</p>
              </div>
              <div style={{
                background: 'rgba(245,158,11,.15)', border: '1px solid rgba(245,158,11,.3)',
                borderRadius: 12, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10,
              }}>
                <span style={{ fontSize: 18 }}>🔥</span>
                <div>
                  <div style={{ fontSize: 9, color: '#fbbf24', fontWeight: 800, fontFamily: BODY, textTransform: 'uppercase', letterSpacing: .5 }}>STREAK</div>
                  <div style={{ fontSize: 13, color: '#fff', fontWeight: 800, fontFamily: FONT }}>{child.streak} day{child.streak !== 1 ? 's' : ''} 🚀</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Quick Navigation Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        {[
          { icon: '📈', title: 'Child Performance', desc: 'Detailed skills & activity history', id: 'performance', color: '#0891b2' },
          { icon: '💬', title: 'Teacher Feedback', desc: 'View teacher observations', id: 'feedback', color: '#7c3aed' },
          { icon: '📨', title: 'Messages', desc: 'Read teacher messages', id: 'messages', color: '#3b82f6', badge: unreadCount },
          { icon: '📢', title: 'Announcements', desc: 'Important school notices', id: 'announcements', color: '#f59e0b', badge: annData?.data?.announcements?.length || 0 },
        ].map((item, i) => (
          <div key={i} style={{
            background: D ? 'rgba(255,255,255,.04)' : '#fff',
            border: `1.5px solid ${D ? 'rgba(255,255,255,.08)' : '#f1f5f9'}`,
            borderRadius: 22, padding: '24px', cursor: 'pointer',
            transition: 'all .3s', position: 'relative', overflow: 'hidden',
            animation: `cardIn .4s ease ${i * .1}s both`,
          }}
            onClick={() => window.dispatchEvent(new CustomEvent('dashboardNav', { detail: item.id }))}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-6px)';
              e.currentTarget.style.boxShadow = `0 20px 48px ${item.color}22`;
              e.currentTarget.style.borderColor = item.color + '44';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.borderColor = D ? 'rgba(255,255,255,.08)' : '#f1f5f9';
            }}
          >
            {item.badge > 0 && (
              <div style={{
                position: 'absolute', top: 18, right: 18, background: '#ef4444', color: '#fff',
                fontSize: 10, fontWeight: 900, width: 22, height: 22, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(239,68,68,.4)', animation: 'mascotPop 2s ease-in-out infinite'
              }}>{item.badge}</div>
            )}
            <div style={{
              width: 50, height: 50, borderRadius: 18, background: item.color + '15',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
              marginBottom: 14, transition: 'transform .3s',
            }}>{item.icon}</div>
            <h4 style={{ fontFamily: FONT, fontSize: 16, color: tc, margin: '0 0 6px' }}>{item.title}</h4>
            <p style={{ fontSize: 12, color: sc, fontWeight: 600, margin: 0, lineHeight: 1.5, fontFamily: BODY }}>{item.desc}</p>
          </div>
        ))}
      </div>

      <style>{`@keyframes leafF{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-14px) rotate(5deg)}}`}</style>
    </div>
  );
}

export default function ParentDashboard() {
  const cfg = ROLE_CFG.parent;
  return (
    <DashboardLayout cfg={cfg}>
      {(props) => <DashParentContent {...props} />}
    </DashboardLayout>
  );
}
