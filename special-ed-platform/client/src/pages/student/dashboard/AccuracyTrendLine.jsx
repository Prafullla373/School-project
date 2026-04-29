import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fadeInUp } from '../../../utils/animations';

export default function AccuracyTrendLine({ data = {}, isLoading, darkMode }) {
  const { trend = [] } = data;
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

  const w = 300, h = 100;
  // Calculate points
  const points = trend.map((d, i) => {
    const x = i * (w / Math.max(1, trend.length - 1));
    const y = h - (d.accuracy / 100) * (h * 0.8) - 10;
    return { x, y, ...d };
  });

  const pathD = points.length > 0 
    ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${h} L 0 ${h} Z`
    : '';

  return (
    <motion.div variants={fadeInUp} style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 22, padding: '24px', height: '100%', position: 'relative' }}>
      <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 16, color: tc, margin: '0 0 20px' }}>📈 Accuracy Trend</h3>
      
      {trend.length === 0 ? (
        <div style={{ textAlign: 'center', color: sc, fontSize: 13, padding: '20px' }}>No session data yet.</div>
      ) : (
        <div style={{ position: 'relative', width: '100%' }}>
          <svg viewBox={`0 -10 ${w} ${h + 35}`} style={{ width: '100%', overflow: 'visible' }}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c084fc" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#c084fc" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7c3aed" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75].map(ratio => (
              <line key={ratio} x1="0" y1={h * ratio} x2={w} y2={h * ratio} stroke={brd} strokeDasharray="4 4" strokeWidth="1" />
            ))}

            {/* Area Fill */}
            <path 
              d={areaD} 
              fill="url(#areaGrad)" 
              style={{ opacity: mounted ? 1 : 0, transition: 'opacity 1s ease 0.8s' }}
            />

            {/* Line Stroke */}
            <path 
              d={pathD} 
              fill="none" 
              stroke="url(#lineGrad)" 
              strokeWidth="2.5" 
              strokeLinejoin="round" 
              strokeLinecap="round"
              pathLength="100"
              style={{ 
                strokeDasharray: 100, 
                strokeDashoffset: mounted ? 0 : 100, 
                transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)' 
              }}
            />

            {/* Points */}
            {points.map((p, i) => {
              const prevAcc = i > 0 ? points[i-1].accuracy : p.accuracy;
              const diff = p.accuracy - prevAcc;
              return (
                <g key={i} 
                   onMouseEnter={() => setHoveredIdx(i)} 
                   onMouseLeave={() => setHoveredIdx(null)}
                   style={{ cursor: 'pointer', opacity: mounted ? 1 : 0, transition: `opacity 0.3s ease ${1 + i * 0.1}s` }}>
                  
                  {/* Invisible larger hit area for hover */}
                  <circle cx={p.x} cy={p.y} r="15" fill="transparent" />
                  
                  {/* Visible dot */}
                  <circle 
                    cx={p.x} cy={p.y} 
                    r={i === points.length - 1 ? 6 : 4} 
                    fill="#ec4899" 
                    stroke={darkMode ? '#1e293b' : '#fff'} 
                    strokeWidth="2"
                    style={{ transform: hoveredIdx === i ? 'scale(1.5)' : 'scale(1)', transformOrigin: `${p.x}px ${p.y}px`, transition: 'all 0.2s' }}
                  />
                  
                  {/* Day label */}
                  <text x={p.x} y={h + 15} textAnchor="middle" fontSize="10" fill={sc} fontWeight="700">
                    {p.day}
                  </text>

                  {/* Tooltip (SVG level) */}
                  <g style={{ opacity: hoveredIdx === i ? 1 : 0, transition: 'opacity 0.2s', pointerEvents: 'none' }}>
                    <rect x={p.x - 30} y={p.y - 35} width="60" height="24" rx="4" fill={tc} opacity="0.9" />
                    <text x={p.x} y={p.y - 18} textAnchor="middle" fontSize="10" fill={darkMode ? '#000' : '#fff'} fontWeight="800">
                      {p.accuracy}%
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </motion.div>
  );
}
