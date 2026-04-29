import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getChildProfile, getChildProgress, getChildBadges } from '../../services/parentService';

/* ════════════════════════════════════════════════════════════════
   📈 CHILD PERFORMANCE SECTION — Full real-data view for parents
   Shows: overall stats, cognitive skills, session history, badges
════════════════════════════════════════════════════════════════ */

const FONT = "'Fredoka One',cursive";
const BODY = "'Plus Jakarta Sans','Inter',sans-serif";

export default function ChildPerformanceSection({ darkMode }) {
  const [activeTab, setActiveTab] = useState('overview');
  const D = darkMode;
  const C = '#0891b2';

  /* ── Fetch all data ── */
  const { data: profRes, isLoading: pL } = useQuery({ queryKey: ['childProfile'], queryFn: getChildProfile, refetchInterval: 1000 });
  const { data: progRes, isLoading: prL } = useQuery({ queryKey: ['childProgress'], queryFn: getChildProgress, refetchInterval: 1000 });
  const { data: badgeRes, isLoading: bL } = useQuery({ queryKey: ['childBadges'], queryFn: getChildBadges, refetchInterval: 1000 });

  const student = profRes?.data?.student || {};
  const user = profRes?.data?.user || {};
  const progress = progRes?.data?.progress || [];
  const badges = badgeRes?.data?.badges || [];

  /* ── Derived stats ── */
  const totalStars = student.totalStars || 0;
  const totalBadges = student.totalBadges || 0;
  const currentLevel = student.currentLevel || 1;
  const streakDays = student.streakDays || 0;
  const avgAccuracy = progress.length
    ? Math.round(progress.reduce((s, p) => s + (p.accuracy || 0), 0) / progress.length)
    : 0;
  const totalSessions = progress.length;

  /* ── Skill breakdown ── */
  const skillsMap = {};
  progress.forEach(p => {
    const sk = p.cognitiveSkillPracticed || 'General';
    if (!skillsMap[sk]) skillsMap[sk] = { sum: 0, count: 0, stars: 0 };
    skillsMap[sk].sum += (p.accuracy || 0);
    skillsMap[sk].count += 1;
    skillsMap[sk].stars += (p.starsEarned || 0);
  });
  const skillColors = ['#0891b2', '#0ea5e9', '#7c3aed', '#f59e0b', '#ec4899', '#ef4444', '#6366f1', '#14b8a6'];
  const skills = Object.keys(skillsMap).map((sk, i) => ({
    name: sk,
    accuracy: Math.round(skillsMap[sk].sum / skillsMap[sk].count),
    sessions: skillsMap[sk].count,
    stars: skillsMap[sk].stars,
    color: skillColors[i % skillColors.length],
  }));

  /* ── Styles ── */
  const card = {
    background: D ? 'rgba(255,255,255,.04)' : '#fff',
    border: `1.5px solid ${D ? 'rgba(255,255,255,.08)' : '#f1f5f9'}`,
    borderRadius: 24, padding: '24px',
    boxShadow: D ? 'none' : '0 4px 20px rgba(0,0,0,.04)',
    transition: 'all .3s',
  };
  const tc = D ? '#e2e8f0' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.4)' : '#94a3b8';
  const bg2 = D ? 'rgba(255,255,255,.06)' : '#f8fafc';

  const LEVEL_NAMES = ['', 'Explorer 🌟', 'Adventurer 🚀', 'Champion 🏆', 'Master 👑', 'Legend 🌈'];

  if (pL || prL || bL) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <div style={{ fontSize: 48, marginBottom: 16, animation: 'mascotPop 2s ease-in-out infinite' }}>📊</div>
        <div style={{ fontFamily: FONT, fontSize: 20, color: C }}>Loading Performance Data...</div>
        <div style={{ fontSize: 13, color: sc, fontWeight: 600, marginTop: 8, fontFamily: BODY }}>Crunching your child's latest progress</div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: '📊 Overview', icon: '📊' },
    { id: 'skills', label: '🧠 Skills', icon: '🧠' },
    { id: 'history', label: '📋 Sessions', icon: '📋' },
    { id: 'badges', label: '🏅 Badges', icon: '🏅' },
  ];

  return (
    <div style={{ fontFamily: BODY, animation: 'cardIn .4s ease' }}>
      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <div style={{ width: 56, height: 56, borderRadius: 20, background: `linear-gradient(135deg, ${C}22, ${C}11)`, border: `2px solid ${C}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>📈</div>
        <div style={{ flex: 1, minWidth: 200 }}>
          <h2 style={{ fontFamily: FONT, fontSize: 26, color: tc, margin: '0 0 4px', letterSpacing: -0.3 }}>
            {user.name || student.userId?.name || "Your Child"}'s Performance
          </h2>
          <p style={{ fontSize: 14, color: sc, margin: 0, fontWeight: 600 }}>
            Track progress, skills, and achievements — all in one place
          </p>
        </div>
        <div style={{ background: D ? 'rgba(255,255,255,.06)' : C + '08', border: `1.5px solid ${C}22`, borderRadius: 16, padding: '10px 20px', textAlign: 'center' }}>
          <div style={{ fontFamily: FONT, fontSize: 24, color: C, lineHeight: 1 }}>Lv.{currentLevel}</div>
          <div style={{ fontSize: 10, fontWeight: 800, color: sc, letterSpacing: .5, marginTop: 2 }}>{LEVEL_NAMES[currentLevel] || 'Learner'}</div>
        </div>
      </div>

      {/* ── Tab Bar ── */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 28, background: bg2, borderRadius: 18, padding: 6, border: `1px solid ${D ? 'rgba(255,255,255,.06)' : '#e2e8f0'}` }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            style={{
              flex: 1, padding: '12px 8px', borderRadius: 14, border: 'none', cursor: 'pointer',
              background: activeTab === t.id ? (D ? 'rgba(255,255,255,.1)' : '#fff') : 'transparent',
              color: activeTab === t.id ? C : sc,
              fontFamily: BODY, fontSize: 13, fontWeight: activeTab === t.id ? 800 : 600,
              boxShadow: activeTab === t.id ? '0 4px 16px rgba(0,0,0,.08)' : 'none',
              transition: 'all .25s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ═══ TAB: OVERVIEW ═══ */}
      {activeTab === 'overview' && (
        <div style={{ animation: 'cardIn .35s ease' }}>
          {/* Stats Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 28 }}>
            {[
              ['⭐', totalStars, 'Total Stars', '#f59e0b'],
              ['🏅', totalBadges, 'Badges Earned', '#a855f7'],
              ['📊', `${avgAccuracy}%`, 'Avg Accuracy', '#0891b2'],
              ['🔥', `${streakDays}d`, 'Current Streak', '#ef4444'],
              ['📚', totalSessions, 'Total Sessions', '#3b82f6'],
              ['🧠', skills.length, 'Skills Practiced', '#7c3aed'],
            ].map(([ico, val, lbl, col], i) => (
              <div key={i} style={{
                ...card, padding: '22px 18px', textAlign: 'center', position: 'relative', overflow: 'hidden',
                borderColor: D ? `${col}22` : `${col}18`,
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 16px 40px ${col}18`; e.currentTarget.style.borderColor = col + '44'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = D ? `${col}22` : `${col}18`; }}
              >
                <div style={{ position: 'absolute', top: -8, right: -8, width: 48, height: 48, borderRadius: '50%', background: col + '08', pointerEvents: 'none' }} />
                <div style={{ fontSize: 32, marginBottom: 8, filter: `drop-shadow(0 4px 8px ${col}33)` }}>{ico}</div>
                <div style={{ fontFamily: FONT, fontSize: 28, color: col, lineHeight: 1, marginBottom: 4 }}>{val}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: sc, letterSpacing: .3, textTransform: 'uppercase' }}>{lbl}</div>
              </div>
            ))}
          </div>

          {/* Quick Skills Preview */}
          <div style={card}>
            <h3 style={{ fontFamily: FONT, fontSize: 18, color: tc, margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 36, height: 36, borderRadius: 12, background: C + '18', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🧠</span>
              Cognitive Skills Overview
            </h3>
            {skills.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40, color: sc, fontWeight: 600 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
                No activity sessions recorded yet. Progress will appear here once your child starts learning!
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 14 }}>
                {skills.slice(0, 6).map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 14, background: s.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ fontFamily: FONT, fontSize: 14, color: s.color }}>{s.accuracy}%</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 13, fontWeight: 800, color: tc }}>{s.name}</span>
                        <span style={{ fontSize: 11, color: sc, fontWeight: 600 }}>{s.sessions} sessions · {s.stars}⭐</span>
                      </div>
                      <div style={{ background: D ? 'rgba(255,255,255,.08)' : '#f1f5f9', borderRadius: 99, height: 8, overflow: 'hidden' }}>
                        <div style={{ width: `${s.accuracy}%`, height: '100%', background: `linear-gradient(90deg, ${s.color}, ${s.color}cc)`, borderRadius: 99, transition: 'width 1.2s cubic-bezier(.4,0,.2,1)', boxShadow: `0 0 12px ${s.color}44` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══ TAB: SKILLS ═══ */}
      {activeTab === 'skills' && (
        <div style={{ animation: 'cardIn .35s ease' }}>
          {skills.length === 0 ? (
            <div style={{ ...card, textAlign: 'center', padding: 60 }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>🧩</div>
              <h3 style={{ fontFamily: FONT, fontSize: 20, color: tc, margin: '0 0 8px' }}>No Skills Data Yet</h3>
              <p style={{ fontSize: 14, color: sc, fontWeight: 600, margin: 0 }}>Your child hasn't completed any activities yet.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
              {skills.map((s, i) => (
                <div key={i} style={{
                  ...card, position: 'relative', overflow: 'hidden',
                  borderColor: D ? s.color + '22' : s.color + '15',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = `0 20px 48px ${s.color}20`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: s.color + '08', pointerEvents: 'none' }} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
                    <div style={{ width: 52, height: 52, borderRadius: 18, background: `linear-gradient(135deg, ${s.color}22, ${s.color}11)`, border: `1.5px solid ${s.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontFamily: FONT, fontSize: 20, color: s.color }}>{s.accuracy}%</span>
                    </div>
                    <div>
                      <div style={{ fontFamily: FONT, fontSize: 18, color: tc, lineHeight: 1.2 }}>{s.name}</div>
                      <div style={{ fontSize: 12, color: sc, fontWeight: 600, marginTop: 2 }}>{s.sessions} sessions completed</div>
                    </div>
                  </div>
                  <div style={{ background: D ? 'rgba(255,255,255,.06)' : '#f8fafc', borderRadius: 14, padding: '14px 16px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 16 }}>
                    {[
                      ['📊', `${s.accuracy}%`, 'Accuracy'],
                      ['⭐', s.stars, 'Stars'],
                      ['📚', s.sessions, 'Sessions'],
                    ].map(([ico, v, l], j) => (
                      <div key={j} style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 14 }}>{ico}</div>
                        <div style={{ fontFamily: FONT, fontSize: 16, color: s.color, lineHeight: 1.1 }}>{v}</div>
                        <div style={{ fontSize: 9, color: sc, fontWeight: 700, textTransform: 'uppercase', letterSpacing: .3 }}>{l}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ background: D ? 'rgba(255,255,255,.08)' : '#f1f5f9', borderRadius: 99, height: 10, overflow: 'hidden' }}>
                    <div style={{ width: `${s.accuracy}%`, height: '100%', background: `linear-gradient(90deg, ${s.color}, ${s.color}bb)`, borderRadius: 99, transition: 'width 1.2s cubic-bezier(.4,0,.2,1)', boxShadow: `0 0 12px ${s.color}55` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═══ TAB: SESSIONS ═══ */}
      {activeTab === 'history' && (
        <div style={{ animation: 'cardIn .35s ease' }}>
          {progress.length === 0 ? (
            <div style={{ ...card, textAlign: 'center', padding: 60 }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>📋</div>
              <h3 style={{ fontFamily: FONT, fontSize: 20, color: tc, margin: '0 0 8px' }}>No Sessions Yet</h3>
              <p style={{ fontSize: 14, color: sc, fontWeight: 600, margin: 0 }}>Activity sessions will appear here as your child completes them.</p>
            </div>
          ) : (
            <div style={card}>
              <h3 style={{ fontFamily: FONT, fontSize: 18, color: tc, margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <span>📋</span> Recent Activity Sessions
                <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 700, color: sc, fontFamily: BODY }}>{progress.length} total</span>
              </h3>
              <div style={{ display: 'grid', gap: 10 }}>
                {progress.slice(0, 25).map((p, i) => {
                  const acc = p.accuracy || 0;
                  const accColor = acc >= 80 ? '#10b981' : acc >= 50 ? '#f59e0b' : '#ef4444';
                  return (
                    <div key={p._id || i} style={{
                      display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px',
                      background: bg2, borderRadius: 16, border: `1px solid ${D ? 'rgba(255,255,255,.05)' : '#f1f5f9'}`,
                      transition: 'all .2s',
                    }}
                      onMouseEnter={e => { e.currentTarget.style.background = D ? 'rgba(255,255,255,.08)' : '#fff'; e.currentTarget.style.transform = 'translateX(4px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = bg2; e.currentTarget.style.transform = 'none'; }}
                    >
                      <div style={{ width: 40, height: 40, borderRadius: 14, background: accColor + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span style={{ fontSize: 18 }}>{acc >= 80 ? '🌟' : acc >= 50 ? '👍' : '💪'}</span>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: tc, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {p.cognitiveSkillPracticed || 'Activity'}
                        </div>
                        <div style={{ fontSize: 11, color: sc, fontWeight: 600, marginTop: 2 }}>
                          {p.difficultyLevel} · {new Date(p.sessionDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontFamily: FONT, fontSize: 18, color: accColor, lineHeight: 1 }}>{acc}%</div>
                          <div style={{ fontSize: 8, fontWeight: 800, color: sc, textTransform: 'uppercase', letterSpacing: .3 }}>Accuracy</div>
                        </div>
                        <div style={{ width: 1, height: 28, background: D ? 'rgba(255,255,255,.08)' : '#e2e8f0' }} />
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontFamily: FONT, fontSize: 18, color: '#f59e0b', lineHeight: 1 }}>{p.starsEarned || 0}</div>
                          <div style={{ fontSize: 8, fontWeight: 800, color: sc, textTransform: 'uppercase', letterSpacing: .3 }}>Stars</div>
                        </div>
                        <div style={{ width: 1, height: 28, background: D ? 'rgba(255,255,255,.08)' : '#e2e8f0' }} />
                        <div style={{ textAlign: 'center', minWidth: 40 }}>
                          <div style={{ fontFamily: FONT, fontSize: 14, color: tc, lineHeight: 1 }}>{Math.round((p.timeTaken || 0) / 60)}m</div>
                          <div style={{ fontSize: 8, fontWeight: 800, color: sc, textTransform: 'uppercase', letterSpacing: .3 }}>Time</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══ TAB: BADGES ═══ */}
      {activeTab === 'badges' && (
        <div style={{ animation: 'cardIn .35s ease' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14, marginBottom: 28 }}>
            <div style={{ ...card, textAlign: 'center', background: `linear-gradient(135deg, ${C}11, ${C}06)`, borderColor: C + '22' }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>🏅</div>
              <div style={{ fontFamily: FONT, fontSize: 28, color: C }}>{badges.length}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: sc, textTransform: 'uppercase' }}>Badges Earned</div>
            </div>
            <div style={{ ...card, textAlign: 'center', background: `linear-gradient(135deg, #f59e0b11, #f59e0b06)`, borderColor: '#f59e0b22' }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>⭐</div>
              <div style={{ fontFamily: FONT, fontSize: 28, color: '#f59e0b' }}>{totalStars}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: sc, textTransform: 'uppercase' }}>Total Stars</div>
            </div>
            <div style={{ ...card, textAlign: 'center', background: `linear-gradient(135deg, #7c3aed11, #7c3aed06)`, borderColor: '#7c3aed22' }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>🎯</div>
              <div style={{ fontFamily: FONT, fontSize: 28, color: '#7c3aed' }}>Lv.{currentLevel}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: sc, textTransform: 'uppercase' }}>{LEVEL_NAMES[currentLevel] || 'Learner'}</div>
            </div>
          </div>

          {badges.length === 0 ? (
            <div style={{ ...card, textAlign: 'center', padding: 60 }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>🎖️</div>
              <h3 style={{ fontFamily: FONT, fontSize: 20, color: tc, margin: '0 0 8px' }}>No Badges Yet</h3>
              <p style={{ fontSize: 14, color: sc, fontWeight: 600, margin: 0 }}>Badges are earned by completing activities with high scores!</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
              {badges.map((b, i) => {
                const badgeColors = ['#f59e0b', '#a855f7', '#10b981', '#3b82f6', '#ec4899', '#ef4444'];
                const col = badgeColors[i % badgeColors.length];
                return (
                  <div key={b._id || i} style={{
                    ...card, textAlign: 'center', position: 'relative', overflow: 'hidden',
                    borderColor: D ? col + '22' : col + '15',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'; e.currentTarget.style.boxShadow = `0 16px 40px ${col}22`; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
                  >
                    <div style={{ position: 'absolute', top: -15, right: -15, width: 60, height: 60, borderRadius: '50%', background: col + '08', pointerEvents: 'none' }} />
                    <div style={{ width: 56, height: 56, borderRadius: '50%', background: `linear-gradient(135deg, ${col}22, ${col}11)`, border: `2px solid ${col}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 12px' }}>🏅</div>
                    <div style={{ fontFamily: FONT, fontSize: 15, color: tc, marginBottom: 4 }}>{b.badgeId?.name || b.note || `Badge #${i + 1}`}</div>
                    <div style={{ fontSize: 11, color: sc, fontWeight: 600 }}>
                      Earned {new Date(b.earnedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
