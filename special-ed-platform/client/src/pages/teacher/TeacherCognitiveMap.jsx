import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getCognitiveMap } from '../../services/teacherService';
import { motion, AnimatePresence } from 'framer-motion';
import { onProgressUpdated } from '../../services/notificationSocket.js';

/* ── Color helpers ── */
const accColor = (v) => v >= 80 ? '#10b981' : v >= 60 ? '#22c55e' : v >= 40 ? '#f59e0b' : v >= 20 ? '#f97316' : '#ef4444';
const accBg = (v) => v >= 80 ? '#10b98128' : v >= 60 ? '#22c55e28' : v >= 40 ? '#f59e0b28' : v >= 20 ? '#f9731628' : '#ef444428';
const SKILL_ICONS = { Memory: '🧠', Focus: '🎯', Motor: '✋', Language: '📖', Reasoning: '💡', Pattern: '🔷', Visual: '👁️', Number: '🔢', Phonics: '📢', Reading: '📘', Comprehension: '📚', Shapes: '🔺', Science: '🔬', Social: '🤝', Emotional: '😊', Calm: '🧘', Time: '⏰', Nature: '🌿', Addition: '➕', Math: '➗', Thinking: '🧩', Knowledge: '🌍', Literacy: '📝', 'Self-Reg': '🎡', World: '🗺️', General: '⭐' };
const DIFF_COLORS = { beginner: '#3b82f6', medium: '#f59e0b', advanced: '#ef4444' };
const LEVEL_COLORS = { 1: '#3b82f6', 2: '#10b981', 3: '#f59e0b', 4: '#ef4444', 5: '#7c3aed' };

const CARD = {
  background: '#161622', border: '1px solid #1e1e2e', borderRadius: 24, padding: '1.5rem',
  transition: 'all 0.4s cubic-bezier(0.34,1.56,0.64,1)',
};

/* ── Animated Counter ── */
function Ctr({ to, suffix = '' }) {
  const [v, setV] = React.useState(0);
  React.useEffect(() => {
    if (!to) return;
    let cur = 0, step = 0;
    const inc = to / 25;
    const t = setInterval(() => { step++; cur = Math.min(Math.round(inc * step), to); setV(cur); if (step >= 25) clearInterval(t); }, 30);
    return () => clearInterval(t);
  }, [to]);
  return <>{v}{suffix}</>;
}

