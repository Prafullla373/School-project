import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAIRecommendations } from '../../services/teacherService';
import { motion, AnimatePresence } from 'framer-motion';

const LEVEL_COLORS = { 1: '#3b82f6', 2: '#10b981', 3: '#f59e0b', 4: '#ef4444', 5: '#7c3aed' };
const STATUS_ICONS = { struggling: '🔴', steady: '🟡', excelling: '🟢' };
const DIFF_BADGE = { easy: { bg: '#3b82f618', c: '#3b82f6' }, medium: { bg: '#f59e0b18', c: '#f59e0b' }, hard: { bg: '#ef444418', c: '#ef4444' }, advanced: { bg: '#7c3aed18', c: '#7c3aed' }, beginner: { bg: '#10b98118', c: '#10b981' } };
const TYPE_ICONS = { matching: '🃏', sorting: '📦', puzzle: '🧩', tracing: '✏️', counting: '🔢', reading: '📖', coloring: '🎨', quiz: '📝', drag_and_drop: '🖱️', memory: '🧠', pattern: '🔷', phonics: '📢' };
const CARD = { background: '#161622', border: '1px solid #1e1e2e', borderRadius: 24, padding: '1.5rem', transition: 'all 0.4s cubic-bezier(0.34,1.56,0.64,1)' };

