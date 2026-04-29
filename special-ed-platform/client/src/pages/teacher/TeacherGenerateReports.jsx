import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { generateTimeboundReport } from '../../services/teacherService';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import toast from 'react-hot-toast';

/* ── Report Types ── */
const REPORT_TYPES = [
  { value: 'overall',    label: 'Overall Report',    icon: '📊', desc: 'Complete classroom overview with all metrics', color: '#6366f1' },
  { value: 'class',      label: 'Class Report',      icon: '🏫', desc: 'Class-wide performance and progress stats',   color: '#10b981' },
  { value: 'student',    label: 'Student Report',     icon: '👩‍🎓', desc: 'Individual student breakdown & rankings',     color: '#ec4899' },
  { value: 'attendance', label: 'Attendance Report',  icon: '📋', desc: 'Attendance rates, present/absent analysis',   color: '#f59e0b' },
  { value: 'cognitive',  label: 'Cognitive Report',   icon: '🧠', desc: 'Cognitive skills distribution & accuracy',    color: '#8b5cf6' },
  { value: 'assignment', label: 'Assignment Report',  icon: '📝', desc: 'Assignment completion & worksheet stats',     color: '#3b82f6' },
];

const TIMEFRAMES = [
  { value: 'weekly',   label: 'Weekly',   icon: '📅', desc: 'Last 7 days' },
  { value: 'monthly',  label: 'Monthly',  icon: '🗓️', desc: 'Last 30 days' },
  { value: 'semester', label: 'Semester', icon: '📚', desc: '6 months' },
  { value: 'yearly',   label: 'Annual',   icon: '🎓', desc: 'Full year' },
];

const COG_COLORS = {
  focus:          { color: '#6366f1', label: '🎯 Focus / Attention' },
  memory:         { color: '#ec4899', label: '🧠 Memory' },
  problemSolving: { color: '#f59e0b', label: '🧩 Problem Solving' },
  logic:          { color: '#10b981', label: '🔢 Logic / Reasoning' },
  creativity:     { color: '#8b5cf6', label: '🎨 Creativity' },
};