/* ══════════════════════════════════════════════════════ */
export default function TeacherCognitiveMap() {
  const qc = useQueryClient();
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [hovSkill, setHovSkill] = useState(null);
  const [hovCell, setHovCell] = useState(null);

  const { data: res, isLoading } = useQuery({ refetchInterval: 30000, 
    queryKey: ['teacherCognitiveMap'],
    queryFn: getCognitiveMap,
    staleTime: 60000,
  });

  React.useEffect(() => {
    const unsub = onProgressUpdated(() => {
      qc.invalidateQueries({ queryKey: ['teacherCognitiveMap'] });
      qc.invalidateQueries({ queryKey: ['teacherPerformanceAnalytics'] });
      qc.invalidateQueries({ queryKey: ['teacherDashAnalytics'] });
    });
    return () => {
      unsub();
    };
  }, [qc]);

  const d = res?.data || {};
  const skills = d.skills || [];
  const heatmap = d.heatmap || [];
  const allSkillNames = d.allSkillNames || [];
  const activityTypes = d.activityTypes || [];
  const diffDist = d.difficultyDistribution || [];

  const selectedData = useMemo(() => {
    if (!selectedSkill) return null;
    return skills.find(s => s.skill === selectedSkill) || null;
  }, [selectedSkill, skills]);

  // Students who practiced the selected skill
  const studentsForSkill = useMemo(() => {
    if (!selectedSkill) return [];
    return heatmap.map(s => {
      const cell = s.cells.find(c => c.skill === selectedSkill);
      return { ...s, accuracy: cell?.avg, sessions: cell?.sessions || 0 };
    }).filter(s => s.sessions > 0).sort((a, b) => (b.accuracy || 0) - (a.accuracy || 0));
  }, [selectedSkill, heatmap]);

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '8rem 2rem' }}>
        <motion.div animate={{ rotate: [0, 360] }} transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
          style={{ fontSize: '3.5rem', display: 'inline-block' }}>🧠</motion.div>
        <h3 style={{ fontFamily: '"Plus Jakarta Sans"', color: '#e8e8f8', marginTop: '1rem' }}>Mapping Cognitive Skills...</h3>
        <p style={{ color: '#6b7280' }}>Analyzing student skill distributions</p>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", position: 'relative' }}>
      {/* Ambient glow */}
      <div style={{ position: 'absolute', top: -60, left: '20%', width: 600, height: 400, background: 'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
          <div style={{ width: 52, height: 52, borderRadius: 18, background: '#7c3aed18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, boxShadow: '0 4px 14px rgba(124,58,237,0.2)' }}>🧠</div>
          <div>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 28, fontWeight: 800, color: '#e8e8f8', margin: 0 }}>Cognitive Map</h2>
            <p style={{ fontSize: 15, color: '#6b7280', margin: 0, fontWeight: 600 }}>Skill-level breakdown showing cognitive strengths & growth areas across {d.totalStudents || 0} students</p>
          </div>
        </div>

        {/* ═══ ROW 1: Skill Category Cards ═══ */}
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 18, fontWeight: 800, color: '#7c3aed', letterSpacing: 0.5, margin: '0 0 16px' }}>🎯 Cognitive Skills Overview — Click to explore</h3>
          {skills.length === 0 ? (
            <div style={{ ...CARD, textAlign: 'center', padding: 40 }}>
              <div style={{ fontSize: '3rem', marginBottom: 8 }}>📊</div>
              <p style={{ color: '#6b7280', fontWeight: 700 }}>No activity data yet. Skills will appear once students complete activities.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
              {skills.map((sk, i) => {
                const isSelected = selectedSkill === sk.skill;
                const isHov = hovSkill === sk.skill;
                const icon = SKILL_ICONS[sk.skill] || '⭐';
                return (
                  <motion.div key={sk.skill}
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                    whileHover={{ y: -6 }}
                    onClick={() => setSelectedSkill(isSelected ? null : sk.skill)}
                    onMouseEnter={() => setHovSkill(sk.skill)} onMouseLeave={() => setHovSkill(null)}
                    style={{
                      ...CARD, cursor: 'pointer', position: 'relative', overflow: 'hidden',
                      border: isSelected ? `2px solid ${accColor(sk.avgAccuracy)}` : '1px solid #1e1e2e',
                      boxShadow: isSelected ? `0 12px 30px ${accColor(sk.avgAccuracy)}25` : isHov ? '0 8px 20px rgba(0,0,0,0.2)' : 'none',
                      transform: isSelected ? 'scale(1.02)' : 'none',
                    }}>
                    {/* Accuracy fill bg */}
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${sk.avgAccuracy}%`, background: accBg(sk.avgAccuracy), transition: 'height 0.8s ease', borderRadius: '0 0 24px 24px' }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                        <div style={{ width: 44, height: 44, borderRadius: 14, background: accBg(sk.avgAccuracy), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, transition: 'transform 0.3s', transform: isHov ? 'scale(1.15) rotate(-5deg)' : 'none' }}>
                          {icon}
                        </div>
                        <div style={{ fontSize: 22, fontWeight: 900, color: accColor(sk.avgAccuracy) }}>
                          {sk.avgAccuracy}%
                        </div>
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: '#e8e8f8', marginBottom: 4 }}>{sk.skill}</div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 12, fontWeight: 800, color: '#6b7280' }}>📝 {sk.totalSessions} sessions</span>
                        <span style={{ fontSize: 12, fontWeight: 800, color: '#6b7280' }}>👩‍🎓 {sk.studentCount}</span>
                        <span style={{ fontSize: 12, fontWeight: 800, color: '#fbbf24' }}>⭐ {sk.totalStars}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* ═══ EXPANDED SKILL DETAIL ═══ */}
        <AnimatePresence>
          {selectedSkill && selectedData && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden', marginBottom: 24 }}>
              <div style={{ ...CARD, border: `2px solid ${accColor(selectedData.avgAccuracy)}40`, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: `linear-gradient(90deg, ${accColor(selectedData.avgAccuracy)}, ${accColor(selectedData.avgAccuracy)}66)` }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 56, height: 56, borderRadius: 18, background: accBg(selectedData.avgAccuracy), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>{SKILL_ICONS[selectedData.skill] || '⭐'}</div>
                    <div>
                      <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 22, fontWeight: 800, color: '#e8e8f8', margin: 0 }}>{selectedData.skill} — Deep Dive</h3>
                      <p style={{ fontSize: 14, color: '#6b7280', margin: 0 }}>Detailed skill breakdown across students</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedSkill(null)} style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', color: '#e8e8f8', cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                </div>

                {/* Stats row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: 24 }}>
                  {[
                    { icon: '📊', label: 'Avg Accuracy', value: `${selectedData.avgAccuracy}%`, color: accColor(selectedData.avgAccuracy) },
                    { icon: '📝', label: 'Total Sessions', value: selectedData.totalSessions, color: '#6366f1' },
                    { icon: '👩‍🎓', label: 'Students', value: selectedData.studentCount, color: '#7c3aed' },
                    { icon: '⭐', label: 'Stars Earned', value: selectedData.totalStars, color: '#f59e0b' },
                    { icon: '⏱️', label: 'Avg Time', value: `${selectedData.avgTime}s`, color: '#06b6d4' },
                  ].map((s, i) => (
                    <div key={i} style={{ background: 'rgba(255,255,255,.03)', borderRadius: 16, padding: '14px', textAlign: 'center', border: '1px solid rgba(255,255,255,.05)' }}>
                      <div style={{ fontSize: 22, marginBottom: 4 }}>{s.icon}</div>
                      <div style={{ fontSize: 22, fontWeight: 900, color: s.color }}><Ctr to={typeof s.value === 'number' ? s.value : parseInt(s.value) || 0} suffix={String(s.value).includes('%') ? '%' : String(s.value).includes('s') ? 's' : ''} /></div>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#6b7280', letterSpacing: 0.5, marginTop: 2 }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Difficulty distribution for this skill */}
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 13, fontWeight: 900, color: '#6b7280', letterSpacing: 1, marginBottom: 8 }}>DIFFICULTY DISTRIBUTION</div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {Object.entries(selectedData.difficulties || {}).map(([diff, count], i) => {
                      const total = Object.values(selectedData.difficulties).reduce((s, v) => s + v, 0);
                      const pct = total ? Math.round((count / total) * 100) : 0;
                      return (
                        <div key={diff} style={{ flex: 1, background: 'rgba(255,255,255,.03)', borderRadius: 14, padding: '12px', border: `1px solid ${DIFF_COLORS[diff] || '#6366f1'}25` }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                            <span style={{ fontSize: 13, fontWeight: 800, color: DIFF_COLORS[diff] || '#6366f1', textTransform: 'capitalize' }}>{diff}</span>
                            <span style={{ fontSize: 13, fontWeight: 900, color: '#e8e8f8' }}>{count}</span>
                          </div>
                          <div style={{ height: 6, background: 'rgba(255,255,255,.06)', borderRadius: 50, overflow: 'hidden' }}>
                            <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6 }}
                              style={{ height: '100%', background: DIFF_COLORS[diff] || '#6366f1', borderRadius: 50 }} />
                          </div>
                          <div style={{ fontSize: 10, color: '#6b7280', marginTop: 3, textAlign: 'right' }}>{pct}%</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Students who practiced this skill */}
                <div style={{ fontSize: 13, fontWeight: 900, color: '#6b7280', letterSpacing: 1, marginBottom: 8 }}>STUDENT PERFORMANCE</div>
                <div style={{ maxHeight: 300, overflowY: 'auto', scrollbarWidth: 'thin' }}>
                  {studentsForSkill.map((s, i) => {
                    const lc = LEVEL_COLORS[s.level] || '#6366f1';
                    return (
                      <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 14, marginBottom: 4, transition: 'background 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.03)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <div style={{ width: 22, fontSize: 12, fontWeight: 900, color: i < 3 ? '#f59e0b' : '#6b7280', textAlign: 'center' }}>{i < 3 ? ['🥇', '🥈', '🥉'][i] : `#${i + 1}`}</div>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: s.photo ? 'none' : lc + '22', border: `2px solid ${lc}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 900, color: lc, overflow: 'hidden', flexShrink: 0 }}>
                          {s.photo ? <img src={s.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : s.name[0]}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 14, fontWeight: 800, color: '#e8e8f8' }}>{s.name}</div>
                          <div style={{ fontSize: 12, color: '#6b7280' }}>{s.sessions} sessions</div>
                        </div>
                        <div style={{ width: 80, height: 8, background: 'rgba(255,255,255,.06)', borderRadius: 50, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${s.accuracy || 0}%`, background: accColor(s.accuracy || 0), borderRadius: 50, transition: 'width 0.6s' }} />
                        </div>
                        <div style={{ fontSize: 16, fontWeight: 900, color: accColor(s.accuracy || 0), minWidth: 40, textAlign: 'right' }}>{s.accuracy || 0}%</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ═══ ROW 2: HEATMAP ═══ */}
        {heatmap.length > 0 && allSkillNames.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            style={{ ...CARD, marginBottom: 24, overflowX: 'auto' }}>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 18, fontWeight: 800, color: '#e8e8f8', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              🗺️ Student × Skill Heatmap
              <span style={{ fontSize: 12, background: '#7c3aed20', color: '#a78bfa', borderRadius: 50, padding: '3px 10px', fontWeight: 900 }}>Interactive</span>
            </h3>

            <div style={{ minWidth: Math.max(600, allSkillNames.length * 75 + 160) }}>
              {/* Column headers */}
              <div style={{ display: 'grid', gridTemplateColumns: `160px repeat(${allSkillNames.length}, 1fr)`, gap: 3, marginBottom: 3 }}>
                <div style={{ padding: '8px', fontSize: 12, fontWeight: 900, color: '#6b7280' }}>STUDENT</div>
                {allSkillNames.map(sk => (
                  <div key={sk} onClick={() => setSelectedSkill(sk === selectedSkill ? null : sk)}
                    style={{ padding: '8px 4px', fontSize: 11, fontWeight: 900, color: selectedSkill === sk ? '#a78bfa' : '#6b7280', textAlign: 'center', cursor: 'pointer', letterSpacing: 0.3, transition: 'color 0.2s', background: selectedSkill === sk ? '#7c3aed10' : 'transparent', borderRadius: '8px 8px 0 0' }}>
                    {(SKILL_ICONS[sk] || '⭐') + ' ' + (sk.length > 8 ? sk.slice(0, 7) + '…' : sk)}
                  </div>
                ))}
              </div>

              {/* Rows */}
              {heatmap.map((student, ri) => {
                const lc = LEVEL_COLORS[student.level] || '#6366f1';
                return (
                  <div key={student._id} style={{ display: 'grid', gridTemplateColumns: `160px repeat(${allSkillNames.length}, 1fr)`, gap: 3, marginBottom: 3 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px' }}>
                      <div style={{ width: 26, height: 26, borderRadius: '50%', background: student.photo ? 'none' : lc + '22', border: `2px solid ${lc}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 900, color: lc, overflow: 'hidden', flexShrink: 0 }}>
                        {student.photo ? <img src={student.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : student.name[0]}
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 800, color: '#e8e8f8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{student.name}</span>
                    </div>
                    {student.cells.map((cell, ci) => {
                      const cellId = `${ri}-${ci}`;
                      const isHov = hovCell === cellId;
                      return (
                        <div key={ci}
                          onMouseEnter={() => setHovCell(cellId)} onMouseLeave={() => setHovCell(null)}
                          style={{
                            padding: '8px 4px', borderRadius: 10, textAlign: 'center', cursor: 'default', position: 'relative',
                            background: cell.avg !== null ? accBg(cell.avg) : 'rgba(255,255,255,.02)',
                            border: `1px solid ${cell.avg !== null ? accColor(cell.avg) + '20' : 'rgba(255,255,255,.04)'}`,
                            transition: 'all 0.2s', transform: isHov ? 'scale(1.08)' : 'none',
                            boxShadow: isHov && cell.avg !== null ? `0 4px 12px ${accColor(cell.avg)}30` : 'none',
                          }}>
                          {cell.avg !== null ? (
                            <div style={{ fontSize: 15, fontWeight: 900, color: accColor(cell.avg) }}>{cell.avg}%</div>
                          ) : (
                            <div style={{ fontSize: 12, color: 'rgba(255,255,255,.15)' }}>—</div>
                          )}
                          {cell.sessions > 0 && <div style={{ fontSize: 8, color: '#6b7280', marginTop: 1 }}>{cell.sessions}s</div>}
                          {/* Tooltip */}
                          {isHov && cell.avg !== null && (
                            <div style={{ position: 'absolute', bottom: '100%', left: '50%', transform: 'translateX(-50%)', background: '#1e293b', color: '#fff', padding: '6px 10px', borderRadius: 8, fontSize: 10, fontWeight: 800, whiteSpace: 'nowrap', zIndex: 100, boxShadow: '0 4px 12px rgba(0,0,0,0.3)', marginBottom: 4 }}>
                              {student.name} — {cell.skill}: {cell.avg}% ({cell.sessions} sessions)
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}

              {/* Legend */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 16, justifyContent: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: '#6b7280' }}>Legend:</span>
                {[
                  { label: '80-100%', color: '#10b981' },
                  { label: '60-79%', color: '#22c55e' },
                  { label: '40-59%', color: '#f59e0b' },
                  { label: '20-39%', color: '#f97316' },
                  { label: '0-19%', color: '#ef4444' },
                ].map(l => (
                  <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <div style={{ width: 12, height: 12, borderRadius: 4, background: l.color + '35', border: `1px solid ${l.color}40` }} />
                    <span style={{ fontSize: 11, fontWeight: 800, color: '#6b7280' }}>{l.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ═══ ROW 3: Activity Types + Difficulty Distribution ═══ */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
          {/* Activity Types */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            style={CARD}>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 17, fontWeight: 800, color: '#6366f1', margin: '0 0 16px', letterSpacing: 0.5 }}>📚 Activity Type Breakdown</h3>
            {activityTypes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 30, color: '#6b7280' }}>No data</div>
            ) : activityTypes.map((at, i) => {
              const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#8b5cf6', '#84cc16'];
              const c = COLORS[i % COLORS.length];
              const maxC = Math.max(...activityTypes.map(x => x.count), 1);
              return (
                <div key={i} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />
                      <span style={{ fontSize: 14, fontWeight: 800, color: '#e8e8f8' }}>{at.type}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <span style={{ fontSize: 13, fontWeight: 900, color: c }}>{at.count} sessions</span>
                      <span style={{ fontSize: 13, fontWeight: 900, color: accColor(at.avgAccuracy) }}>{at.avgAccuracy}%</span>
                    </div>
                  </div>
                  <div style={{ height: 6, background: 'rgba(255,255,255,.06)', borderRadius: 50, overflow: 'hidden' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${(at.count / maxC) * 100}%` }}
                      transition={{ delay: 0.4 + i * 0.05, duration: 0.6 }}
                      style={{ height: '100%', background: c, borderRadius: 50 }} />
                  </div>
                </div>
              );
            })}
          </motion.div>

          {/* Difficulty Distribution */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            style={CARD}>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 17, fontWeight: 800, color: '#f59e0b', margin: '0 0 16px', letterSpacing: 0.5 }}>⚡ Difficulty Distribution</h3>
            {diffDist.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 30, color: '#6b7280' }}>No data</div>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, justifyContent: 'center', height: 160, marginBottom: 10 }}>
                  {diffDist.map((dd, i) => {
                    const maxC = Math.max(...diffDist.map(x => x.count), 1);
                    const pct = (dd.count / maxC) * 100;
                    const c = DIFF_COLORS[dd.difficulty] || '#6366f1';
                    return (
                      <div key={i} style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ fontSize: 16, fontWeight: 900, color: c, marginBottom: 6 }}>{dd.count}</div>
                        <motion.div initial={{ height: 0 }} animate={{ height: `${Math.max(pct, 10)}%` }}
                          transition={{ delay: 0.5 + i * 0.1, duration: 0.6 }}
                          style={{ width: 48, background: `linear-gradient(180deg, ${c}, ${c}55)`, borderRadius: '12px 12px 0 0', boxShadow: `0 0 15px ${c}25` }}
                        />
                        <div style={{ fontSize: 13, fontWeight: 800, color: c, marginTop: 8, textTransform: 'capitalize' }}>{dd.difficulty}</div>
                      </div>
                    );
                  })}
                </div>
                {/* Total */}
                <div style={{ textAlign: 'center', padding: 10, background: 'rgba(255,255,255,.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,.05)' }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#6b7280' }}>Total Sessions: </span>
                  <span style={{ fontSize: 15, fontWeight: 900, color: '#e8e8f8' }}>{d.totalSessions || 0}</span>
                </div>
              </>
            )}
          </motion.div>
        </div>

        {/* ═══ ROW 4: Summary Footer ═══ */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {[
            { icon: '🧠', label: 'Skills Tracked', value: skills.length, color: '#7c3aed' },
            { icon: '📝', label: 'Total Sessions', value: d.totalSessions || 0, color: '#6366f1' },
            { icon: '👩‍🎓', label: 'Students', value: d.totalStudents || 0, color: '#10b981' },
            { icon: '📚', label: 'Activity Types', value: activityTypes.length, color: '#f59e0b' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.08 }}
              whileHover={{ y: -4, boxShadow: `0 12px 30px ${s.color}20` }}
              style={{ ...CARD, textAlign: 'center', cursor: 'default' }}>
              <div style={{ fontSize: 26, marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 26, fontWeight: 900, color: s.color }}><Ctr to={s.value} /></div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#6b7280', letterSpacing: 0.5, marginTop: 3 }}>{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
