import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fadeInUp } from '../../../utils/animations';

export default function WeeklyStarsChart({ data = {}, isLoading, darkMode }) {
  const { weeklyData = [], maxStars = 10 } = data;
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

  const chartHeight = 120;
  const chartWidth = 320;
  const barWidth = 24;
  const gap = (chartWidth - (7 * barWidth)) / 8;

  const todayStr = new Date().toDateString();

  return (
    <motion.div variants={fadeInUp} style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, padding: '24px', height: '100%', position: 'relative' }}>
      <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 16, color: tc, margin: '0 0 20px' }}>🌟 Weekly Stars</h3>
      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight + 40}`} style={{ width: '100%', minWidth: 300, overflow: 'visible' }}>
          
          {/* Grid lines */}
          {[0.25, 0.5, 0.75].map(ratio => (
            <line key={ratio} x1="0" y1={chartHeight * ratio} x2={chartWidth} y2={chartHeight * ratio} stroke={brd} strokeDasharray="4 4" strokeWidth="1" />
          ))}
          <line x1="0" y1={chartHeight} x2={chartWidth} y2={chartHeight} stroke={brd} strokeWidth="2" />

          {/* Bars */}
          {weeklyData.map((d, i) => {
            const h = (d.stars / Math.max(maxStars, 1)) * (chartHeight * 0.85); // max 85% of height
            const x = gap + i * (barWidth + gap);
            const y = chartHeight - (mounted ? h : 0);
            
            const isToday = new Date(d.date).toDateString() === todayStr;
            const fillHover = `url(#gradHover-${i})`;
            const fillNormal = isToday ? 'url(#gradToday)' : 'url(#gradNormal)';

            return (
              <g key={i} 
                 onMouseEnter={() => setHoveredIdx(i)} 
                 onMouseLeave={() => setHoveredIdx(null)}
                 style={{ cursor: 'pointer' }}>
                <defs>
                  <linearGradient id="gradNormal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#a855f7" stopOpacity={0.8} />
                  </linearGradient>
                  <linearGradient id="gradToday" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f472b6" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.8} />
                  </linearGradient>
                  <linearGradient id={`gradHover-${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isToday ? '#fb7185' : '#7c3aed'} />
                    <stop offset="100%" stopColor={isToday ? '#f59e0b' : '#8b5cf6'} />
                  </linearGradient>
                  {isToday && (
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                      <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                      </feMerge>
                    </filter>
                  )}
                </defs>
                
                <rect 
                  x={x} y={y} 
                  width={barWidth} height={mounted ? h : 0} 
                  rx="4" 
                  fill={hoveredIdx === i ? fillHover : fillNormal}
                  filter={isToday ? 'url(#glow)' : ''}
                  style={{ transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}
                />
                
                {/* Value Label */}
                <text x={x + barWidth/2} y={y - 8} textAnchor="middle" fontSize="10" fontWeight="bold" fill={tc}
                  style={{ opacity: mounted && (d.stars > 0 || hoveredIdx === i) ? 1 : 0, transition: 'opacity 0.3s' }}>
                  ⭐{d.stars}
                </text>
                
                {/* Day Label */}
                <text x={x + barWidth/2} y={chartHeight + 20} textAnchor="middle" fontSize="11" fontWeight="700" fill={isToday ? tc : sc}>
                  {d.day}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </motion.div>
  );
}
