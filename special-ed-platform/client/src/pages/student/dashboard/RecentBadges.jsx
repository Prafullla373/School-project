import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fadeInUp } from '../../../utils/animations';

export default function RecentBadges({ data = {}, isLoading, darkMode }) {
  const { badges = [] } = data;
  const [mounted, setMounted] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cb = darkMode ? 'rgba(255,255,255,.04)' : '#fff';
  const brd = darkMode ? 'rgba(255,255,255,.08)' : '#e2e8f0';
  const tc = darkMode ? '#fff' : '#1e293b';
  const sc = darkMode ? 'rgba(255,255,255,.55)' : '#64748b';

  if (isLoading) {
    return <div style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, height: 160, animation: 'pulse 1.5s infinite' }} />;
  }

  // Generate 3 locked placeholders if no badges
  const displayBadges = badges.length > 0 ? badges : [
    { isLocked: true, id: 1 }, { isLocked: true, id: 2 }, { isLocked: true, id: 3 }
  ];

  return (
    <motion.div variants={fadeInUp} style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, padding: '24px', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 16, color: tc, margin: 0 }}>🏅 Recent Badges</h3>
        <div style={{ fontSize: 11, fontWeight: 800, color: sc }}>{badges.length} Earned</div>
      </div>
      
      {badges.length === 0 && (
        <div style={{ fontSize: 13, color: sc, marginBottom: 16, fontStyle: 'italic' }}>
          Complete activities to earn badges!
        </div>
      )}

      <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 10, paddingRight: 20 }}>
        {displayBadges.map((b, i) => {
          if (b.isLocked) {
            return (
              <div key={`locked-${i}`} style={{ minWidth: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0.4, filter: 'grayscale(1)', padding: '16px' }}>
                <div style={{ width: 60, height: 60, borderRadius: '50%', background: darkMode ? '#ffffff10' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, marginBottom: 10, border: `2px dashed ${brd}` }}>
                  🔒
                </div>
                <div style={{ fontSize: 10, fontWeight: 800, color: sc }}>Locked</div>
              </div>
            );
          }

          const badge = b.badgeId || {};
          // generate color from name length for visual variety (or fetch from db if available)
          const colors = ['#f472b6', '#a855f7', '#3b82f6', '#10b981', '#f59e0b'];
          const color = colors[(badge.name?.length || 0) % colors.length];

          return (
            <motion.div 
              key={b._id}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.1, type: 'spring' }}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                minWidth: 130, background: color + '15', border: `1.5px solid ${color}44`,
                borderRadius: 20, padding: '16px 12px', display: 'flex', flexDirection: 'column', alignItems: 'center',
                textAlign: 'center', cursor: 'default',
                transform: hoveredIdx === i ? 'scale(1.05)' : 'scale(1)',
                boxShadow: hoveredIdx === i ? `0 10px 25px ${color}33` : 'none',
                transition: 'all 0.3s'
              }}
            >
              <div style={{ fontSize: 36, marginBottom: 8, filter: `drop-shadow(0 4px 6px ${color}66)` }}>
                {badge.iconUrl || '🏆'}
              </div>
              <div style={{ fontSize: 12, fontWeight: 900, color: color, marginBottom: 4, lineHeight: 1.2 }}>
                {badge.name}
              </div>
              <div style={{ fontSize: 9, fontWeight: 700, color: sc }}>
                {new Date(b.earnedAt).toLocaleDateString()}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
