import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fadeInUp } from '../../../utils/animations';

export default function ActivityTypeDonut({ data = {}, isLoading, darkMode }) {
  const { types = [], totalActivities = 0 } = data;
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
    return <div style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, height: 260, animation: 'pulse 1.5s infinite' }} />;
  }

  const cx = 60, cy = 60, r = 45;
  const circumference = 2 * Math.PI * r;

  let currentOffset = 0;
  const segments = types.map((t, i) => {
    const length = (t.count / Math.max(totalActivities, 1)) * circumference;
    const offset = currentOffset;
    currentOffset += length;
    return { ...t, length, offset, index: i };
  });

  return (
    <motion.div variants={fadeInUp} style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, padding: '24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 16, color: tc, margin: '0 0 20px' }}>📊 Activity Types</h3>
      
      {types.length === 0 ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: sc, fontSize: 13, fontStyle: 'italic' }}>No activities yet.</div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ position: 'relative', width: 120, height: 120, flexShrink: 0 }}>
            <svg viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
              {segments.map((s) => (
                <circle
                  key={s.name} cx={cx} cy={cy} r={r}
                  fill="none" stroke={s.color} strokeWidth="22" strokeLinecap="butt"
                  strokeDasharray={`${s.length} ${circumference}`}
                  strokeDashoffset={mounted ? -s.offset : 0}
                  opacity={hoveredIdx === null || hoveredIdx === s.index ? 1 : 0.3}
                  style={{ transition: 'all 1s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease' }}
                />
              ))}
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 24, color: tc, lineHeight: 1 }}>{totalActivities}</div>
              <div style={{ fontSize: 10, fontWeight: 700, color: sc }}>Total</div>
            </div>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {segments.map((s) => (
              <div key={s.name} 
                onMouseEnter={() => setHoveredIdx(s.index)} 
                onMouseLeave={() => setHoveredIdx(null)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'default', opacity: hoveredIdx === null || hoveredIdx === s.index ? 1 : 0.5, transition: 'opacity 0.2s' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: s.color }} />
                <div style={{ flex: 1, fontSize: 13, fontWeight: 800, color: tc }}>{s.name}</div>
                <div style={{ fontSize: 12, fontWeight: 900, color: sc }}>{s.percentage}%</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