export default function TeacherGenerateReports() {
  const { darkMode } = useTheme();
  const [reportType, setReportType] = useState('overall');
  const [timeframe, setTimeframe] = useState('monthly');
  const [generated, setGenerated] = useState(false);

  const { data: reportData, isLoading: reportLoading, refetch: genReport } = useQuery({ refetchInterval: 1000, 
    queryKey: ['generateReport', timeframe],
    queryFn: () => generateTimeboundReport(timeframe),
    enabled: false,
    retry: 1,
  });

  const report = reportData?.data?.report || reportData?.report || {};

  const handleGenerate = async () => {
    try {
      await genReport();
      setGenerated(true);
      const typeName = REPORT_TYPES.find(r => r.value === reportType)?.label || 'Report';
      toast.success(`${typeName} (${timeframe}) generated!`);
    } catch (err) {
      toast.error('Failed to generate report');
    }
  };

  /* ── PDF Download ── */
  const downloadPDF = () => {
    const r = report;
    const sd = r.studentData || {};
    const att = r.attendance || {};
    const asg = r.assignments || {};
    const rew = r.rewards || {};
    const perf = r.performance || {};
    const ws = r.worksheets || {};
    const plan = r.planner || {};
    const cog = r.cognitive || {};
    const sb = r.studentBreakdown || [];
    const typeName = REPORT_TYPES.find(rt => rt.value === reportType)?.label || 'Report';
    const tfLabel = TIMEFRAMES.find(t => t.value === timeframe)?.label || timeframe;
    const startStr = new Date(r.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    const endStr = new Date(r.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    const generatedAt = new Date().toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const showSec = (s) => {
      if (reportType === 'overall') return true;
      const m = { class: ['overview','rewards'], student: ['students'], attendance: ['attendance'], cognitive: ['cognitive'], assignment: ['assignments'] };
      return (m[reportType] || []).includes(s);
    };

    const cogLabels = { focus: 'Focus / Attention', memory: 'Memory', problemSolving: 'Problem Solving', logic: 'Logic / Reasoning', creativity: 'Creativity' };
    const cogColors = { focus: '#6366f1', memory: '#ec4899', problemSolving: '#f59e0b', logic: '#10b981', creativity: '#8b5cf6' };

    let html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>${typeName} - Special Ed Platform</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap');
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Inter',sans-serif; color:#1e293b; background:#fff; padding:0; }
  @page { size:A4; margin:18mm 16mm 20mm 16mm; }
  .page { max-width:760px; margin:0 auto; padding:24px 0; }
  /* Header */
  .header { border-bottom:3px solid #6366f1; padding-bottom:16px; margin-bottom:20px; display:flex; align-items:center; justify-content:space-between; }
  .header-left h1 { font-size:22px; font-weight:900; color:#1e293b; margin-bottom:2px; }
  .header-left p { font-size:12px; color:#64748b; font-weight:600; }
  .header-badge { background:#6366f1; color:#fff; font-size:11px; font-weight:800; padding:6px 16px; border-radius:8px; text-transform:uppercase; letter-spacing:1px; }
  /* Meta table */
  .meta-table { width:100%; border-collapse:collapse; margin-bottom:22px; font-size:12px; }
  .meta-table td { padding:8px 14px; border:1px solid #e2e8f0; }
  .meta-table .label { font-weight:800; color:#64748b; text-transform:uppercase; letter-spacing:0.5px; width:160px; background:#f8fafc; }
  .meta-table .value { font-weight:700; color:#1e293b; }
  /* Section */
  .section { margin-bottom:22px; page-break-inside:avoid; }
  .section h2 { font-size:15px; font-weight:900; color:#1e293b; margin-bottom:12px; padding-bottom:6px; border-bottom:2px solid #e2e8f0; }
  /* Stat grid */
  .stat-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-bottom:16px; }
  .stat-card { background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:14px 12px; text-align:center; border-top:3px solid #6366f1; }
  .stat-card .icon { font-size:22px; margin-bottom:4px; }
  .stat-card .val { font-size:22px; font-weight:900; color:#1e293b; }
  .stat-card .lbl { font-size:9px; font-weight:800; color:#64748b; text-transform:uppercase; letter-spacing:1px; margin-top:4px; }
  /* Table */
  table.data-table { width:100%; border-collapse:collapse; font-size:12px; margin-top:8px; }
  table.data-table th { background:#f1f5f9; border:1px solid #e2e8f0; padding:8px 10px; font-weight:800; color:#64748b; text-transform:uppercase; letter-spacing:0.5px; font-size:10px; text-align:left; }
  table.data-table td { border:1px solid #e2e8f0; padding:8px 10px; font-weight:600; }
  table.data-table tr:nth-child(even) { background:#fafbfc; }
  table.data-table .total-row td { font-weight:900; background:#eef2ff; border-top:2px solid #6366f1; }
  /* Cognitive bars */
  .cog-row { display:flex; align-items:center; gap:10px; margin-bottom:10px; }
  .cog-label { width:140px; font-size:12px; font-weight:700; color:#64748b; }
  .cog-bar-bg { flex:1; height:16px; background:#f1f5f9; border-radius:8px; overflow:hidden; border:1px solid #e2e8f0; }
  .cog-bar { height:100%; border-radius:8px; }
  .cog-val { width:48px; font-size:13px; font-weight:900; text-align:right; }
  .cog-status { font-size:10px; font-weight:700; padding:2px 8px; border-radius:6px; }
  /* Attendance */
  .att-bar-wrap { height:20px; background:#f1f5f9; border-radius:10px; overflow:hidden; display:flex; margin:8px 0; border:1px solid #e2e8f0; }
  .att-present { background:linear-gradient(90deg,#10b981,#34d399); height:100%; }
  .att-absent { background:linear-gradient(90deg,#ef4444,#f87171); height:100%; }
  /* Footer */
  .footer { margin-top:28px; padding-top:14px; border-top:2px solid #e2e8f0; display:flex; justify-content:space-between; font-size:10px; color:#94a3b8; font-weight:600; }
  @media print {
    body { -webkit-print-color-adjust:exact; print-color-adjust:exact; }
    .no-print { display:none !important; }
  }
</style></head><body><div class="page">`;

    // ── HEADER ──
    html += `
    <div class="header">
      <div class="header-left">
        <h1>📊 ${typeName}</h1>
        <p>Special Education Progress Tracking Platform</p>
      </div>
      <div class="header-badge">${tfLabel} Report</div>
    </div>`;

    // ── META TABLE ──
    html += `
    <table class="meta-table">
      <tr><td class="label">Report Type</td><td class="value">${typeName}</td><td class="label">Timeframe</td><td class="value">${tfLabel}</td></tr>
      <tr><td class="label">Period</td><td class="value">${startStr} — ${endStr}</td><td class="label">Generated</td><td class="value">${generatedAt}</td></tr>
      <tr><td class="label">Total Students</td><td class="value">${sd.totalActiveStudents || 0}</td><td class="label">Highest Level</td><td class="value">Level ${sd.highestLevelInClass || 1}</td></tr>
    </table>`;

    // ── OVERVIEW (class / overall) ──
    if (showSec('overview')) {
      html += `
      <div class="section">
        <h2>🏫 Class Overview</h2>
        <div class="stat-grid">
          <div class="stat-card"><div class="icon">👩‍🎓</div><div class="val">${sd.totalActiveStudents || 0}</div><div class="lbl">Active Students</div></div>
          <div class="stat-card"><div class="icon">📚</div><div class="val">${perf.totalActivitiesSystemWide || 0}</div><div class="lbl">Total Activities</div></div>
          <div class="stat-card" style="border-top-color:#10b981"><div class="icon">📋</div><div class="val">${att.rate || 0}%</div><div class="lbl">Attendance Rate</div></div>
          <div class="stat-card" style="border-top-color:#f59e0b"><div class="icon">⭐</div><div class="val">${rew.totalStars || 0}</div><div class="lbl">Total Stars</div></div>
          <div class="stat-card" style="border-top-color:#8b5cf6"><div class="icon">🏅</div><div class="val">${rew.totalBadges || 0}</div><div class="lbl">Badges Earned</div></div>
          <div class="stat-card" style="border-top-color:#3b82f6"><div class="icon">🏆</div><div class="val">${sd.highestLevelInClass || 1}</div><div class="lbl">Highest Level</div></div>
        </div>
      </div>`;
    }

    // ── ATTENDANCE ──
    if (showSec('attendance')) {
      const pct = att.rate || 0;
      html += `
      <div class="section">
        <h2>✋ Attendance Report</h2>
        <div class="stat-grid">
          <div class="stat-card" style="border-top-color:#10b981"><div class="icon">✅</div><div class="val">${att.totalPresent || 0}</div><div class="lbl">Present</div></div>
          <div class="stat-card" style="border-top-color:#ef4444"><div class="icon">❌</div><div class="val">${att.totalAbsent || 0}</div><div class="lbl">Absent</div></div>
          <div class="stat-card" style="border-top-color:${pct >= 80 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#ef4444'}"><div class="icon">📊</div><div class="val">${pct}%</div><div class="lbl">Attendance Rate</div></div>
        </div>
        <div class="att-bar-wrap"><div class="att-present" style="width:${pct}%"></div><div class="att-absent" style="width:${100 - pct}%"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;">
          <span style="color:#10b981">Present ${pct}%</span>
          <span style="color:#ef4444">Absent ${100 - pct}%</span>
        </div>
      </div>`;
    }

    // ── COGNITIVE ──
    if (showSec('cognitive')) {
      const entries = Object.entries(cogLabels);
      const vals = entries.filter(([k]) => (cog[k] || 0) > 0);
      html += `
      <div class="section">
        <h2>🧠 Cognitive Skills Report</h2>`;
      if (vals.length > 0) {
        entries.forEach(([key, label]) => {
          const v = cog[key] || 0;
          const status = v >= 80 ? 'Excellent' : v >= 60 ? 'Good' : v >= 40 ? 'Developing' : v > 0 ? 'Needs Focus' : 'No Data';
          const sColor = v >= 80 ? '#10b981' : v >= 60 ? '#3b82f6' : v >= 40 ? '#f59e0b' : '#ef4444';
          html += `<div class="cog-row">
            <div class="cog-label">${label}</div>
            <div class="cog-bar-bg"><div class="cog-bar" style="width:${Math.min(v, 100)}%;background:${cogColors[key]}"></div></div>
            <div class="cog-val" style="color:${cogColors[key]}">${v}%</div>
            <span class="cog-status" style="color:${sColor};background:${sColor}15">${status}</span>
          </div>`;
        });
        // Insight
        if (vals.length > 0) {
          const best = vals.reduce((a, b) => (cog[b[0]] || 0) > (cog[a[0]] || 0) ? b : a);
          const worst = vals.reduce((a, b) => (cog[b[0]] || 0) < (cog[a[0]] || 0) ? b : a);
          html += `<div style="margin-top:12px;padding:10px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:11px;color:#64748b;">
            <strong>💡 Insight:</strong> Strongest — ${best[1]} (${cog[best[0]]}%)${best[0] !== worst[0] ? ` · Needs Improvement — ${worst[1]} (${cog[worst[0]]}%)` : ''}
          </div>`;
        }
      } else {
        html += `<p style="text-align:center;color:#94a3b8;padding:20px;font-size:13px;">No cognitive skill data for this period.</p>`;
      }
      html += `</div>`;
    }

    // ── ASSIGNMENTS ──
    if (showSec('assignments')) {
      html += `
      <div class="section">
        <h2>📝 Assignments & Resources Report</h2>
        <div class="stat-grid">
          <div class="stat-card"><div class="icon">📝</div><div class="val">${asg.assigned || 0}</div><div class="lbl">Assigned</div></div>
          <div class="stat-card" style="border-top-color:#10b981"><div class="icon">✅</div><div class="val">${asg.completed || 0}</div><div class="lbl">Completed</div></div>
          <div class="stat-card" style="border-top-color:#f59e0b"><div class="icon">📊</div><div class="val">${asg.completionRate || 0}%</div><div class="lbl">Completion Rate</div></div>
          <div class="stat-card" style="border-top-color:#ec4899"><div class="icon">📄</div><div class="val">${ws.totalUploaded || 0}</div><div class="lbl">Worksheets</div></div>
          <div class="stat-card" style="border-top-color:#8b5cf6"><div class="icon">🗓️</div><div class="val">${plan.totalEvents || 0}</div><div class="lbl">Planner Events</div></div>
        </div>
      </div>`;
    }

    // ── REWARDS (class) ──
    if (showSec('rewards')) {
      html += `
      <div class="section">
        <h2>⭐ Rewards & Achievements</h2>
        <div class="stat-grid">
          <div class="stat-card" style="border-top-color:#f59e0b"><div class="icon">⭐</div><div class="val">${rew.totalStars || 0}</div><div class="lbl">Total Stars</div></div>
          <div class="stat-card" style="border-top-color:#8b5cf6"><div class="icon">🏅</div><div class="val">${rew.totalBadges || 0}</div><div class="lbl">Total Badges</div></div>
          <div class="stat-card" style="border-top-color:#3b82f6"><div class="icon">🏆</div><div class="val">${sd.highestLevelInClass || 1}</div><div class="lbl">Highest Level</div></div>
        </div>
      </div>`;
    }

    // ── STUDENT BREAKDOWN TABLE ──
    if (showSec('students') && sb.length > 0) {
      const totalStars = sb.reduce((a, s) => a + (s.starsEarned || 0), 0);
      const totalActs = sb.reduce((a, s) => a + (s.activitiesCompleted || 0), 0);
      const totalBadges = sb.reduce((a, s) => a + (s.badgesEarned || 0), 0);
      html += `
      <div class="section">
        <h2>👩‍🎓 Individual Student Report</h2>
        <table class="data-table">
          <thead><tr><th>#</th><th>Student Name</th><th>Level</th><th>⭐ Stars</th><th>📚 Activities</th><th>🏅 Badges</th></tr></thead>
          <tbody>`;
      sb.forEach((s, i) => {
        html += `<tr><td>${i + 1}</td><td>${s.name}</td><td>Lv. ${s.level}</td><td>${s.starsEarned}</td><td>${s.activitiesCompleted}</td><td>${s.badgesEarned}</td></tr>`;
      });
      html += `<tr class="total-row"><td colspan="2">Class Total (${sb.length} students)</td><td>—</td><td>${totalStars}</td><td>${totalActs}</td><td>${totalBadges}</td></tr>`;
      html += `</tbody></table></div>`;
    }

    // ── FOOTER ──
    html += `
    <div class="footer">
      <span>Special Education Progress Tracking Platform</span>
      <span>Generated: ${generatedAt}</span>
      <span>Page 1 of 1</span>
    </div>
    <p style="text-align:center;font-size:9px;color:#cbd5e1;margin-top:10px;">This is an auto-generated report. For queries, contact your school administrator.</p>`;

    html += `</div></body></html>`;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(html);
    printWindow.document.close();
    // Wait for fonts to load then trigger print
    printWindow.onload = () => {
      setTimeout(() => printWindow.print(), 600);
    };
  };

  const D = darkMode;
  const tc = D ? '#fff' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.5)' : '#64748b';
  const bg = D ? '#1a1a2e' : '#ffffff';
  const cardBg = D ? 'rgba(255,255,255,.04)' : '#f8fafc';
  const borderCol = D ? 'rgba(255,255,255,.1)' : '#e2e8f0';

  const hasReport = generated && report && Object.keys(report).length > 0;

  // Report sections
  const studentData      = report.studentData || {};
  const attendance        = report.attendance || {};
  const assignments       = report.assignments || {};
  const rewards           = report.rewards || {};
  const performance       = report.performance || {};
  const worksheets        = report.worksheets || {};
  const planner           = report.planner || {};
  const cognitive         = report.cognitive || {};
  const studentBreakdown  = report.studentBreakdown || [];

  const activeType = REPORT_TYPES.find(r => r.value === reportType);

  // ── Section visibility by report type ──
  const show = (section) => {
    if (reportType === 'overall') return true;
    const map = {
      class:      ['overview', 'rewards'],
      student:    ['students'],
      attendance: ['attendance'],
      cognitive:  ['cognitive'],
      assignment: ['assignments'],
    };
    return (map[reportType] || []).includes(section);
  };

  /* ────── RENDER SECTIONS ────── */

  // 1) Overview cards
  const overviewCards = [
    { label: 'Active Students',   value: studentData.totalActiveStudents || 0, icon: '👩‍🎓', gradient: 'linear-gradient(135deg,#ec4899,#f472b6)' },
    { label: 'Total Activities',  value: performance.totalActivitiesSystemWide || 0,             icon: '📚', gradient: 'linear-gradient(135deg,#6366f1,#818cf8)' },
    { label: 'Attendance Rate',   value: `${attendance.rate || 0}%`,                             icon: '📋', gradient: 'linear-gradient(135deg,#10b981,#34d399)' },
    { label: 'Total Stars',       value: rewards.totalStars || 0,                                icon: '⭐', gradient: 'linear-gradient(135deg,#f59e0b,#fbbf24)' },
    { label: 'Badges Earned',     value: rewards.totalBadges || 0,                               icon: '🏅', gradient: 'linear-gradient(135deg,#8b5cf6,#a78bfa)' },
    { label: 'Highest Level',     value: studentData.highestLevelInClass || 1,                   icon: '🏆', gradient: 'linear-gradient(135deg,#3b82f6,#60a5fa)' },
  ];

  // 2) Assignment cards
  const assignmentCards = [
    { label: 'Assigned',         value: assignments.assigned || 0,               icon: '📝', gradient: 'linear-gradient(135deg,#6366f1,#818cf8)' },
    { label: 'Completed',        value: assignments.completed || 0,              icon: '✅', gradient: 'linear-gradient(135deg,#10b981,#34d399)' },
    { label: 'Completion Rate',  value: `${assignments.completionRate || 0}%`,   icon: '📊', gradient: 'linear-gradient(135deg,#f59e0b,#fbbf24)' },
    { label: 'Worksheets Added', value: worksheets.totalUploaded || 0,           icon: '📄', gradient: 'linear-gradient(135deg,#ec4899,#f472b6)' },
    { label: 'Planner Events',   value: planner.totalEvents || 0,               icon: '🗓️', gradient: 'linear-gradient(135deg,#8b5cf6,#a78bfa)' },
  ];

  // 3) Rewards cards
  const rewardsCards = [
    { label: 'Total Stars',  value: rewards.totalStars || 0,  icon: '⭐', gradient: 'linear-gradient(135deg,#f59e0b,#fbbf24)' },
    { label: 'Total Badges', value: rewards.totalBadges || 0,  icon: '🏅', gradient: 'linear-gradient(135deg,#8b5cf6,#a78bfa)' },
    { label: 'Highest Level', value: studentData.highestLevelInClass || 1, icon: '🏆', gradient: 'linear-gradient(135deg,#3b82f6,#60a5fa)' },
    { label: 'Total Sessions', value: performance.totalActivitiesSystemWide || 0, icon: '📚', gradient: 'linear-gradient(135deg,#6366f1,#818cf8)' },
  ];

  /* ── Stat Card component ── */
  const StatCard = ({ card, i, delay = 0 }) => (
    <motion.div
      key={card.label}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay + i * 0.04 }}
      style={{
        background: bg, border: `1px solid ${borderCol}`, borderRadius: 18,
        padding: '20px 16px', position: 'relative', overflow: 'hidden',
        boxShadow: D ? 'none' : '0 4px 16px rgba(0,0,0,0.03)',
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: card.gradient }} />
      <div style={{ fontSize: 26, marginBottom: 8 }}>{card.icon}</div>
      <div style={{ fontSize: 24, fontWeight: 900, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{card.value}</div>
      <div style={{ fontSize: 11, fontWeight: 700, color: sc, textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>{card.label}</div>
    </motion.div>
  );

  return (
    <div style={{ padding: '0 10px', maxWidth: 1100, margin: '0 auto', fontFamily: "'Nunito', sans-serif" }}>

      {/* ── Header ── */}
      <div style={{ marginBottom: 28, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 56, height: 56, borderRadius: 18, background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, boxShadow: '0 8px 24px rgba(16,185,129,0.3)', flexShrink: 0 }}>
          📑
        </div>
        <div>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 28, fontWeight: 900, color: tc, margin: '0 0 4px', letterSpacing: '-0.5px' }}>
            Generate Reports
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: sc, fontWeight: 600 }}>
            Select a report type and timeframe to generate comprehensive classroom data.
          </p>
        </div>
      </div>

      {/* ── Step 1: Report Type Selector ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: bg, border: `1px solid ${borderCol}`, borderRadius: 22,
          padding: 24, marginBottom: 20,
          boxShadow: D ? 'none' : '0 6px 24px rgba(0,0,0,0.03)',
        }}
      >
        <h2 style={{ fontSize: 16, fontWeight: 900, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          📂 Step 1 — Select Report Type
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
          {REPORT_TYPES.map(rt => {
            const isActive = reportType === rt.value;
            return (
              <motion.button
                key={rt.value}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { setReportType(rt.value); setGenerated(false); }}
                style={{
                  padding: '16px 14px', borderRadius: 16,
                  border: `2px solid ${isActive ? rt.color : borderCol}`,
                  background: isActive ? `${rt.color}12` : cardBg,
                  cursor: 'pointer', textAlign: 'left', transition: 'all .2s',
                  position: 'relative', overflow: 'hidden',
                }}
              >
                {isActive && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: rt.color }} />}
                <div style={{ fontSize: 26, marginBottom: 6 }}>{rt.icon}</div>
                <div style={{ fontSize: 14, fontWeight: 900, color: isActive ? rt.color : tc, marginBottom: 4 }}>{rt.label}</div>
                <div style={{ fontSize: 11, color: sc, fontWeight: 600, lineHeight: 1.4 }}>{rt.desc}</div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* ── Step 2: Timeframe Selector ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        style={{
          background: bg, border: `1px solid ${borderCol}`, borderRadius: 22,
          padding: 24, marginBottom: 20,
          boxShadow: D ? 'none' : '0 6px 24px rgba(0,0,0,0.03)',
        }}
      >
        <h2 style={{ fontSize: 16, fontWeight: 900, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          ⏰ Step 2 — Select Timeframe
        </h2>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {TIMEFRAMES.map(tf => {
            const isActive = timeframe === tf.value;
            return (
              <motion.button
                key={tf.value}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { setTimeframe(tf.value); setGenerated(false); }}
                style={{
                  padding: '12px 20px', borderRadius: 14,
                  border: `2px solid ${isActive ? '#10b981' : borderCol}`,
                  background: isActive ? (D ? 'rgba(16,185,129,.15)' : '#ecfdf5') : cardBg,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                  transition: 'all .2s',
                }}
              >
                <span style={{ fontSize: 18 }}>{tf.icon}</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: isActive ? '#10b981' : tc }}>{tf.label}</div>
                  <div style={{ fontSize: 10, color: sc, fontWeight: 600 }}>{tf.desc}</div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* ── Step 3: Generate Button ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{
          background: bg, border: `1px solid ${borderCol}`, borderRadius: 22,
          padding: '20px 24px', marginBottom: 28,
          display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
          boxShadow: D ? 'none' : '0 6px 24px rgba(0,0,0,0.03)',
        }}
      >
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: sc, marginBottom: 4 }}>Ready to generate:</div>
          <div style={{ fontSize: 16, fontWeight: 900, color: activeType?.color || tc }}>
            {activeType?.icon} {activeType?.label} — {TIMEFRAMES.find(t => t.value === timeframe)?.label}
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerate}
          disabled={reportLoading}
          style={{
            padding: '14px 36px', borderRadius: 14, border: 'none',
            background: `linear-gradient(135deg, ${activeType?.color || '#10b981'}, ${activeType?.color || '#10b981'}cc)`,
            color: '#fff', fontSize: 15, fontWeight: 900,
            cursor: reportLoading ? 'wait' : 'pointer',
            opacity: reportLoading ? 0.7 : 1,
            boxShadow: `0 8px 24px ${activeType?.color || '#10b981'}40`,
            display: 'flex', alignItems: 'center', gap: 8,
          }}
        >
          {reportLoading ? <>⏳ Generating...</> : <>🚀 Generate Report</>}
        </motion.button>
      </motion.div>

      {/* ═══════════════ REPORT OUTPUT ═══════════════ */}
      <AnimatePresence>
        {hasReport && (
          <>
            {/* Date Range Banner */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: `linear-gradient(135deg, ${activeType?.color || '#10b981'}, ${activeType?.color || '#10b981'}bb)`,
                borderRadius: 18, padding: '16px 24px', marginBottom: 24,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
              }}
            >
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,.7)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>
                  {activeType?.label} — Report Period
                </div>
                <div style={{ fontSize: 16, fontWeight: 900, color: '#fff' }}>
                  {new Date(report.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  {' — '}
                  {new Date(report.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ padding: '8px 18px', background: 'rgba(255,255,255,.2)', borderRadius: 12, fontSize: 13, fontWeight: 800, color: '#fff', textTransform: 'capitalize' }}>
                  {activeType?.icon} {report.timeframe}
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={downloadPDF}
                  style={{
                    padding: '8px 20px', borderRadius: 12, border: '2px solid rgba(255,255,255,.4)',
                    background: 'rgba(255,255,255,.15)', backdropFilter: 'blur(8px)',
                    color: '#fff', fontSize: 13, fontWeight: 800,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                    transition: 'all .2s',
                  }}
                >
                  📥 Download PDF
                </motion.button>
              </div>
            </motion.div>

            {/* ── OVERVIEW SECTION ── (overall + class) */}
            {show('overview') && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 18, fontWeight: 900, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  🏫 Class Overview
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 14 }}>
                  {overviewCards.map((card, i) => <StatCard key={card.label} card={card} i={i} delay={0.05} />)}
                </div>
              </motion.div>
            )}

            {/* ── REWARDS SECTION ── (overall + class) */}
            {show('rewards') && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 18, fontWeight: 900, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  ⭐ Rewards & Achievements
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 14 }}>
                  {rewardsCards.map((card, i) => <StatCard key={card.label} card={card} i={i} delay={0.1} />)}
                </div>
              </motion.div>
            )}

            {/* ── ATTENDANCE SECTION ── */}
            {show('attendance') && (attendance.totalPresent > 0 || attendance.totalAbsent > 0) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                style={{
                  background: bg, border: `1px solid ${borderCol}`, borderRadius: 20,
                  padding: 24, marginBottom: 24,
                  boxShadow: D ? 'none' : '0 4px 20px rgba(0,0,0,0.03)',
                }}
              >
                <h2 style={{ fontSize: 18, fontWeight: 900, color: tc, margin: '0 0 20px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  ✋ Attendance Report
                </h2>

                {/* Big stat cards row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 14, marginBottom: 24 }}>
                  {[
                    { label: 'Present', value: attendance.totalPresent || 0, icon: '✅', color: '#10b981' },
                    { label: 'Absent', value: attendance.totalAbsent || 0, icon: '❌', color: '#ef4444' },
                    { label: 'Rate', value: `${attendance.rate || 0}%`, icon: '📊', color: attendance.rate >= 80 ? '#10b981' : attendance.rate >= 60 ? '#f59e0b' : '#ef4444' },
                    { label: 'Total Records', value: (attendance.totalPresent || 0) + (attendance.totalAbsent || 0), icon: '📋', color: '#6366f1' },
                  ].map((c, i) => (
                    <motion.div
                      key={c.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.15 + i * 0.06 }}
                      style={{
                        background: `${c.color}10`, border: `1px solid ${c.color}30`,
                        borderRadius: 16, padding: '18px 16px', textAlign: 'center',
                      }}
                    >
                      <div style={{ fontSize: 28, marginBottom: 6 }}>{c.icon}</div>
                      <div style={{ fontSize: 28, fontWeight: 900, color: c.color, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{c.value}</div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: sc, textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>{c.label}</div>
                    </motion.div>
                  ))}
                </div>

                {/* Visual bar */}
                <div style={{ marginBottom: 8, fontSize: 12, fontWeight: 700, color: sc }}>Present vs Absent Distribution</div>
                <div style={{ height: 20, background: cardBg, borderRadius: 10, overflow: 'hidden', border: `1px solid ${borderCol}`, display: 'flex' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${attendance.rate || 0}%` }} transition={{ duration: 1 }}
                    style={{ height: '100%', background: 'linear-gradient(90deg, #10b981, #34d399)' }} />
                  <motion.div initial={{ width: 0 }} animate={{ width: `${100 - (attendance.rate || 0)}%` }} transition={{ duration: 1 }}
                    style={{ height: '100%', background: 'linear-gradient(90deg, #ef4444, #f87171)' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#10b981' }}>Present {attendance.rate || 0}%</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#ef4444' }}>Absent {100 - (attendance.rate || 0)}%</span>
                </div>
              </motion.div>
            )}

            {/* Show message if no attendance data */}
            {show('attendance') && !attendance.totalPresent && !attendance.totalAbsent && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                style={{ textAlign: 'center', padding: '40px 24px', background: bg, border: `1px dashed ${borderCol}`, borderRadius: 20, marginBottom: 24 }}>
                <div style={{ fontSize: 40, marginBottom: 10 }}>📋</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: tc }}>No Attendance Data</div>
                <div style={{ fontSize: 13, color: sc, marginTop: 4 }}>No attendance records found for this time period.</div>
              </motion.div>
            )}

            {/* ── COGNITIVE SECTION ── */}
            {show('cognitive') && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                style={{
                  background: bg, border: `1px solid ${borderCol}`, borderRadius: 20,
                  padding: 24, marginBottom: 24,
                  boxShadow: D ? 'none' : '0 4px 20px rgba(0,0,0,0.03)',
                }}
              >
                <h2 style={{ fontSize: 18, fontWeight: 900, color: tc, margin: '0 0 6px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  🧠 Cognitive Skills Report
                </h2>
                <p style={{ fontSize: 13, color: sc, margin: '0 0 20px', fontWeight: 600 }}>
                  Average accuracy per cognitive domain across all students
                </p>

                {Object.values(cognitive).some(v => v > 0) ? (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                      {Object.entries(COG_COLORS).map(([key, meta], i) => {
                        const val = cognitive[key] || 0;
                        const status = val >= 80 ? 'Excellent' : val >= 60 ? 'Good' : val >= 40 ? 'Developing' : val > 0 ? 'Needs Focus' : 'No Data';
                        const statusColor = val >= 80 ? '#10b981' : val >= 60 ? '#3b82f6' : val >= 40 ? '#f59e0b' : '#ef4444';
                        return (
                          <div key={key}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                              <span style={{ fontSize: 14, fontWeight: 700, color: tc }}>{meta.label}</span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <span style={{ fontSize: 11, fontWeight: 800, color: statusColor, background: `${statusColor}15`, padding: '3px 10px', borderRadius: 8 }}>{status}</span>
                                <span style={{ fontSize: 16, fontWeight: 900, color: meta.color }}>{val}%</span>
                              </div>
                            </div>
                            <div style={{ height: 14, background: cardBg, borderRadius: 10, overflow: 'hidden', border: `1px solid ${borderCol}` }}>
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(val, 100)}%` }}
                                transition={{ duration: 0.8, delay: i * 0.1 }}
                                style={{ height: '100%', background: `linear-gradient(90deg, ${meta.color}, ${meta.color}88)`, borderRadius: 10 }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Summary insight */}
                    {(() => {
                      const entries = Object.entries(cognitive).filter(([, v]) => v > 0);
                      if (entries.length === 0) return null;
                      const best = entries.reduce((a, b) => b[1] > a[1] ? b : a);
                      const worst = entries.reduce((a, b) => b[1] < a[1] ? b : a);
                      return (
                        <div style={{ marginTop: 20, padding: 16, background: `${COG_COLORS[best[0]]?.color || '#6366f1'}10`, borderRadius: 14, border: `1px solid ${COG_COLORS[best[0]]?.color || '#6366f1'}20` }}>
                          <div style={{ fontSize: 13, fontWeight: 800, color: tc, marginBottom: 4 }}>💡 Cognitive Insight</div>
                          <div style={{ fontSize: 12, color: sc, lineHeight: 1.6 }}>
                            <strong style={{ color: '#10b981' }}>Strongest:</strong> {COG_COLORS[best[0]]?.label || best[0]} at {best[1]}%
                            {best[0] !== worst[0] && (
                              <> · <strong style={{ color: '#f59e0b' }}>Needs Improvement:</strong> {COG_COLORS[worst[0]]?.label || worst[0]} at {worst[1]}%</>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </>
                ) : (
                  <div style={{ textAlign: 'center', padding: '30px 0' }}>
                    <div style={{ fontSize: 36, marginBottom: 8 }}>🧠</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: sc }}>No cognitive skill data for this period</div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ── ASSIGNMENTS SECTION ── */}
            {show('assignments') && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 18, fontWeight: 900, color: tc, margin: '0 0 16px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  📝 Assignments & Resources Report
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 14 }}>
                  {assignmentCards.map((card, i) => <StatCard key={card.label} card={card} i={i} delay={0.2} />)}
                </div>

                {/* Completion rate visual */}
                {(assignments.assigned || 0) > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    style={{
                      marginTop: 20, background: bg, border: `1px solid ${borderCol}`,
                      borderRadius: 18, padding: 20,
                      boxShadow: D ? 'none' : '0 4px 16px rgba(0,0,0,0.03)',
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 800, color: sc, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>
                      Assignment Completion Progress
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{ flex: 1, height: 20, background: cardBg, borderRadius: 10, overflow: 'hidden', border: `1px solid ${borderCol}` }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${assignments.completionRate || 0}%` }}
                          transition={{ duration: 1 }}
                          style={{ height: '100%', background: 'linear-gradient(90deg, #3b82f6, #6366f1)', borderRadius: 10 }}
                        />
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 900, color: '#6366f1', minWidth: 50, textAlign: 'right' }}>
                        {assignments.completionRate || 0}%
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: sc, marginTop: 8, fontWeight: 600 }}>
                      {assignments.completed || 0} of {assignments.assigned || 0} assignments completed
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* ── STUDENT BREAKDOWN TABLE ── */}
            {show('students') && studentBreakdown.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                style={{
                  background: bg, border: `1px solid ${borderCol}`, borderRadius: 20,
                  padding: 24, marginBottom: 24, overflow: 'auto',
                  boxShadow: D ? 'none' : '0 4px 20px rgba(0,0,0,0.03)',
                }}
              >
                <h2 style={{ fontSize: 18, fontWeight: 900, color: tc, margin: '0 0 6px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  👩‍🎓 Individual Student Report
                </h2>
                <p style={{ fontSize: 13, color: sc, margin: '0 0 16px', fontWeight: 600 }}>
                  Per-student performance breakdown for this {report.timeframe} period
                </p>
                <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 6px' }}>
                  <thead>
                    <tr>
                      {['#', 'Student Name', 'Level', '⭐ Stars', '📚 Activities', '🏅 Badges'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '10px 14px', fontSize: 11, fontWeight: 800, color: sc, textTransform: 'uppercase', letterSpacing: 1, borderBottom: `1px solid ${borderCol}` }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {studentBreakdown.map((s, i) => (
                      <motion.tr
                        key={s._id || i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.25 + i * 0.03 }}
                        style={{ background: i % 2 === 0 ? 'transparent' : cardBg }}
                      >
                        <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 800, color: sc }}>{i + 1}</td>
                        <td style={{ padding: '12px 14px', fontSize: 14, fontWeight: 800, color: tc }}>{s.name}</td>
                        <td style={{ padding: '12px 14px' }}>
                          <span style={{ padding: '4px 12px', borderRadius: 8, fontSize: 12, fontWeight: 800, background: '#6366f118', color: '#6366f1' }}>
                            Lv. {s.level}
                          </span>
                        </td>
                        <td style={{ padding: '12px 14px', fontSize: 15, fontWeight: 900, color: '#f59e0b' }}>{s.starsEarned}</td>
                        <td style={{ padding: '12px 14px', fontSize: 14, fontWeight: 700, color: tc }}>{s.activitiesCompleted}</td>
                        <td style={{ padding: '12px 14px', fontSize: 14, fontWeight: 700, color: '#8b5cf6' }}>{s.badgesEarned}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>

                {/* Class totals row */}
                <div style={{
                  marginTop: 16, padding: '14px 18px', background: `${activeType?.color || '#6366f1'}10`,
                  borderRadius: 14, border: `1px solid ${activeType?.color || '#6366f1'}20`,
                  display: 'flex', gap: 24, flexWrap: 'wrap', fontSize: 13, fontWeight: 800, color: tc,
                }}>
                  <span>📊 Class Totals:</span>
                  <span>⭐ {studentBreakdown.reduce((a, s) => a + (s.starsEarned || 0), 0)} Stars</span>
                  <span>📚 {studentBreakdown.reduce((a, s) => a + (s.activitiesCompleted || 0), 0)} Activities</span>
                  <span>🏅 {studentBreakdown.reduce((a, s) => a + (s.badgesEarned || 0), 0)} Badges</span>
                </div>
              </motion.div>
            )}

            {/* Show message if no student data */}
            {show('students') && studentBreakdown.length === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                style={{ textAlign: 'center', padding: '40px 24px', background: bg, border: `1px dashed ${borderCol}`, borderRadius: 20, marginBottom: 24 }}>
                <div style={{ fontSize: 40, marginBottom: 10 }}>👩‍🎓</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: tc }}>No Student Data</div>
                <div style={{ fontSize: 13, color: sc, marginTop: 4 }}>No student records found for this time period.</div>
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>

      {/* ── Empty state (before generation) ── */}
      {!generated && !reportLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            textAlign: 'center', padding: '60px 24px',
            background: bg, border: `1px dashed ${borderCol}`, borderRadius: 24,
          }}
        >
          <div style={{ fontSize: 56, marginBottom: 16 }}>📊</div>
          <h3 style={{ fontSize: 20, fontWeight: 900, color: tc, margin: '0 0 8px' }}>Ready to Generate</h3>
          <p style={{ fontSize: 14, color: sc, margin: '0 0 4px' }}>
            1. Pick a <strong>report type</strong> above
          </p>
          <p style={{ fontSize: 14, color: sc, margin: '0 0 4px' }}>
            2. Select a <strong>timeframe</strong>
          </p>
          <p style={{ fontSize: 14, color: sc, margin: 0 }}>
            3. Hit <strong>Generate</strong> to create your report
          </p>
        </motion.div>
      )}
    </div>
  );
}
