import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getMonthlySummary } from '../../services/teacherService';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

const COG_COLORS = {
  focus: { color: '#6366f1', label: '🎯 Focus' },
  memory: { color: '#ec4899', label: '🧠 Memory' },
  problemSolving: { color: '#f59e0b', label: '🧩 Problem Solving' },
  logic: { color: '#10b981', label: '🔢 Logic' },
  creativity: { color: '#8b5cf6', label: '🎨 Creativity' },
};

function DeltaBadge({ value }) {
  if (value === 0) return <span style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8' }}>— 0%</span>;
  const up = value > 0;
  return (
    <span style={{ fontSize: 11, fontWeight: 800, color: up ? '#10b981' : '#ef4444' }}>
      {up ? '▲' : '▼'} {Math.abs(value)}%
    </span>
  );
}

export default function TeacherMonthlyReports() {
  const { darkMode } = useTheme();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const { data, isLoading, isError, error } = useQuery({ refetchInterval: 1000, 
    queryKey: ['monthlySummary', month, year],
    queryFn: () => getMonthlySummary(month, year),
    retry: 1,
  });

  const summary = data?.data || data || {};

  const current = summary.current || {};
  const previous = summary.previous || {};
  const deltas = summary.deltas || {};
  const leaderboard = summary.leaderboard || [];
  const topSkill = summary.topSkill || {};
  const curCog = current.cognitive || {};
  const prevCog = previous.cognitive || {};
  const dailyTrend = current.dailyTrend || [];

  const D = darkMode;
  const tc = D ? '#fff' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.5)' : '#64748b';
  const bg = D ? '#1a1a2e' : '#ffffff';
  const cardBg = D ? 'rgba(255,255,255,.04)' : '#f8fafc';
  const borderCol = D ? 'rgba(255,255,255,.1)' : '#e2e8f0';

  const statCards = [
    { label: 'Total Sessions', value: current.totalSessions || 0, prev: previous.totalSessions || 0, delta: deltas.sessions, icon: '📚', gradient: 'linear-gradient(135deg,#6366f1,#818cf8)' },
    { label: 'Avg Accuracy', value: `${current.avgAccuracy || 0}%`, prev: `${previous.avgAccuracy || 0}%`, delta: deltas.accuracy, icon: '🎯', gradient: 'linear-gradient(135deg,#10b981,#34d399)' },
    { label: 'Total Stars', value: current.totalStars || 0, prev: previous.totalStars || 0, delta: deltas.stars, icon: '⭐', gradient: 'linear-gradient(135deg,#f59e0b,#fbbf24)' },
    { label: 'Attendance', value: `${current.attendance?.rate || 0}%`, prev: `${previous.attendance?.rate || 0}%`, delta: deltas.attendance, icon: '📋', gradient: 'linear-gradient(135deg,#ec4899,#f472b6)' },
    { label: 'Badges Earned', value: current.badges || 0, prev: previous.badges || 0, delta: deltas.badges, icon: '🏅', gradient: 'linear-gradient(135deg,#8b5cf6,#a78bfa)' },
    { label: 'Worksheets', value: current.worksheets || 0, prev: previous.worksheets || 0, delta: deltas.worksheets, icon: '📄', gradient: 'linear-gradient(135deg,#3b82f6,#60a5fa)' },
  ];

  const assignmentCards = [
    { label: 'Assigned', value: current.assignments?.assigned || 0, prev: previous.assignments?.assigned || 0, delta: deltas.assigned, icon: '📝', gradient: 'linear-gradient(135deg,#6366f1,#818cf8)' },
    { label: 'Completed', value: current.assignments?.completed || 0, prev: previous.assignments?.completed || 0, delta: deltas.completed, icon: '✅', gradient: 'linear-gradient(135deg,#10b981,#34d399)' },
    { label: 'Planner Events', value: current.plannerEvents || 0, prev: previous.plannerEvents || 0, icon: '🗓️', gradient: 'linear-gradient(135deg,#f59e0b,#fbbf24)' },
    { label: 'Active Students', value: summary.totalStudents || 0, icon: '👩‍🎓', gradient: 'linear-gradient(135deg,#ec4899,#f472b6)' },
  ];

  return (
    <div style={{ padding: '0 10px', maxWidth: 1100, margin: '0 auto', fontFamily: "'Nunito', sans-serif" }}>

      {/* Header */}
      <div style={{ marginBottom: 28, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ width: 56, height: 56, borderRadius: 18, background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, boxShadow: '0 8px 24px rgba(139,92,246,0.3)', flexShrink: 0 }}>
          🗓️
        </div>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 28, fontWeight: 900, color: tc, margin: '0 0 4px', letterSpacing: '-0.5px' }}>
            Monthly Summary
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: sc, fontWeight: 600 }}>
            Month-over-month classroom performance with delta comparisons.
          </p>
        </div>
      </div>

      {/* Month/Year Selector */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: bg,
          border: `1px solid ${borderCol}`,
          borderRadius: 20,
          padding: '20px 24px',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
          boxShadow: D ? 'none' : '0 4px 20px rgba(0,0,0,0.03)',
        }}
      >
        <label style={{ fontSize: 13, fontWeight: 800, color: sc, textTransform: 'uppercase', letterSpacing: 1 }}>Month</label>
        <select
          value={month}
          onChange={e => setMonth(Number(e.target.value))}
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            border: `1px solid ${borderCol}`,
            background: cardBg,
            color: tc,
            fontSize: 14,
            fontFamily: "'Nunito',sans-serif",
            fontWeight: 700,
            outline: 'none',
            cursor: 'pointer',
            minWidth: 140,
          }}
        >
          {MONTHS.map((m, i) => (
            <option key={m} value={i + 1} style={{ background: bg, color: tc }}>{m}</option>
          ))}
        </select>

        <label style={{ fontSize: 13, fontWeight: 800, color: sc, textTransform: 'uppercase', letterSpacing: 1 }}>Year</label>
        <select
          value={year}
          onChange={e => setYear(Number(e.target.value))}
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            border: `1px solid ${borderCol}`,
            background: cardBg,
            color: tc,
            fontSize: 14,
            fontFamily: "'Nunito',sans-serif",
            fontWeight: 700,
            outline: 'none',
            cursor: 'pointer',
          }}
        >
          {[2024, 2025, 2026, 2027].map(y => (
            <option key={y} value={y} style={{ background: bg, color: tc }}>{y}</option>
          ))}
        </select>

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#6366f1', background: '#6366f115', padding: '8px 16px', borderRadius: 10 }}>
            📅 {summary.monthLabel || `${MONTHS[month - 1]} ${year}`}
          </div>
          {summary.prevMonthLabel && (
            <div style={{ fontSize: 12, fontWeight: 700, color: sc, background: cardBg, padding: '8px 14px', borderRadius: 10, border: `1px solid ${borderCol}` }}>
              vs. {summary.prevMonthLabel}
            </div>
          )}
        </div>
      </motion.div>

      {/* Loading / Error */}
      {isLoading && (
        <div style={{ textAlign: 'center', padding: 60, color: sc, fontSize: 16 }}>
          <div style={{ fontSize: 40, marginBottom: 12, animation: 'pulse 1.5s infinite' }}>📊</div>
          Loading monthly data...
        </div>
      )}

      {isError && (
        <div style={{ textAlign: 'center', padding: 40, color: '#ef4444', background: 'rgba(239,68,68,.08)', borderRadius: 16, fontSize: 14 }}>
          ⚠️ {error?.response?.data?.message || 'Failed to load monthly summary'}
        </div>
      )}

      {/* ── Main Stats with Deltas ── */}
      {!isLoading && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{ marginBottom: 28 }}
          >
            <h2 style={{ fontSize: 18, fontWeight: 900, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              📊 Performance Overview
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 16 }}>
              {statCards.map((card, i) => (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  style={{
                    background: bg,
                    border: `1px solid ${borderCol}`,
                    borderRadius: 18,
                    padding: '20px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: D ? 'none' : '0 4px 16px rgba(0,0,0,0.03)',
                  }}
                >
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: card.gradient }} />
                  <div style={{ fontSize: 28 }}>{card.icon}</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: tc, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{card.value}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: sc, textTransform: 'uppercase', letterSpacing: 1 }}>{card.label}</div>
                  {card.delta !== undefined && (
                    <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <DeltaBadge value={card.delta} />
                      <span style={{ fontSize: 10, color: sc }}>vs prev</span>
                    </div>
                  )}
                  {card.prev !== undefined && (
                    <div style={{ fontSize: 10, color: sc, marginTop: 2 }}>Prev: {card.prev}</div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Assignments & Resources */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            style={{ marginBottom: 28 }}
          >
            <h2 style={{ fontSize: 18, fontWeight: 900, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              📝 Assignments & Resources
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 16 }}>
              {assignmentCards.map((card, i) => (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05 }}
                  style={{
                    background: bg,
                    border: `1px solid ${borderCol}`,
                    borderRadius: 18,
                    padding: '20px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: D ? 'none' : '0 4px 16px rgba(0,0,0,0.03)',
                  }}
                >
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: card.gradient }} />
                  <div style={{ fontSize: 28 }}>{card.icon}</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: tc, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{card.value}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: sc, textTransform: 'uppercase', letterSpacing: 1 }}>{card.label}</div>
                  {card.delta !== undefined && (
                    <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <DeltaBadge value={card.delta} />
                      <span style={{ fontSize: 10, color: sc }}>vs prev</span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Top Skill of the Month */}
          {topSkill.name && topSkill.name !== 'None' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              style={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                borderRadius: 20,
                padding: '20px 28px',
                marginBottom: 24,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                boxShadow: '0 8px 30px rgba(99,102,241,0.25)',
              }}
            >
              <div style={{ fontSize: 40 }}>🏆</div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,.7)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Top Skill This Month</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#fff', textTransform: 'capitalize' }}>{topSkill.name}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,.7)' }}>{topSkill.count} sessions practiced</div>
              </div>
            </motion.div>
          )}

          {/* Cognitive Skills Comparison */}
          {Object.values(curCog).some(v => v > 0) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              style={{
                background: bg,
                border: `1px solid ${borderCol}`,
                borderRadius: 20,
                padding: 24,
                marginBottom: 24,
                boxShadow: D ? 'none' : '0 4px 20px rgba(0,0,0,0.03)',
              }}
            >
              <h2 style={{ fontSize: 18, fontWeight: 900, color: tc, margin: '0 0 20px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                🧠 Cognitive Skills — This Month vs Previous
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {Object.entries(COG_COLORS).map(([key, meta], i) => {
                  const curVal = curCog[key] || 0;
                  const prevVal = prevCog[key] || 0;
                  const diff = curVal - prevVal;
                  return (
                    <div key={key}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: sc }}>{meta.label}</span>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          <span style={{ fontSize: 14, fontWeight: 900, color: meta.color }}>{curVal}%</span>
                          {prevVal > 0 && (
                            <span style={{ fontSize: 11, fontWeight: 700, color: diff > 0 ? '#10b981' : diff < 0 ? '#ef4444' : '#94a3b8' }}>
                              {diff > 0 ? '▲' : diff < 0 ? '▼' : '—'} {Math.abs(diff)}%
                            </span>
                          )}
                        </div>
                      </div>
                      <div style={{ height: 10, background: cardBg, borderRadius: 10, overflow: 'hidden', border: `1px solid ${borderCol}`, position: 'relative' }}>
                        {/* Previous month (faded) */}
                        <div style={{
                          position: 'absolute', top: 0, left: 0, height: '100%',
                          width: `${Math.min(prevVal, 100)}%`,
                          background: `${meta.color}30`,
                          borderRadius: 10,
                        }} />
                        {/* Current month */}
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(curVal, 100)}%` }}
                          transition={{ duration: 0.8, delay: i * 0.1 }}
                          style={{ height: '100%', background: `linear-gradient(90deg, ${meta.color}, ${meta.color}88)`, borderRadius: 10, position: 'relative', zIndex: 1 }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', gap: 20, marginTop: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 16, height: 8, borderRadius: 4, background: 'linear-gradient(90deg, #6366f1, #6366f188)' }} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: sc }}>Current Month</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 16, height: 8, borderRadius: 4, background: '#6366f130' }} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: sc }}>Previous Month</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Daily Activity Trend */}
          {dailyTrend.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              style={{
                background: bg,
                border: `1px solid ${borderCol}`,
                borderRadius: 20,
                padding: 24,
                marginBottom: 24,
                boxShadow: D ? 'none' : '0 4px 20px rgba(0,0,0,0.03)',
              }}
            >
              <h2 style={{ fontSize: 18, fontWeight: 900, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                📈 Daily Activity Trend
              </h2>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 160, padding: '0 4px', overflowX: 'auto' }}>
                {dailyTrend.map((d, i) => {
                  const maxVal = Math.max(...dailyTrend.map(x => x.sessions || 0), 1);
                  const h = ((d.sessions || 0) / maxVal) * 130;
                  const dayLabel = new Date(d._id).getDate();
                  return (
                    <div key={d._id || i} style={{ flex: '1 0 auto', minWidth: 16, maxWidth: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                      <div style={{ fontSize: 9, fontWeight: 800, color: tc }}>{d.sessions}</div>
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: Math.max(h, 4) }}
                        transition={{ duration: 0.5, delay: i * 0.02 }}
                        title={`${d._id}: ${d.sessions} sessions, ${Math.round(d.avgAcc || 0)}% avg accuracy, ${d.stars} stars`}
                        style={{
                          width: '100%',
                          background: 'linear-gradient(180deg, #6366f1, #a855f7)',
                          borderRadius: '6px 6px 2px 2px',
                          cursor: 'default',
                        }}
                      />
                      <div style={{ fontSize: 8, fontWeight: 700, color: sc }}>{dayLabel}</div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Leaderboard */}
          {leaderboard.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              style={{
                background: bg,
                border: `1px solid ${borderCol}`,
                borderRadius: 20,
                padding: 24,
                marginBottom: 24,
                boxShadow: D ? 'none' : '0 4px 20px rgba(0,0,0,0.03)',
                overflow: 'auto',
              }}
            >
              <h2 style={{ fontSize: 18, fontWeight: 900, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                🏆 Student Leaderboard — {MONTHS[month - 1]} {year}
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
                {leaderboard.map((s, i) => (
                  <motion.div
                    key={s._id || i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + i * 0.04 }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '14px 16px',
                      background: cardBg,
                      borderRadius: 14,
                      border: `1px solid ${borderCol}`,
                    }}
                  >
                    <div style={{
                      width: 38, height: 38, borderRadius: 12,
                      background: i === 0 ? '#fbbf24' : i === 1 ? '#94a3b8' : i === 2 ? '#cd7f32' : '#6366f1',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 15, fontWeight: 900, color: '#fff',
                      flexShrink: 0,
                    }}>
                      {i + 1}
                    </div>
                    {s.photo && (
                      <img
                        src={s.photo}
                        alt=""
                        style={{ width: 36, height: 36, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                      />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: tc, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</div>
                      <div style={{ fontSize: 11, color: sc, fontWeight: 600 }}>
                        ⭐ {s.stars} · 🎯 {s.avgAccuracy}% · Lv.{s.level}
                      </div>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#6366f1', whiteSpace: 'nowrap' }}>
                      {s.activities} acts
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </>
      )}

      {/* Empty state when no data */}
      {!isLoading && !isError && !current.totalSessions && leaderboard.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            textAlign: 'center',
            padding: '60px 24px',
            background: bg,
            border: `1px dashed ${borderCol}`,
            borderRadius: 24,
          }}
        >
          <div style={{ fontSize: 56, marginBottom: 16 }}>📭</div>
          <h3 style={{ fontSize: 20, fontWeight: 900, color: tc, margin: '0 0 8px' }}>No Data for {MONTHS[month - 1]} {year}</h3>
          <p style={{ fontSize: 14, color: sc, margin: 0 }}>There are no recorded activities or progress for this period yet.</p>
        </motion.div>
      )}
    </div>
  );
}
