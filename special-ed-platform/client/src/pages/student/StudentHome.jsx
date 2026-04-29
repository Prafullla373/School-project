import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  getDashboard, getGamification, getAssignedActivities, getMyFeedback,
  getInProgressActivities, getAssignedWorksheets
} from '../../services/studentService';
import { staggerContainer, fadeInUp } from '../../utils/animations';

/* ════════════════════════════════════════════════════════════════
   🏠 STUDENT HOME — Premium animated dashboard
════════════════════════════════════════════════════════════════ */
export default function StudentHome({ cfg, darkMode, user }) {
  const D = darkMode;
  const C = cfg?.color || '#a855f7';
  const tc = D ? '#fff' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.55)' : '#64748b';
  const cb = D ? 'rgba(255,255,255,.04)' : '#fff';
  const brd = D ? 'rgba(255,255,255,.08)' : '#e2e8f0';

  /* ── Data fetching ── */
  const { data: dashRes, isLoading: dL } = useQuery({ refetchInterval: 1000,  queryKey: ['dashboard'], queryFn: getDashboard });
  const { data: gamRes, isLoading: gL } = useQuery({ refetchInterval: 1000,  queryKey: ['gamification'], queryFn: getGamification });
  const { data: actRes } = useQuery({ refetchInterval: 1000,  queryKey: ['assignedActivities'], queryFn: getAssignedActivities });
  const { data: feedRes } = useQuery({ refetchInterval: 1000,  queryKey: ['myFeedback'], queryFn: getMyFeedback });
  const { data: ipRes } = useQuery({ refetchInterval: 1000,  queryKey: ['inProgress'], queryFn: getInProgressActivities });
  const { data: wsRes } = useQuery({ refetchInterval: 1000,  queryKey: ['assignedWorksheets'], queryFn: getAssignedWorksheets });

  const gData = gamRes?.data || { totalStars: 0, totalBadges: 0, currentLevel: 1, streakDays: 0, level: { name: 'Beginner', maxStars: 100 } };
  const assignments = actRes?.data?.assignments || [];
  const feedbacks = feedRes?.data?.feedback || [];
  const inProgress = ipRes?.data?.activities || [];
  const assignedWorksheets = wsRes?.data?.worksheets || wsRes?.data?.assignments || [];

  /* ── Pending worksheets (not submitted / due this week) ── */
  const pendingWorksheets = assignedWorksheets.filter(w => {
    if (w.isSubmitted || w.status === 'submitted' || w.status === 'graded') return false;
    return true;
  });

  /* ── Local state ── */
  const [starCount, setStarCount] = useState(0);

  /* ── Animated star counter ── */
  useEffect(() => {
    const target = gData.totalStars || 0;
    if (target === 0) return;
    const step = Math.max(1, Math.ceil(target / 40));
    const t = setInterval(() => {
      setStarCount(p => { if (p + step >= target) { clearInterval(t); return target; } return p + step; });
    }, 30);
    return () => clearInterval(t);
  }, [gData.totalStars]);

  /* ── Today's tasks ── */
  const todayTasks = assignments.filter(a => {
    if (!a.dueDate) return true;
    return new Date(a.dueDate).toDateString() === new Date().toDateString();
  });
  const doneTasks = todayTasks.filter(a => a.isCompleted).length;

  /* ── Teacher's latest note ── */
  const latestNote = feedbacks.length > 0 ? feedbacks[0] : null;

  /* ── TTS ── */
  const speak = useCallback((text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.85; u.pitch = 1.1;
    window.speechSynthesis.speak(u);
  }, []);

  /* ── Skeleton loader ── */
  const Skel = ({ w = '100%', h = 20, r = 12 }) => (
    <div style={{ width: w, height: h, borderRadius: r, background: D ? 'rgba(255,255,255,.06)' : '#f1f5f9', animation: 'pulse 1.5s ease-in-out infinite' }} />
  );

  const isLoading = dL || gL;

  const levelPct = Math.min(100, ((gData.totalStars || 0) / (gData.level?.maxStars || 100)) * 100);
  const streakDays = gData.streakDays || 0;
  const starsToNext = Math.max(0, (gData.level?.maxStars || 100) - (gData.totalStars || 0));

  /* ═══════════════════════ RENDER ═══════════════════════ */
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      data-home-content
      style={{ fontFamily: "'Nunito', sans-serif", position: 'relative' }}
    >
      {/* ── Global keyframes ── */}
      <style>{`
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: .5; } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        @keyframes wave { 0%,100% { transform: rotate(0deg); } 25% { transform: rotate(15deg); } 75% { transform: rotate(-10deg); } }
        @keyframes goalRing { from { stroke-dashoffset: 283; } }
        @keyframes slideDown { from { transform: translateY(-100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes gradientBg { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
        @keyframes bounce { 0%,100% { transform: scale(1); } 50% { transform: scale(1.25); } }
        @keyframes sparkle { 0% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(0) translateY(-20px); } }
      `}</style>


      {/* ═══ 3. STATS ROW ═══ */}
      <motion.section variants={fadeInUp} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        {/* Stars today */}
        <div style={{
          background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, padding: '24px 20px',
          textAlign: 'center', position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>⭐</div>
          {isLoading ? <Skel w={60} h={32} /> : (
            <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 32, color: '#f59e0b' }}>{starCount}</div>
          )}
          <div style={{ fontSize: 12, color: sc, fontWeight: 700 }}>Stars Earned</div>
          {/* Sparkle particles */}
          {starCount > 0 && [0,1,2].map(i => (
            <div key={i} style={{
              position: 'absolute', top: `${20+i*15}%`, right: `${15+i*10}%`,
              width: 6, height: 6, borderRadius: '50%', background: '#fbbf24',
              animation: `sparkle 2s ${i*.4}s ease-in-out infinite`, opacity: .6
            }}/>
          ))}
        </div>

        {/* Streak */}
        <div style={{
          background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, padding: '24px 20px',
          textAlign: 'center', boxShadow: streakDays >= 7 ? '0 0 24px rgba(245,158,11,.3)' : 'none'
        }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🔥</div>
          {isLoading ? <Skel w={60} h={32} /> : (
            <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 32, color: '#ef4444' }}>{streakDays}d</div>
          )}
          <div style={{ fontSize: 12, color: sc, fontWeight: 700 }}>Streak {streakDays >= 7 ? '🏆' : ''}</div>
        </div>

        {/* Level progress */}
        <div style={{
          background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, padding: '24px 20px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🎮</div>
          <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 18, color: C, marginBottom: 8 }}>
            Level {gData.currentLevel || 1}
          </div>
          <div style={{ background: D ? 'rgba(255,255,255,.08)' : '#f1f5f9', borderRadius: 50, height: 10, overflow: 'hidden' }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${levelPct}%` }}
              transition={{ duration: 1.2, ease: 'easeOut', delay: 0.4 }}
              style={{ height: '100%', borderRadius: 50, background: `linear-gradient(90deg, ${C}, #ec4899)` }}
            />
          </div>
          <div style={{ fontSize: 11, color: sc, fontWeight: 700, marginTop: 6 }}>{starsToNext} ⭐ to next level</div>
        </div>
      </motion.section>

      {/* ═══ 4. CONTINUE WHERE YOU LEFT OFF ═══ */}
      {inProgress.length > 0 && (
        <motion.section variants={fadeInUp} style={{ marginBottom: 24 }}>
          <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 18, color: tc, margin: '0 0 14px' }}>
            ▶️ Continue Where You Left Off
          </h3>
          <div style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 8 }}>
            {inProgress.map((p, i) => (
              <motion.div key={p._id || i} whileHover={{ y: -4, scale: 1.02 }}
                style={{
                  minWidth: 260, background: cb, border: `1.5px solid ${brd}`, borderRadius: 22,
                  padding: '20px', display: 'flex', flexDirection: 'column', gap: 12, flexShrink: 0
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: C + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🎯</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: 14, color: tc }}>{p.activityId?.title || 'Activity'}</div>
                    <div style={{ fontSize: 11, color: sc }}>{Math.round(p.completionRate || 0)}% complete</div>
                  </div>
                </div>
                <div style={{ background: D ? 'rgba(255,255,255,.08)' : '#f1f5f9', borderRadius: 50, height: 6, overflow: 'hidden' }}>
                  <div style={{ width: `${p.completionRate || 0}%`, height: '100%', borderRadius: 50, background: `linear-gradient(90deg, ${C}, #10b981)` }} />
                </div>
                <button style={{
                  background: C, color: '#fff', border: 'none', borderRadius: 14, padding: '10px',
                  fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: "'Fredoka One', cursive",
                  animation: 'pulse 2s ease-in-out infinite'
                }}>
                  ▶ Resume
                </button>
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}

      {/* ═══ 5. TODAY'S ASSIGNED TASKS ═══ */}
      <motion.section variants={fadeInUp} style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 18, color: tc, margin: 0 }}>
            📋 Today's Tasks
          </h3>
          {/* Daily goal ring */}
          <div style={{ position: 'relative', width: 52, height: 52 }}>
            <svg width="52" height="52" viewBox="0 0 52 52" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="26" cy="26" r="22" fill="none" stroke={D ? 'rgba(255,255,255,.08)' : '#f1f5f9'} strokeWidth="4" />
              <circle cx="26" cy="26" r="22" fill="none" stroke={C} strokeWidth="4"
                strokeDasharray={138} strokeDashoffset={todayTasks.length > 0 ? 138 - (doneTasks / todayTasks.length) * 138 : 138}
                strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease', animation: 'goalRing 1.5s ease forwards' }}
              />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 11, color: tc }}>
              {doneTasks}/{todayTasks.length}
            </div>
          </div>
        </div>

        {todayTasks.length === 0 ? (
          <div style={{
            background: cb, border: `1.5px dashed ${brd}`, borderRadius: 22, padding: '32px 24px',
            textAlign: 'center', color: sc
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
            <div style={{ fontWeight: 800, fontSize: 16, color: tc, marginBottom: 6 }}>All caught up!</div>
            <div style={{ fontSize: 13 }}>No tasks assigned for today. Enjoy your free time or explore more activities!</div>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 8 }}>
            {todayTasks.map((a, i) => {
              const act = a.activityId || {};
              const isDone = a.isCompleted;
              return (
                <motion.div key={a._id || i} whileHover={{ y: -4 }}
                  style={{
                    minWidth: 200, background: cb, border: `1.5px solid ${brd}`, borderRadius: 20,
                    padding: '18px', display: 'flex', flexDirection: 'column', gap: 10, flexShrink: 0
                  }}
                >
                  <div style={{ fontSize: 28 }}>{act.type === 'puzzle' ? '🧩' : act.type === 'memory' ? '🧠' : '🎮'}</div>
                  <div style={{ fontWeight: 800, fontSize: 14, color: tc, lineHeight: 1.3 }}>{act.title || 'Activity'}</div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: 10, background: C + '15', color: C, padding: '3px 10px', borderRadius: 50, fontWeight: 800 }}>
                      {act.difficultyLevel || 'easy'}
                    </span>
                    {act.estimatedTime && (
                      <span style={{ fontSize: 10, background: D ? 'rgba(255,255,255,.05)' : '#f1f5f9', color: sc, padding: '3px 10px', borderRadius: 50, fontWeight: 700 }}>
                        ⏱ {act.estimatedTime}m
                      </span>
                    )}
                  </div>
                  {isDone ? (
                    <div style={{ background: '#10b98115', color: '#10b981', borderRadius: 14, padding: '8px', textAlign: 'center', fontWeight: 800, fontSize: 13 }}>
                      ✅ Completed
                    </div>
                  ) : (
                    <button style={{
                      background: C, color: '#fff', border: 'none', borderRadius: 14, padding: '10px',
                      fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: "'Fredoka One', cursive"
                    }}>
                      ▶ Start
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.section>

      {/* ═══ 6. TEACHER'S NOTE ═══ */}
      <motion.section variants={fadeInUp} style={{
        background: latestNote
          ? 'linear-gradient(135deg, #fef3c7, #fde68a)'
          : (D ? 'rgba(255,255,255,.03)' : '#fefce8'),
        borderRadius: 22, padding: '22px 24px', marginBottom: 24,
        border: latestNote ? '1.5px solid #fbbf2444' : `1.5px dashed ${brd}`,
        position: 'relative'
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#f59e0b22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>👩‍🏫</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 14, color: latestNote ? '#92400e' : sc, marginBottom: 4 }}>Teacher's Note</div>
            {latestNote ? (
              <>
                <div style={{ fontSize: 14, color: '#78350f', lineHeight: 1.6, fontWeight: 600 }}>
                  {latestNote.message || latestNote.comment || 'Great job on your recent activities!'}
                </div>
                <div style={{ fontSize: 11, color: '#b45309', marginTop: 8, fontWeight: 700 }}>
                  {latestNote.createdAt ? new Date(latestNote.createdAt).toLocaleDateString() : ''}
                </div>
              </>
            ) : (
              <div style={{ fontSize: 14, color: sc, lineHeight: 1.6, fontWeight: 600, fontStyle: 'italic' }}>
                No notes from your teacher yet. Keep up the great work! 🌟
              </div>
            )}
          </div>
          {latestNote && (
            <button onClick={() => speak(latestNote.message || latestNote.comment || '')} style={{
              background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 12, padding: '8px 14px',
              fontWeight: 800, fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0
            }}>
              🔊 Listen
            </button>
          )}
        </div>
      </motion.section>

      {/* ═══ 7. WEEKLY WORKSHEET REMINDER ═══ */}
      <motion.section variants={fadeInUp} style={{
        background: pendingWorksheets.length > 0
          ? (D ? 'linear-gradient(135deg, rgba(99,102,241,.15), rgba(79,70,229,.1))' : 'linear-gradient(135deg, #eef2ff, #e0e7ff)')
          : (D ? 'rgba(255,255,255,.03)' : '#f5f3ff'),
        borderRadius: 22, padding: '22px 24px', marginBottom: 24,
        border: pendingWorksheets.length > 0 ? '1.5px solid #6366f133' : `1.5px dashed ${brd}`,
        position: 'relative', overflow: 'hidden'
      }}>
        {/* Decorative background icon */}
        <div style={{ position: 'absolute', right: -10, top: -10, fontSize: 80, opacity: .06, pointerEvents: 'none' }}>📝</div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 14, background: '#6366f122', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>📄</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, color: pendingWorksheets.length > 0 ? '#4338ca' : sc }}>Weekly Worksheets</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: pendingWorksheets.length > 0 ? '#6366f1' : sc }}>
                {pendingWorksheets.length > 0 ? `${pendingWorksheets.length} pending worksheet${pendingWorksheets.length > 1 ? 's' : ''}` : 'All worksheets completed! 🎉'}
              </div>
            </div>
          </div>
          {pendingWorksheets.length > 0 ? (
            <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 6 }}>
              {pendingWorksheets.slice(0, 5).map((w, i) => {
                const ws = w.worksheetId || w;
                const dueDate = w.dueDate ? new Date(w.dueDate) : null;
                const isOverdue = dueDate && dueDate < new Date();
                return (
                  <motion.div key={ws._id || i} whileHover={{ y: -3, scale: 1.02 }}
                    style={{
                      minWidth: 200, background: D ? 'rgba(255,255,255,.05)' : '#fff',
                      border: `1.5px solid ${isOverdue ? '#f59e0b44' : '#6366f122'}`,
                      borderRadius: 16, padding: '14px 16px', flexShrink: 0,
                      transition: 'all .2s'
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: 13, color: tc, marginBottom: 6, lineHeight: 1.3 }}>
                      {ws.title || 'Worksheet'}
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      {ws.category && (
                        <span style={{ fontSize: 10, background: '#6366f115', color: '#6366f1', padding: '2px 8px', borderRadius: 50, fontWeight: 800 }}>
                          {ws.category}
                        </span>
                      )}
                      {dueDate && (
                        <span style={{
                          fontSize: 10, padding: '2px 8px', borderRadius: 50, fontWeight: 800,
                          background: isOverdue ? '#f59e0b15' : '#10b98115',
                          color: isOverdue ? '#f59e0b' : '#10b981'
                        }}>
                          {isOverdue ? '⚠️ Overdue' : `📅 ${dueDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div style={{ fontSize: 13, color: sc, fontStyle: 'italic' }}>
              Great work! You've completed all your worksheets for this week.
            </div>
          )}
        </div>
      </motion.section>
    </motion.div>
  );
}
