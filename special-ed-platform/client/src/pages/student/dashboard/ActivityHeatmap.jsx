import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fadeInUp } from '../../../utils/animations';

export default function ActivityHeatmap({ data = {}, isLoading, darkMode }) {
  const { heatmap = [] } = data;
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

  const daysLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const todayStr = new Date().toDateString();

  return (
    <motion.div variants={fadeInUp} style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, padding: '24px', height: '100%' }}>
      <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 16, color: tc, margin: '0 0 20px' }}>📅 4-Week Activity map</h3>
      
      {/* 7 cols, 5 rows (1 for header, 4 for weeks) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginBottom: 16 }}>
        {daysLabels.map((l, i) => (
          <div key={`header-${i}`} style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, color: sc, marginBottom: 4 }}>
            {l}
          </div>
        ))}
        {heatmap.map((cell, i) => {
          const isToday = new Date(cell.date).toDateString() === todayStr;
          
          let bgColor = darkMode ? '#ffffff08' : '#f1f5f9';
          let textColor = sc;
          
          if (cell.count === 1) { bgColor = '#5b21b6'; textColor = '#fff'; }
          else if (cell.count === 2) { bgColor = '#7c3aed'; textColor = '#fff'; }
          else if (cell.count === 3) { bgColor = '#a78bfa'; textColor = '#fff'; }
          else if (cell.count >= 4) { bgColor = '#f472b6'; textColor = '#fff'; }

          return (
            <div 
              key={i}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                aspectRatio: '1',
                background: bgColor,
                borderRadius: 8,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 800, color: textColor,
                border: isToday ? '2px solid #fff' : '2px solid transparent',
                boxShadow: isToday ? '0 0 10px rgba(255,255,255,0.3)' : 'none',
                opacity: mounted ? 1 : 0,
                transform: mounted ? (hoveredIdx === i ? 'scale(1.2)' : 'scale(1)') : 'scale(0.8)',
                transition: `all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) ${mounted ? 0 : i * 0.02}s`,
                cursor: 'pointer',
                position: 'relative',
                zIndex: hoveredIdx === i ? 10 : 1
              }}
            >
              {cell.count > 0 ? cell.count : ''}
              
              {/* Tooltip */}
              {hoveredIdx === i && (
                <div style={{ 
                  position: 'absolute', bottom: 'calc(100% + 5px)', left: '50%', transform: 'translateX(-50%)',
                  background: tc, color: darkMode ? '#000' : '#fff', padding: '4px 8px', borderRadius: 6,
                  fontSize: 10, whiteSpace: 'nowrap', pointerEvents: 'none'
                }}>
                  {new Date(cell.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: {cell.count} exercises
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 10, fontWeight: 700, color: sc }}>
        <span>Less</span>
        <div style={{ width: 10, height: 10, borderRadius: 3, background: darkMode ? '#ffffff08' : '#f1f5f9' }} />
        <div style={{ width: 10, height: 10, borderRadius: 3, background: '#5b21b6' }} />
        <div style={{ width: 10, height: 10, borderRadius: 3, background: '#7c3aed' }} />
        <div style={{ width: 10, height: 10, borderRadius: 3, background: '#a78bfa' }} />
        <div style={{ width: 10, height: 10, borderRadius: 3, background: '#f472b6' }} />
        <span>More</span>
      </div>
    </motion.div>
  );
}
