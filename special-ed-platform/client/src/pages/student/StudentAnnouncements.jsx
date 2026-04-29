import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getStudentAnnouncements } from '../../services/studentService';
import { motion } from 'framer-motion';
import { staggerContainer, fadeInUp } from '../../utils/animations';

/* ════════════════════════════════════════════════════════════════
   📢 STUDENT ANNOUNCEMENTS — Premium animated section
════════════════════════════════════════════════════════════════ */

const PRIORITY_THEME = {
  high:   { gradient: 'linear-gradient(135deg, #ef4444, #dc2626)', icon: '🚨', badge: 'Urgent',   badgeBg: '#fef2f2', badgeColor: '#dc2626', glow: 'rgba(239,68,68,.25)', border: '#fca5a5' },
  medium: { gradient: 'linear-gradient(135deg, #f59e0b, #d97706)', icon: '⚡', badge: 'Important', badgeBg: '#fffbeb', badgeColor: '#d97706', glow: 'rgba(245,158,11,.2)',  border: '#fcd34d' },
  low:    { gradient: 'linear-gradient(135deg, #3b82f6, #2563eb)', icon: '📢', badge: 'Info',      badgeBg: '#eff6ff', badgeColor: '#2563eb', glow: 'rgba(59,130,246,.18)', border: '#93c5fd' },
};

