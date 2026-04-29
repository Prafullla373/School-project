import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fadeInUp } from '../../../utils/animations';

export default function CognitiveSkillBars({ data = {}, isLoading, darkMode }) {
  const { skills = [] } = data;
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

  return (
    <motion.div variants={fadeInUp} style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, padding: '24px', height: '100%' }}>
      <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 16, color: tc, margin: '0 0 20px' }}>🧠 Cognitive Skills</h3>
      
      {skills.length === 0 ? (
        <div style={{ textAlign: 'center', color: sc, fontSize: 13, padding: '20px' }}>Complete activities to see your skills grow!</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {skills.map((sk, i) => (
            <div key={sk.skill} 
                 onMouseEnter={() => setHoveredIdx(i)}
                 onMouseLeave={() => setHoveredIdx(null)}
                 style={{ position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>{sk.emoji}</span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: tc }}>{sk.skill}</span>
                  {sk.score >= 80 && <span style={{ fontSize: 9, background: '#10b98115', color: '#10b981', padding: '2px 6px', borderRadius: 4, fontWeight: 800 }}>⭐ Strong</span>}
                  {sk.score >= 60 && sk.score < 80 && <span style={{ fontSize: 9, background: '#3b82f615', color: '#3b82f6', padding: '2px 6px', borderRadius: 4, fontWeight: 800 }}>📈 Growing</span>}
                  {sk.score < 60 && <span style={{ fontSize: 9, background: '#f59e0b15', color: '#f59e0b', padding: '2px 6px', borderRadius: 4, fontWeight: 800 }}>💪 Practice</span>}
                </div>
                <div style={{ fontSize: 13, fontWeight: 900, color: sk.color }}>{sk.score}%</div>
              </div>
              <div style={{ height: 8, background: darkMode ? 'rgba(255,255,255,.05)' : '#f1f5f9', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ 
                  height: '100%', 
                  width: mounted ? `${sk.score}%` : '0%', 
                  background: `linear-gradient(90deg, ${sk.color}88, ${sk.color})`, 
                  borderRadius: 8,
                  transition: `width 1.2s cubic-bezier(0.4, 0, 0.2, 1) ${i * 0.1}s`
                }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
