import { useQuery } from '@tanstack/react-query';
import { getParentAnnouncements } from '../../services/parentService';

/* ════════════════════════════════════════════════════════════════
   📢 PARENT ANNOUNCEMENTS SECTION — Full page view
   Shows teacher announcements with priority, date, and content
════════════════════════════════════════════════════════════════ */

const FONT = "'Fredoka One',cursive";
const BODY = "'Plus Jakarta Sans','Inter',sans-serif";

export default function ParentAnnouncementsSection({ darkMode }) {
  const D = darkMode;
  const C = '#0891b2';
  const tc = D ? '#e2e8f0' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.4)' : '#94a3b8';

  const { data: annRes, isLoading } = useQuery({ refetchInterval: 1000,
    queryKey: ['parentAnnouncements'],
    queryFn: getParentAnnouncements,
    refetchInterval: 30000,
  });

  const announcements = annRes?.data?.announcements || [];

  const getPriority = (p) => {
    switch (p) {
      case 'high': return { label: '🔴 High Priority', color: '#ef4444', bg: '#ef444415' };
      case 'normal': return { label: '🟢 Normal', color: '#0891b2', bg: '#0891b215' };
      case 'low': return { label: '🔵 Low', color: '#3b82f6', bg: '#3b82f615' };
      default: return { label: '🟢 Normal', color: '#0891b2', bg: '#0891b215' };
    }
  };

  const card = {
    background: D ? 'rgba(255,255,255,.04)' : '#fff',
    border: `1.5px solid ${D ? 'rgba(255,255,255,.08)' : '#f1f5f9'}`,
    borderRadius: 24, padding: '24px',
    boxShadow: D ? 'none' : '0 4px 20px rgba(0,0,0,.04)',
    transition: 'all .3s ease',
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <div style={{ fontSize: 48, marginBottom: 16, animation: 'mascotPop 2s ease-in-out infinite' }}>📢</div>
        <div style={{ fontFamily: FONT, fontSize: 20, color: C }}>Loading Announcements...</div>
        <div style={{ fontSize: 13, color: sc, fontWeight: 600, marginTop: 8, fontFamily: BODY }}>Checking for new updates from your child's teacher</div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: BODY, animation: 'cardIn .4s ease' }}>
      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <div style={{ width: 56, height: 56, borderRadius: 20, background: `linear-gradient(135deg, ${C}22, ${C}11)`, border: `2px solid ${C}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>📢</div>
        <div style={{ flex: 1, minWidth: 200 }}>
          <h2 style={{ fontFamily: FONT, fontSize: 26, color: tc, margin: '0 0 4px', letterSpacing: -0.3 }}>
            Teacher Announcements
          </h2>
          <p style={{ fontSize: 14, color: sc, margin: 0, fontWeight: 600 }}>
            Important updates and notices from your child's instructor
          </p>
        </div>
        {announcements.length > 0 && (
          <div style={{ background: D ? 'rgba(255,255,255,.06)' : C + '08', border: `1.5px solid ${C}22`, borderRadius: 16, padding: '10px 20px', textAlign: 'center' }}>
            <div style={{ fontFamily: FONT, fontSize: 24, color: C, lineHeight: 1 }}>{announcements.length}</div>
            <div style={{ fontSize: 10, fontWeight: 800, color: sc, letterSpacing: .5, marginTop: 2 }}>TOTAL</div>
          </div>
        )}
      </div>

      {/* ── Content ── */}
      {announcements.length === 0 ? (
        <div style={{ ...card, textAlign: 'center', padding: '80px 40px' }}>
          <div style={{ fontSize: 64, marginBottom: 20 }}>📭</div>
          <h3 style={{ fontFamily: FONT, fontSize: 22, color: tc, margin: '0 0 12px' }}>No Announcements</h3>
          <p style={{ fontSize: 15, color: sc, fontWeight: 600, margin: 0, maxWidth: 400, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.6 }}>
            When your child's teacher posts an announcement, it will appear here. Check back later!
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>
          {announcements.map((a, idx) => {
            const pri = getPriority(a.priority);
            const isNew = Date.now() - new Date(a.createdAt).getTime() < 24 * 60 * 60 * 1000;
            return (
              <div key={a._id || idx} style={{
                ...card, position: 'relative', overflow: 'hidden',
                borderLeft: `4px solid ${pri.color}`,
                animation: `cardIn .4s ease ${idx * .08}s both`,
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateX(4px)'; e.currentTarget.style.boxShadow = `0 16px 40px ${pri.color}15`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                {/* NEW badge */}
                {isNew && (
                  <div style={{
                    position: 'absolute', top: 16, right: 16,
                    background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', color: '#fff',
                    fontSize: 9, fontWeight: 900, padding: '4px 12px', borderRadius: 50,
                    letterSpacing: 1, fontFamily: BODY,
                    boxShadow: '0 4px 12px rgba(245,158,11,.4)',
                    animation: 'mascotPop 2s ease-in-out infinite',
                  }}>✨ NEW</div>
                )}

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 16, background: pri.bg, border: `1.5px solid ${pri.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                    {a.priority === 'high' ? '🚨' : a.priority === 'low' ? '💡' : '📋'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                      <h3 style={{ fontFamily: FONT, fontSize: 18, color: tc, margin: 0, lineHeight: 1.2 }}>{a.title}</h3>
                      <span style={{
                        background: pri.bg, color: pri.color, fontSize: 10, fontWeight: 800,
                        padding: '3px 10px', borderRadius: 50, letterSpacing: .3, flexShrink: 0,
                      }}>{pri.label}</span>
                    </div>
                    <p style={{ fontSize: 14, color: D ? 'rgba(255,255,255,.65)' : '#475569', lineHeight: 1.7, margin: '0 0 14px', fontWeight: 500 }}>
                      {a.content}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 12, color: sc, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
                        🗓️ {new Date(a.createdAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      {a.audience && a.audience !== 'all' && (
                        <span style={{ fontSize: 10, background: D ? 'rgba(255,255,255,.06)' : '#f1f5f9', color: sc, padding: '3px 10px', borderRadius: 50, fontWeight: 700 }}>
                          👥 {a.audience}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
