import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fadeInUp } from '../../../utils/animations';

export default function LearningTimeChart({ data = {}, isLoading, darkMode }) {
  const { timeData = [], peakSlot = '6am', maxCount = 1 } = data;
  const [mounted, setMounted] = useState(false);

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

  return (
    <motion.div variants={fadeInUp} style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, padding: '24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 16, color: tc, margin: '0 0 20px' }}>⏱️ Learning Time</h3>
      
      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', paddingBottom: 10, gap: 10 }}>
        {timeData.map((d, i) => {
          const isPeak = d.slot === peakSlot && d.count > 0;
          const h = (d.count / Math.max(1, maxCount)) * 70; // 70px max height
          
          return (
            <div key={d.slot} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
              <div style={{ height: 24, fontSize: 16, marginBottom: 4, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                <span style={{ opacity: mounted && isPeak ? 1 : 0, transition: 'all 0.4s', transform: mounted && isPeak ? 'scale(1)' : 'scale(0)' }}>🌟</span>
              </div>
              <div style={{ width: '100%', maxWidth: 30, background: darkMode ? 'rgba(255,255,255,.05)' : '#f1f5f9', borderRadius: 6, height: 80, display: 'flex', alignItems: 'flex-end' }}>
                <div style={{ 
                  width: '100%', 
                  height: mounted ? `${h}px` : '0px', 
                  background: isPeak ? '#fbbf24' : 'linear-gradient(0deg, #8b5cf6, #c084fc)',
                  borderRadius: 6,
                  transition: `height 0.8s cubic-bezier(0.4, 0, 0.2, 1) ${i * 0.1}s`,
                  opacity: d.count === 0 ? 0 : 1
                }} />
              </div>
              <div style={{ fontSize: 10, fontWeight: 700, color: isPeak ? tc : sc, marginTop: 8 }}>
                {d.slot}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ textAlign: 'center', fontSize: 13, color: sc, fontWeight: 600, marginTop: 16, padding: '10px 0 0', borderTop: `1px solid ${brd}` }}>
        {maxCount > 0 ? `You learn best around ${peakSlot}! 🎯` : 'Complete activities to see your best time!'}
      </div>
    </motion.div>
  );
}