export default function TeacherAIRecommendations() {
  const [expandedStudent, setExpandedStudent] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const { data: res, isLoading } = useQuery({ refetchInterval: 1000, 
    queryKey: ['teacherAIRecommendations'],
    queryFn: getAIRecommendations,
    staleTime: 60000,
  });

  const d = res?.data || {};
  const students = d.students || [];
  const cs = d.classSummary || {};
  const classWeak = d.classWeakSkills || [];

  const filtered = useMemo(() => {
    let arr = [...students];
    if (filter !== 'all') arr = arr.filter(s => s.status === filter);
    if (search.trim()) arr = arr.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));
    return arr;
  }, [students, filter, search]);

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '8rem 2rem' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
          style={{ fontSize: '3.5rem', display: 'inline-block' }}>🤖</motion.div>
        <h3 style={{ fontFamily: '"Plus Jakarta Sans"', color: '#e8e8f8', marginTop: '1rem', fontSize: 20 }}>AI Engine Processing...</h3>
        <p style={{ color: '#6b7280', fontSize: 14 }}>Analyzing student data & generating smart recommendations</p>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", position: 'relative' }}>
      {/* Ambient */}
      <div style={{ position: 'absolute', top: -60, right: '10%', width: 500, height: 350, background: 'radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
          <div style={{ width: 52, height: 52, borderRadius: 18, background: '#10b98118', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, boxShadow: '0 4px 14px rgba(16,185,129,0.2)' }}>🤖</div>
          <div>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 28, fontWeight: 800, color: '#e8e8f8', margin: 0 }}>AI Recommendations</h2>
            <p style={{ fontSize: 15, color: '#6b7280', margin: 0, fontWeight: 600 }}>Smart activity suggestions based on weak skills, performance & learning patterns</p>
          </div>
        </div>

        {/* ═══ ROW 1: Class Overview Cards ═══ */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
          {[
            { icon: '👩‍🎓', label: 'Total Students', value: cs.totalStudents || 0, color: '#6366f1' },
            { icon: '🔴', label: 'Needs Support', value: cs.struggling || 0, color: '#ef4444' },
            { icon: '🟡', label: 'On Track', value: cs.steady || 0, color: '#f59e0b' },
            { icon: '🟢', label: 'Excelling', value: cs.excelling || 0, color: '#10b981' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4, boxShadow: `0 12px 30px ${s.color}20` }}
              style={{ ...CARD, textAlign: 'center', cursor: 'default', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${Math.min(Math.max((s.value / Math.max(cs.totalStudents || 1, 1)) * 100, 5), 100)}%`, background: `${s.color}08`, transition: 'height 0.8s', borderRadius: '0 0 24px 24px' }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 26, marginBottom: 6 }}>{s.icon}</div>
                <div style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 32, fontWeight: 900, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#6b7280', marginTop: 4 }}>{s.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ═══ ROW 2: Class Weak Skills + Filter ═══ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          {/* Class Weak Skills */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            style={CARD}>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 17, fontWeight: 800, color: '#ef4444', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
              ⚠️ Class-Wide Weak Areas
              <span style={{ fontSize: 11, background: '#ef444418', color: '#ef4444', borderRadius: 50, padding: '3px 10px', fontWeight: 900 }}>AI Detected</span>
            </h3>
            {classWeak.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 24, color: '#6b7280', fontSize: 14 }}>
                <div style={{ fontSize: 28, marginBottom: 6 }}>🎉</div>
                <p style={{ fontWeight: 700 }}>No class-wide weak areas detected!</p>
              </div>
            ) : classWeak.map((w, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 14, background: '#ef444408', border: '1px solid #ef444415', marginBottom: 8 }}>
                <div style={{ width: 38, height: 38, borderRadius: 12, background: '#ef444418', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                  {['🔴', '🟠', '🟡', '⚡', '⚠️'][i] || '⚠️'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#e8e8f8' }}>{w.skill}</div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>{w.count} student{w.count > 1 ? 's' : ''} below 60%</div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 900, color: '#ef4444' }}>⬇ Low</div>
              </div>
            ))}
          </motion.div>

          {/* AI Summary Panel */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}
            style={{ ...CARD, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'linear-gradient(90deg, #10b981, #3b82f6, #7c3aed)', backgroundSize: '200%', animation: 'shimmer 4s linear infinite' }} />
            <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 17, fontWeight: 800, color: '#10b981', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
              🧠 AI Insight Summary
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ padding: '14px', borderRadius: 14, background: '#10b98108', border: '1px solid #10b98118' }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#10b981', marginBottom: 4 }}>📊 Performance Distribution</div>
                <div style={{ display: 'flex', gap: 6, height: 10, borderRadius: 50, overflow: 'hidden', background: 'rgba(255,255,255,.04)' }}>
                  {cs.struggling > 0 && <div style={{ width: `${(cs.struggling / (cs.totalStudents || 1)) * 100}%`, background: '#ef4444', borderRadius: 50 }} />}
                  {cs.steady > 0 && <div style={{ width: `${(cs.steady / (cs.totalStudents || 1)) * 100}%`, background: '#f59e0b', borderRadius: 50 }} />}
                  {cs.excelling > 0 && <div style={{ width: `${(cs.excelling / (cs.totalStudents || 1)) * 100}%`, background: '#10b981', borderRadius: 50 }} />}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                  {[{ l: 'Needs Help', v: cs.struggling, c: '#ef4444' }, { l: 'On Track', v: cs.steady, c: '#f59e0b' }, { l: 'Excelling', v: cs.excelling, c: '#10b981' }].map((x, i) => (
                    <span key={i} style={{ fontSize: 11, fontWeight: 800, color: x.c }}>{x.l}: {x.v || 0}</span>
                  ))}
                </div>
              </div>
              <div style={{ padding: '14px', borderRadius: 14, background: '#6366f108', border: '1px solid #6366f118' }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#6366f1', marginBottom: 4 }}>📚 Activity Pool</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#e8e8f8' }}>{d.totalActivitiesAvailable || 0}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>approved activities available for recommendation</div>
              </div>
              {classWeak.length > 0 && (
                <div style={{ padding: '14px', borderRadius: 14, background: '#f59e0b08', border: '1px solid #f59e0b18' }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#f59e0b', marginBottom: 4 }}>💡 Top Recommendation</div>
                  <div style={{ fontSize: 14, color: '#e8e8f8', fontWeight: 700 }}>
                    Focus class activities on <span style={{ color: '#ef4444', fontWeight: 900 }}>{classWeak[0]?.skill}</span> — {classWeak[0]?.count} students struggling.
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* ═══ ROW 3: Filter + Search ═══ */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {[
              { key: 'all', label: 'All Students', icon: '👩‍🎓' },
              { key: 'struggling', label: 'Needs Support', icon: '🔴' },
              { key: 'steady', label: 'On Track', icon: '🟡' },
              { key: 'excelling', label: 'Excelling', icon: '🟢' },
            ].map(f => (
              <button key={f.key} onClick={() => setFilter(f.key)} style={{
                padding: '8px 16px', borderRadius: 50, border: 'none', fontSize: 13, fontWeight: 800, cursor: 'pointer',
                background: filter === f.key ? '#10b981' : 'rgba(255,255,255,.06)', color: filter === f.key ? '#fff' : '#6b7280',
                transition: 'all 0.2s', boxShadow: filter === f.key ? '0 4px 12px rgba(16,185,129,0.3)' : 'none',
                display: 'flex', alignItems: 'center', gap: 5,
              }}>{f.icon} {f.label}</button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,.06)', borderRadius: 14, padding: '8px 14px', border: '1px solid rgba(255,255,255,.08)', minWidth: 250 }}>
            <span style={{ fontSize: 14 }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search student..."
              style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#e8e8f8', fontSize: 14, fontWeight: 700, fontFamily: "'Nunito'" }} />
            {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: 14 }}>✕</button>}
          </div>
        </div>

        {/* ═══ ROW 4: Student Cards ═══ */}
        <AnimatePresence>
          {filtered.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ ...CARD, textAlign: 'center', padding: 50 }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>🔍</div>
              <p style={{ color: '#6b7280', fontSize: 16, fontWeight: 700 }}>No students match your filter.</p>
            </motion.div>
          ) : filtered.map((s, i) => {
            const isExpanded = expandedStudent === s._id;
            const lc = LEVEL_COLORS[s.level] || '#6366f1';
            return (
              <motion.div key={s._id} layout initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }} transition={{ delay: i * 0.03 }}
                style={{ marginBottom: 12 }}>
                {/* Card Header */}
                <div onClick={() => setExpandedStudent(isExpanded ? null : s._id)}
                  style={{
                    ...CARD, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16,
                    border: isExpanded ? `2px solid ${s.statusColor}40` : '1px solid #1e1e2e',
                    boxShadow: isExpanded ? `0 8px 24px ${s.statusColor}15` : 'none',
                  }}
                  onMouseEnter={e => { if (!isExpanded) e.currentTarget.style.border = `1px solid ${s.statusColor}30`; }}
                  onMouseLeave={e => { if (!isExpanded) e.currentTarget.style.border = '1px solid #1e1e2e'; }}>
                  {/* Status */}
                  <div style={{ fontSize: 20 }}>{STATUS_ICONS[s.status]}</div>
                  {/* Avatar */}
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: s.photo ? 'none' : lc + '22', border: `2.5px solid ${lc}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 900, color: lc, overflow: 'hidden', flexShrink: 0 }}>
                    {s.photo ? <img src={s.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : s.name[0]}
                  </div>
                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 16, fontWeight: 800, color: '#e8e8f8' }}>{s.name}</span>
                      <span style={{ fontSize: 11, fontWeight: 900, background: s.statusColor + '18', color: s.statusColor, borderRadius: 50, padding: '2px 10px' }}>{s.statusLabel}</span>
                    </div>
                    <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      💡 {s.insight}
                    </div>
                  </div>
                  {/* Quick stats */}
                  <div style={{ display: 'flex', gap: 16, flexShrink: 0 }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 900, color: s.recentAccuracy >= 80 ? '#10b981' : s.recentAccuracy >= 50 ? '#f59e0b' : '#ef4444' }}>{s.recentAccuracy}%</div>
                      <div style={{ fontSize: 10, color: '#6b7280', fontWeight: 800 }}>Accuracy</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 900, color: '#fbbf24' }}>🔥{s.streakDays}</div>
                      <div style={{ fontSize: 10, color: '#6b7280', fontWeight: 800 }}>Streak</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 900, color: '#6366f1' }}>{s.recommendations?.length || 0}</div>
                      <div style={{ fontSize: 10, color: '#6b7280', fontWeight: 800 }}>Suggested</div>
                    </div>
                  </div>
                  {/* Expand arrow */}
                  <div style={{ fontSize: 14, color: '#6b7280', transition: 'transform 0.3s', transform: isExpanded ? 'rotate(180deg)' : 'none' }}>▼</div>
                </div>

                {/* Expanded Detail */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      style={{ overflow: 'hidden' }}>
                      <div style={{ background: '#161622', border: '1px solid #1e1e2e', borderTop: 'none', borderRadius: '0 0 24px 24px', padding: '1.5rem' }}>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                          {/* Left: Skill Breakdown */}
                          <div>
                            <h4 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 15, fontWeight: 800, color: '#e8e8f8', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 6 }}>
                              🧠 Skill Analysis
                              {s.weakSkills.length > 0 && <span style={{ fontSize: 10, background: '#ef444418', color: '#ef4444', borderRadius: 50, padding: '2px 8px', fontWeight: 900 }}>{s.weakSkills.length} weak</span>}
                            </h4>
                            {(s.skillBreakdown || []).map((sk, j) => {
                              const isWeak = sk.avg < 60;
                              const c = sk.avg >= 80 ? '#10b981' : sk.avg >= 60 ? '#22c55e' : sk.avg >= 40 ? '#f59e0b' : '#ef4444';
                              return (
                                <div key={j} style={{ marginBottom: 10 }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                                    <span style={{ fontSize: 13, fontWeight: 800, color: '#e8e8f8', display: 'flex', alignItems: 'center', gap: 4 }}>
                                      {isWeak && <span style={{ fontSize: 10 }}>⚠️</span>} {sk.skill}
                                    </span>
                                    <span style={{ fontSize: 13, fontWeight: 900, color: c }}>{sk.avg}%</span>
                                  </div>
                                  <div style={{ height: 7, background: 'rgba(255,255,255,.06)', borderRadius: 50, overflow: 'hidden' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: `${sk.avg}%` }}
                                      transition={{ delay: j * 0.05, duration: 0.6 }}
                                      style={{ height: '100%', background: c, borderRadius: 50, boxShadow: `0 0 8px ${c}30` }} />
                                  </div>
                                  <div style={{ fontSize: 10, color: '#6b7280', marginTop: 2 }}>{sk.sessions} sessions</div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Right: Recommended Activities */}
                          <div>
                            <h4 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 15, fontWeight: 800, color: '#10b981', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 6 }}>
                              🤖 Recommended Activities
                            </h4>
                            {(s.recommendations || []).length === 0 ? (
                              <div style={{ textAlign: 'center', padding: 24, color: '#6b7280', fontSize: 13 }}>
                                <div style={{ fontSize: 28, marginBottom: 6 }}>📭</div>
                                <p style={{ fontWeight: 700 }}>No recommendations available. Student needs more activity data.</p>
                              </div>
                            ) : s.recommendations.map((r, j) => {
                              const db = DIFF_BADGE[r.difficultyLevel] || DIFF_BADGE.beginner;
                              const ti = TYPE_ICONS[r.type] || '📝';
                              return (
                                <motion.div key={j} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.1 + j * 0.05 }}
                                  style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px', borderRadius: 16, background: 'rgba(255,255,255,.02)', border: '1px solid rgba(255,255,255,.06)', marginBottom: 8, transition: 'all 0.2s' }}
                                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(16,185,129,0.05)'}
                                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,.02)'}>
                                  <div style={{ width: 40, height: 40, borderRadius: 12, background: '#10b98110', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{ti}</div>
                                  <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 14, fontWeight: 800, color: '#e8e8f8', marginBottom: 3 }}>{r.title}</div>
                                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                                      <span style={{ fontSize: 10, fontWeight: 900, background: db.bg, color: db.c, borderRadius: 50, padding: '2px 8px', textTransform: 'capitalize' }}>{r.difficultyLevel}</span>
                                      <span style={{ fontSize: 10, fontWeight: 900, background: '#6366f118', color: '#818cf8', borderRadius: 50, padding: '2px 8px' }}>{r.type}</span>
                                      {r.estimatedTime && <span style={{ fontSize: 10, fontWeight: 800, color: '#6b7280' }}>⏱ {Math.round(r.estimatedTime / 60)}min</span>}
                                    </div>
                                    {r.cognitiveSkills?.length > 0 && (
                                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 4 }}>
                                        {r.cognitiveSkills.map((cs, k) => (
                                          <span key={k} style={{ fontSize: 9, fontWeight: 800, background: '#7c3aed15', color: '#a78bfa', borderRadius: 50, padding: '1px 7px' }}>{cs}</span>
                                        ))}
                                      </div>
                                    )}
                                    <div style={{ fontSize: 11, color: '#6b7280', fontStyle: 'italic' }}>💡 {r.reason}</div>
                                  </div>
                                </motion.div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
    </div>
  );
}
