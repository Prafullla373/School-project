import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fadeInUp } from '../../../utils/animations';
import { useNavigate } from 'react-router-dom';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { completeMission } from '../../../services/studentDashboard.service';
import { useQueryClient } from '@tanstack/react-query';

export default function TodaysMissions({ data = {}, isLoading, darkMode }) {
  const { missions = [], todaysCompleted = 0, totalToday = 1 } = data;
  const [mounted, setMounted] = useState(false);
  const [completingId, setCompletingId] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { width, height } = useWindowSize();

  useEffect(() => {
    setMounted(true);
  }, []);

  const cb = darkMode ? 'rgba(255,255,255,.04)' : '#fff';
  const brd = darkMode ? 'rgba(255,255,255,.08)' : '#e2e8f0';
  const tc = darkMode ? '#fff' : '#1e293b';
  const sc = darkMode ? 'rgba(255,255,255,.55)' : '#64748b';

  if (isLoading) {
    return <div style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, height: 180, animation: 'pulse 1.5s infinite' }} />;
  }

  const handleStart = (m) => {
    navigate(`/student/activity/${m.id}`);
  };

  const handleCompleteTest = async (m) => {
    // This is a test harness to mock completion for the dashboard
    // In actual flow, activity player handles completion
    setCompletingId(m.assignId);
    try {
      await completeMission(m.id, {
        accuracy: 90,
        timeTaken: 120,
        completionRate: 100,
        difficultyLevel: 'medium',
        cognitiveSkillPracticed: 'Attention'
      });
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
      qc.invalidateQueries({ queryKey: ['dashMissions'] });
      qc.invalidateQueries({ queryKey: ['dashStats'] });
      qc.invalidateQueries({ queryKey: ['gamification'] });
    } catch (e) {
      console.error(e);
    }
    setCompletingId(null);
  };

  const pct = Math.min(100, (todaysCompleted / Math.max(1, totalToday)) * 100);
  const ringColor = pct === 100 ? '#10b981' : pct > 0 ? '#f59e0b' : '#7c3aed';

  return (
    <motion.div variants={fadeInUp} style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, padding: '24px', position: 'relative', overflow: 'hidden' }}>
      {showConfetti && <div style={{ position: 'fixed', inset: 0, zIndex: 9999, pointerEvents: 'none' }}><Confetti width={width} height={height} recycle={false} numberOfPieces={300} /></div>}
      
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 18, color: tc, margin: 0 }}>🎯 Today's Missions</h3>
        
        {/* Goal Ring */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: tc }}>Daily Goal</div>
            <div style={{ fontSize: 10, color: sc }}>{todaysCompleted} / {totalToday} done</div>
          </div>
          <div style={{ position: 'relative', width: 44, height: 44 }}>
            <svg viewBox="0 0 44 44" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="22" cy="22" r="18" fill="none" stroke={darkMode ? 'rgba(255,255,255,.05)' : '#f1f5f9'} strokeWidth="4" />
              <circle cx="22" cy="22" r="18" fill="none" stroke={ringColor} strokeWidth="4"
                strokeDasharray="113" strokeDashoffset={mounted ? 113 - (pct / 100) * 113 : 113}
                strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease' }} />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: tc }}>
              {Math.round(pct)}%
            </div>
          </div>
        </div>
      </div>

      {missions.length === 0 ? (
        <div style={{ textAlign: 'center', color: sc, padding: '20px', fontSize: 14 }}>
          No missions for today! Take a break 😊
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {missions.map((m, i) => (
            <motion.div key={m.assignId} 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              style={{ 
                display: 'flex', alignItems: 'center', gap: 14, 
                background: m.isCompleted ? '#10b98115' : darkMode ? 'rgba(255,255,255,.02)' : '#f8fafc',
                border: `1px solid ${m.isCompleted ? '#10b98144' : brd}`,
                padding: '14px', borderRadius: 16, transition: 'all 0.3s'
              }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: m.color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                {m.icon}
              </div>
              
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 14, fontWeight: 800, color: tc }}>{m.name}</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: '#f59e0b', background: '#f59e0b15', padding: '2px 6px', borderRadius: 4 }}>
                    +{m.reward} ⭐
                  </span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ flex: 1, height: 6, background: darkMode ? 'rgba(255,255,255,.05)' : '#e2e8f0', borderRadius: 6, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: mounted ? `${(m.progressCurrent / m.progressTotal) * 100}%` : '0%', background: m.isCompleted ? '#10b981' : m.color, borderRadius: 6, transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)' }} />
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: sc, minWidth: 35 }}>{m.progressCurrent}/{m.progressTotal}</span>
                </div>
              </div>

              {m.isCompleted ? (
                <div style={{ fontSize: 20, animation: 'bounceIn 0.5s' }}>✅</div>
              ) : (
                <button 
                  onClick={() => handleStart(m)}
                  style={{ 
                    padding: '8px 16px', borderRadius: 10, border: 'none', 
                    background: m.color, color: '#fff', fontSize: 12, fontWeight: 800, 
                    cursor: 'pointer', fontFamily: "'Nunito', sans-serif" 
                  }}>
                  Start ⭢
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
