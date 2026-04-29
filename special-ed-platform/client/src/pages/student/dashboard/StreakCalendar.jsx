import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fadeInUp, bounceIn } from '../../../utils/animations';

export default function StreakCalendar({ data = {}, isLoading, darkMode }) {
  const { currentStreak = 0, bestStreak = 0, activeDays = [] } = data;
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

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDate = now.getDate();
  
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay(); // 0(Sun) - 6(Sat)
  const offset = firstDay === 0 ? 6 : firstDay - 1; // Mon=0, Sun=6

  const daysLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const cells = Array.from({ length: offset + daysInMonth }, (_, i) => {
    if (i < offset) return null;
    return i - offset + 1;
  });

  return (
    <motion.div variants={fadeInUp} style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, padding: '24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 16, color: tc, margin: '0 0 20px' }}>🗓️ My Streak</h3>
      
      <div style={{ flex: 1 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginBottom: 12 }}>
          {daysLabels.map((l, i) => (
            <div key={`header-${i}`} style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, color: sc }}>{l}</div>
          ))}
          {cells.map((day, i) => {
            if (!day) return <div key={i} />;
            
            const isToday = day === todayDate;
            const isFuture = day > todayDate;
            const isActive = activeDays.includes(day);
            
            let bg = darkMode ? 'rgba(255,255,255,.02)' : '#f8fafc';
            let color = sc;
            let fw = 600;
            
            if (isToday) {
              bg = 'linear-gradient(135deg, #f472b6, #f59e0b)';
              color = '#fff';
              fw = 900;
            } else if (isActive) {
              bg = 'linear-gradient(135deg, #a855f7, #7c3aed)';
              color = '#fff';
              fw = 800;
            } else if (isFuture) {
              color = darkMode ? 'rgba(255,255,255,.2)' : '#cbd5e1';
            }

            return (
              <motion.div 
                key={day}
                variants={bounceIn}
                initial="hidden"
                animate="show"
                custom={i}
                style={{
                  aspectRatio: '1',
                  background: bg,
                  borderRadius: 10,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13, fontWeight: fw, color: color,
                  boxShadow: isToday ? '0 0 16px rgba(245,158,11,0.4)' : isActive ? '0 4px 12px rgba(124,58,237,0.3)' : 'none',
                  border: isToday ? '2px solid #fff' : '2px solid transparent',
                  animation: isToday ? 'pulseGlow 2s infinite' : 'none'
                }}
              >
                {day}
              </motion.div>
            );
          })}
        </div>
      </div>
      
      <div style={{ background: darkMode ? 'rgba(255,255,255,.05)' : '#f8fafc', borderRadius: 16, padding: '16px', display: 'flex', alignItems: 'center', gap: 16, border: `1px solid ${brd}` }}>
        <div style={{ fontSize: 40, filter: 'drop-shadow(0 0 10px rgba(239,68,68,0.3))' }}>🔥</div>
        <div>
          <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 22, color: '#ef4444', lineHeight: 1 }}>{currentStreak} Day Streak!</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: sc, marginTop: 4 }}>Best Score: {bestStreak} days</div>
        </div>
      </div>
    </motion.div>
  );
}