function getTheme(priority) {
  return PRIORITY_THEME[priority] || PRIORITY_THEME.low;
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)   return 'Just now';
  if (mins < 60)  return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7)   return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function StudentAnnouncements({ cfg, darkMode }) {
  const { data: annRes, isLoading } = useQuery({ refetchInterval: 1000,
    queryKey: ['studentAnnouncements'],
    queryFn: getStudentAnnouncements,
    refetchInterval: 30000,
  });

  const announcements = annRes?.data?.announcements || [];

  const [expanded, setExpanded] = useState(null);
  const [hov, setHov]           = useState(null);
  const [filter, setFilter]     = useState('all');

  const D   = darkMode;
  const C   = cfg?.color || '#7c3aed';
  const tc  = D ? '#fff' : '#1e293b';
  const sc  = D ? 'rgba(255,255,255,.5)' : '#64748b';
  const cb  = D ? 'rgba(255,255,255,.04)' : '#fff';
  const brd = D ? 'rgba(255,255,255,.08)' : '#e2e8f0';

  const filtered = filter === 'all'
    ? announcements
    : announcements.filter(a => (a.priority || 'low') === filter);

  const counts = {
    all:    announcements.length,
    high:   announcements.filter(a => a.priority === 'high').length,
    medium: announcements.filter(a => a.priority === 'medium').length,
    low:    announcements.filter(a => !a.priority || a.priority === 'low').length,
  };

  /* ── Loading state ── */
  if (isLoading) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16, animation: 'aBounce 1.5s ease-in-out infinite' }}>📢</div>
        <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 18, color: tc }}>Loading announcements...</div>
      </div>
    );
  }

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" style={{ fontFamily: "'Nunito', sans-serif" }}>
      <style>{`
        @keyframes aBounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes aGlow { 0%,100%{box-shadow:0 0 0 0 transparent} 50%{box-shadow:0 0 24px var(--glow)} }
        @keyframes aPulseRing { 0%{transform:scale(1);opacity:.6} 100%{transform:scale(2.2);opacity:0} }
        @keyframes aSlideUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes aShimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        @keyframes cardIn { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes floatB { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-14px)} }
      `}</style>

      {/* ═══ HEADER ═══ */}
      <motion.div variants={fadeInUp} style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 24, flexWrap: 'wrap', gap: 14
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 18,
            background: `linear-gradient(135deg, ${C}, #a855f7)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26,
            boxShadow: `0 8px 28px ${C}44`, border: '3px solid rgba(255,255,255,.3)',
            position: 'relative'
          }}>
            📢
            {/* Pulse ring */}
            {counts.high > 0 && (
              <div style={{
                position: 'absolute', inset: -4, borderRadius: 22, border: `2px solid ${C}`,
                animation: 'aPulseRing 2s ease-in-out infinite', pointerEvents: 'none'
              }} />
            )}
          </div>
          <div>
            <h2 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 24, color: tc, margin: 0, lineHeight: 1.1 }}>
              Announcements
            </h2>
            <div style={{ fontSize: 12, fontWeight: 700, color: sc, marginTop: 4 }}>
              {announcements.length} announcement{announcements.length !== 1 ? 's' : ''} from your teacher
            </div>
          </div>
        </div>

        {/* Live indicator */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, background: D ? 'rgba(255,255,255,.06)' : '#f0fdf4',
          border: `1px solid ${D ? 'rgba(255,255,255,.1)' : '#bbf7d0'}`, borderRadius: 50,
          padding: '6px 16px'
        }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e', animation: 'aBounce 2s ease-in-out infinite' }} />
          <span style={{ fontSize: 11, fontWeight: 800, color: D ? '#86efac' : '#16a34a' }}>Live Updates</span>
        </div>
      </motion.div>

      {/* ═══ FILTER TABS ═══ */}
      <motion.div variants={fadeInUp} style={{
        display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap'
      }}>
        {[
          { key: 'all',    label: `All (${counts.all})`,    emoji: '📋' },
          { key: 'high',   label: `Urgent (${counts.high})`,   emoji: '🚨' },
          { key: 'medium', label: `Important (${counts.medium})`, emoji: '⚡' },
          { key: 'low',    label: `Info (${counts.low})`,   emoji: '📢' },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px',
            borderRadius: 14, fontSize: 12, fontWeight: 800, cursor: 'pointer',
            fontFamily: "'Nunito',sans-serif", transition: 'all .25s',
            border: `1.5px solid ${filter === f.key ? C : brd}`,
            background: filter === f.key ? C : cb,
            color: filter === f.key ? '#fff' : tc,
            boxShadow: filter === f.key ? `0 4px 16px ${C}44` : 'none',
            transform: filter === f.key ? 'translateY(-2px)' : 'none',
          }}>
            <span style={{ fontSize: 14 }}>{f.emoji}</span> {f.label}
          </button>
        ))}
      </motion.div>

      {/* ═══ EMPTY STATE ═══ */}
      {filtered.length === 0 ? (
        <motion.div variants={fadeInUp} style={{
          textAlign: 'center', padding: '80px 24px',
          background: D ? 'rgba(255,255,255,.02)' : '#f8fafc',
          borderRadius: 32, border: `2px dashed ${brd}`,
          position: 'relative', overflow: 'hidden'
        }}>
          {/* Floating emojis */}
          {['📢', '🔔', '✉️', '💬', '📣'].map((e, i) => (
            <div key={i} style={{
              position: 'absolute', fontSize: 20 + i * 4,
              left: `${10 + i * 18}%`, top: `${10 + (i % 3) * 25}%`,
              opacity: .06, pointerEvents: 'none', animation: `floatB ${4 + i * .6}s ease-in-out ${i * .3}s infinite`
            }}>{e}</div>
          ))}
          <div style={{ fontSize: 64, marginBottom: 16, position: 'relative', zIndex: 1 }}>📭</div>
          <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 22, color: tc, margin: '0 0 8px', position: 'relative', zIndex: 1 }}>
            {filter === 'all' ? 'No Announcements Yet' : `No ${filter === 'high' ? 'urgent' : filter} announcements`}
          </h3>
          <p style={{ fontSize: 14, color: sc, fontWeight: 600, margin: 0, position: 'relative', zIndex: 1 }}>
            {filter === 'all'
              ? "Your teacher hasn't posted any announcements yet. Check back later! 🌟"
              : 'Try selecting a different filter to see other announcements.'
            }
          </p>
        </motion.div>
      ) : (
        /* ═══ ANNOUNCEMENT CARDS ═══ */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {filtered.map((ann, idx) => {
            const theme = getTheme(ann.priority);
            const isExpanded = expanded === ann._id;
            const isHovered  = hov === ann._id;
            const contentText = ann.content || ann.message || '';
            const isLong = contentText.length > 180;

            return (
              <motion.div
                key={ann._id}
                variants={fadeInUp}
                onMouseEnter={() => setHov(ann._id)}
                onMouseLeave={() => setHov(null)}
                style={{
                  '--glow': theme.glow,
                  background: D ? 'rgba(255,255,255,.04)' : '#fff',
                  borderRadius: 24, overflow: 'hidden', position: 'relative',
                  border: `2px solid ${isHovered ? theme.border : brd}`,
                  boxShadow: isHovered
                    ? `0 20px 60px ${theme.glow}, 0 4px 16px rgba(0,0,0,.06)`
                    : '0 2px 12px rgba(0,0,0,.04)',
                  transform: isHovered ? 'translateY(-6px) scale(1.008)' : 'none',
                  transition: 'all .35s cubic-bezier(0.34, 1.2, 0.64, 1)',
                  animation: `cardIn .45s ease ${idx * .08}s both`,
                  cursor: 'default',
                }}
              >
                {/* Top gradient accent bar */}
                <div style={{
                  height: 5, background: theme.gradient,
                  transition: 'height .3s',
                  ...(isHovered ? { height: 7 } : {}),
                }} />

                {/* Floating decoration */}
                {isHovered && (
                  <>
                    <div style={{
                      position: 'absolute', right: -20, top: -20, width: 120, height: 120,
                      borderRadius: '50%', background: theme.glow, filter: 'blur(50px)',
                      pointerEvents: 'none', opacity: .5, transition: 'opacity .4s'
                    }} />
                    <div style={{
                      position: 'absolute', top: 0, left: '-100%', width: '50%', height: '100%',
                      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)',
                      transform: 'skewX(-20deg)', animation: 'aShimmer 2s infinite',
                      pointerEvents: 'none'
                    }} />
                  </>
                )}

                <div style={{ padding: '22px 26px', position: 'relative', zIndex: 1 }}>
                  {/* Header row */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 14 }}>
                    {/* Priority icon */}
                    <div style={{
                      width: 50, height: 50, borderRadius: 16, background: theme.gradient,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
                      flexShrink: 0, boxShadow: `0 6px 20px ${theme.glow}`,
                      transition: 'transform .3s',
                      transform: isHovered ? 'scale(1.12) rotate(-5deg)' : 'none',
                    }}>
                      {theme.icon}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      {/* Title */}
                      <h3 style={{
                        fontFamily: "'Fredoka One',cursive", fontSize: 18, color: tc,
                        margin: '0 0 6px', lineHeight: 1.3,
                        transition: 'color .3s',
                      }}>
                        {ann.title || 'Announcement'}
                      </h3>

                      {/* Meta row */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        {/* Priority badge */}
                        <span style={{
                          fontSize: 10, fontWeight: 900, padding: '3px 10px', borderRadius: 50,
                          background: D ? theme.glow : theme.badgeBg, color: theme.badgeColor,
                          border: `1px solid ${theme.border}40`, letterSpacing: .5,
                          textTransform: 'uppercase',
                        }}>
                          {theme.badge}
                        </span>

                        {/* Audience badge */}
                        {ann.audience && (
                          <span style={{
                            fontSize: 10, fontWeight: 800, padding: '3px 10px', borderRadius: 50,
                            background: D ? 'rgba(255,255,255,.06)' : '#f1f5f9',
                            color: sc, border: `1px solid ${brd}`,
                          }}>
                            {ann.audience === 'all' ? '👥 Everyone' : ann.audience === 'students' ? '🎒 Students' : '🎯 You'}
                          </span>
                        )}

                        {/* Time ago */}
                        <span style={{ fontSize: 11, fontWeight: 700, color: sc, marginLeft: 'auto', whiteSpace: 'nowrap' }}>
                          🕐 {timeAgo(ann.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Content body */}
                  <div style={{
                    background: D ? 'rgba(255,255,255,.03)' : '#f8fafc',
                    borderRadius: 16, padding: '16px 18px',
                    border: `1px solid ${D ? 'rgba(255,255,255,.06)' : '#f1f5f9'}`,
                    transition: 'all .3s',
                    ...(isHovered ? {
                      background: D ? 'rgba(255,255,255,.05)' : '#fff',
                      borderColor: theme.border + '30',
                    } : {})
                  }}>
                    <p style={{
                      fontSize: 14, fontWeight: 600, color: D ? 'rgba(255,255,255,.8)' : '#334155',
                      lineHeight: 1.7, margin: 0,
                      display: !isExpanded && isLong ? '-webkit-box' : 'block',
                      WebkitLineClamp: !isExpanded && isLong ? 3 : 'unset',
                      WebkitBoxOrient: 'vertical',
                      overflow: !isExpanded && isLong ? 'hidden' : 'visible',
                    }}>
                      {contentText}
                    </p>

                    {isLong && (
                      <button
                        onClick={() => setExpanded(isExpanded ? null : ann._id)}
                        style={{
                          background: 'none', border: 'none', color: C, fontSize: 12,
                          fontWeight: 800, cursor: 'pointer', padding: '6px 0 0',
                          fontFamily: "'Nunito',sans-serif", display: 'flex',
                          alignItems: 'center', gap: 4, transition: 'all .2s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.gap = '8px'; }}
                        onMouseLeave={e => { e.currentTarget.style.gap = '4px'; }}
                      >
                        {isExpanded ? '▲ Show less' : '▼ Read more'}
                      </button>
                    )}
                  </div>

                  {/* Teacher attribution */}
                  {ann.teacherId && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 10, marginTop: 14,
                      padding: '10px 14px', borderRadius: 12,
                      background: D ? 'rgba(255,255,255,.03)' : '#faf5ff',
                      border: `1px solid ${D ? 'rgba(255,255,255,.06)' : '#e9d5ff'}`,
                    }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: `linear-gradient(135deg, ${C}, #a855f7)`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 14, fontWeight: 900, color: '#fff', flexShrink: 0,
                      }}>
                        {ann.teacherId?.name?.charAt(0) || '👩‍🏫'}
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 800, color: tc }}>
                          {ann.teacherId?.name || 'Your Teacher'}
                        </div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: sc }}>
                          Posted {new Date(ann.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ═══ FOOTER STATS ═══ */}
      {announcements.length > 0 && (
        <motion.div variants={fadeInUp} style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginTop: 24
        }}>
          {[
            { icon: '🚨', count: counts.high,   label: 'Urgent', color: '#ef4444' },
            { icon: '⚡', count: counts.medium, label: 'Important', color: '#f59e0b' },
            { icon: '📢', count: counts.low,    label: 'Info', color: '#3b82f6' },
          ].map((s, i) => (
            <div key={i} style={{
              background: cb, border: `1.5px solid ${brd}`, borderRadius: 18,
              padding: '18px', textAlign: 'center', transition: 'all .3s',
              cursor: 'pointer', animation: `cardIn .4s ease ${i * .08}s both`,
            }}
              onClick={() => setFilter(s.count > 0 ? ['high','medium','low'][i] : 'all')}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-4px) scale(1.03)';
                e.currentTarget.style.boxShadow = `0 12px 32px ${s.color}18`;
                e.currentTarget.style.borderColor = s.color + '55';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.borderColor = brd;
              }}
            >
              <div style={{ fontSize: 28, marginBottom: 6 }}>{s.icon}</div>
              <div style={{ fontFamily: "'Fredoka One',cursive", fontSize: 28, color: s.color, lineHeight: 1 }}>{s.count}</div>
              <div style={{ fontSize: 11, fontWeight: 800, color: sc, marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
