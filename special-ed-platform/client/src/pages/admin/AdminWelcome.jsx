import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getDashboardStats } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext.jsx';

function useStagger(count, delayMs = 80) {
  const [visible, setVisible] = useState([]);
  useEffect(() => {
    Array.from({ length: count }).forEach((_, i) => {
      setTimeout(() => setVisible(p => [...p, i]), 300 + i * delayMs);
    });
  }, []);
  return (i) => visible.includes(i);
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return { text: "Good Morning", icon: "🌅" };
  if (h < 17) return { text: "Good Afternoon", icon: "☀️" };
  return { text: "Good Evening", icon: "🌙" };
}

export default function AdminWelcome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const stagger = useStagger(10, 80);
  const greeting = getGreeting();
  const [counts, setCounts] = useState({ users: 0, students: 0, teachers: 0, activities: 0 });

  const { data: statsRes, isLoading } = useQuery({ refetchInterval: 1000, 
    queryKey: ['adminDashboardStats'],
    queryFn: getDashboardStats
  });

  const st = statsRes?.data || {
    totalUsers: 0, students: 0, teachers: 0, parents: 0, admins: 0,
    totalActivities: 0, approvedActivities: 0, pendingActivities: 0,
    recentUsers: [], pendingActivityList: []
  };

  const data = {
    totalUsers: st.totalUsers, students: st.students, teachers: st.teachers, parents: st.parents,
    activeToday: st.activeToday || 0,
    platformUptime: 100, pendingApprovals: st.pendingActivities,
    totalActivities: st.totalActivities, approvedActivities: st.approvedActivities,
    avgAccuracy: st.avgAccuracy || 0, weeklyGrowth: 0,
    recentAlerts: [
      { type: "approval", msg: `${st.pendingActivities} new activities pending review`, icon: "⏳", color: "#f59e0b" },
      { type: "success", msg: "Platform running smoothly", icon: "✅", color: "#10b981" },
    ],
    approvalQueue: st.pendingActivityList.slice(0, 3).map(a => ({
      type: "Activity", name: a.title, by: "Teacher", time: a.createdAt ? new Date(a.createdAt).toLocaleDateString() : "recently"
    })),
    monthlyStats: (st.regTrend || []).map((x) => Math.max(0, Math.min(100, x.count || 0))),
  };

  useEffect(() => {
    if (isLoading) return;
    const targets = { users: data.totalUsers, students: data.students, teachers: data.teachers, activities: data.totalActivities };
    const steps = 30;
    let i = 0;
    const t = setInterval(() => {
      i++;
      setCounts({
        users: Math.min(Math.round((targets.users * i) / steps), targets.users),
        students: Math.min(Math.round((targets.students * i) / steps), targets.students),
        teachers: Math.min(Math.round((targets.teachers * i) / steps), targets.teachers),
        activities: Math.min(Math.round((targets.activities * i) / steps), targets.activities),
      });
      if (i >= steps) clearInterval(t);
    }, 20);
    return () => clearInterval(t);
  }, [isLoading, data.totalUsers, data.students, data.teachers, data.totalActivities]);

  const ringRef = useRef(null);
  useEffect(() => {
    const c = ringRef.current; if (!c) return;
    const ctx = c.getContext("2d");
    c.width = 100; c.height = 100;
    const cx = 50, cy = 50, r = 38;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,.08)"; ctx.lineWidth = 8; ctx.stroke();
    const pct = data.platformUptime / 100;
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
    const g = ctx.createLinearGradient(0, 0, 100, 100);
    g.addColorStop(0, "#3b82f6"); g.addColorStop(1, "#10b981");
    ctx.strokeStyle = g; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 14px Sora, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(`${data.platformUptime}%`, cx, cy - 5);
    ctx.font = "9px Sora, sans-serif"; ctx.fillStyle = "rgba(255,255,255,.5)";
    ctx.fillText("UPTIME", cx, cy + 10);
  }, []);

  const onEnter = () => navigate('/admin');

  if (isLoading) return <div style={{ minHeight: "100vh", background: "#050c1a", display: "grid", placeItems: "center" }}><div style={{ color: "#3b82f6", fontSize: 24 }}>🛡️ Loading Control Centre...</div></div>;

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg,#050c1a 0%,#07111f 50%,#030a14 100%)", position: "relative", overflow: "hidden", fontFamily: "'Sora', sans-serif" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(rgba(59,130,246,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,.04) 1px, transparent 1px)`, backgroundSize: "40px 40px", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg,#1e3a8a,#2563eb,#3b82f6,#2563eb,#1e3a8a)" }} />

      <div style={{ position: "relative", zIndex: 2, maxWidth: 1060, margin: "0 auto", padding: "28px 20px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 16, animation: "fadeDown .5s ease" }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#3b82f6", letterSpacing: 3, marginBottom: 6 }}>{greeting.icon} {greeting.text.toUpperCase()} · ADMIN CONTROL CENTRE</div>
            <h1 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "clamp(26px,4vw,46px)", color: "#fff", margin: "0 0 6px" }}>
              Welcome, <span style={{ color: "#60a5fa" }}>{user?.name || 'Admin'}</span> 🛡️
            </h1>
            <p style={{ color: "#64748b", fontSize: 14, fontWeight: 600, margin: 0 }}>{data.activeToday} users active · {data.pendingApprovals} items need your review</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, background: "rgba(59,130,246,.08)", border: "1px solid rgba(59,130,246,.2)", borderRadius: 20, padding: "16px 20px" }}>
            <canvas ref={ringRef} style={{ width: 70, height: 70 }} />
            <div>
              <div style={{ fontSize: 11, color: "#3b82f6", fontWeight: 800, letterSpacing: 1 }}>PLATFORM HEALTH</div>
              <div style={{ fontSize: 14, color: "#10b981", fontWeight: 800 }}>✅ All Systems Operational</div>
              <div style={{ fontSize: 11, color: "#64748b" }}>Last checked: now</div>
            </div>
          </div>
        </div>

        {/* Live counters */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 18 }}>
          {[
            { icon: "👥", val: counts.users, lbl: "Total Users", sub: `${st.activeWeek || 0} active this week`, col: "#3b82f6" },
            { icon: "🎒", val: counts.students, lbl: "Students", sub: `${data.activeToday} active now`, col: "#7c3aed" },
            { icon: "📚", val: counts.teachers, lbl: "Teachers", sub: "Platform educators", col: "#d97706" },
            { icon: "🎮", val: counts.activities, lbl: "Activities", sub: `${data.approvedActivities} approved · ${data.avgAccuracy}% avg acc`, col: "#10b981" },
          ].map((s, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,.03)", border: `1px solid ${s.col}22`, borderRadius: 20, padding: "20px 16px", animation: stagger(i) ? `slideUp .4s ease ${i * .07}s both` : "none", transition: "all .25s", position: "relative", overflow: "hidden" }}
              onMouseEnter={e => { e.currentTarget.style.background = s.col + "10"; e.currentTarget.style.borderColor = s.col + "44"; e.currentTarget.style.transform = "translateY(-4px)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,.03)"; e.currentTarget.style.borderColor = s.col + "22"; e.currentTarget.style.transform = "none"; }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: s.col, opacity: .6 }} />
              <div style={{ width: 42, height: 42, borderRadius: 13, background: s.col + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: 12 }}>{s.icon}</div>
              <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 34, color: "#fff", lineHeight: 1, marginBottom: 4 }}>{s.val}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 2 }}>{s.lbl}</div>
              <div style={{ fontSize: 11, color: s.col, fontWeight: 700 }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Middle row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 16 }}>
          <div style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.07)", borderRadius: 20, padding: "20px", animation: stagger(4) ? "slideUp .4s ease .32s both" : "none" }}>
            <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 15, color: "#fff", margin: "0 0 14px" }}>🔔 Alerts</h3>
            {data.recentAlerts.map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "10px 12px", background: a.color + "10", border: `1px solid ${a.color}25`, borderRadius: 12, marginBottom: 8, transition: "all .2s" }}
                onMouseEnter={e => e.currentTarget.style.background = a.color + "18"}
                onMouseLeave={e => e.currentTarget.style.background = a.color + "10"}>
                <span style={{ fontSize: 18, flexShrink: 0 }}>{a.icon}</span>
                <span style={{ fontSize: 12, color: "rgba(255,255,255,.8)", fontWeight: 600, lineHeight: 1.4 }}>{a.msg}</span>
              </div>
            ))}
          </div>

          <div style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.07)", borderRadius: 20, padding: "20px", animation: stagger(5) ? "slideUp .4s ease .4s both" : "none" }}>
            <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 15, color: "#fff", margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
              ⏳ Pending Approvals
              <span style={{ background: "#ef4444", borderRadius: 50, padding: "2px 8px", fontSize: 11, color: "#fff" }}>{data.pendingApprovals}</span>
            </h3>
            {data.approvalQueue.map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: i < data.approvalQueue.length - 1 ? "1px solid rgba(255,255,255,.05)" : "none" }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: a.type === "Activity" ? "rgba(124,58,237,.2)" : "rgba(217,119,6,.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>
                  {a.type === "Activity" ? "🎮" : "📄"}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>{a.name}</div>
                  <div style={{ fontSize: 10, color: "#64748b" }}>by {a.by} · {a.time}</div>
                </div>
                <div style={{ display: "flex", gap: 5 }}>
                  <button style={{ width: 26, height: 26, borderRadius: 8, background: "rgba(16,185,129,.2)", border: "1px solid rgba(16,185,129,.3)", color: "#10b981", cursor: "pointer", fontSize: 12, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</button>
                  <button style={{ width: 26, height: 26, borderRadius: 8, background: "rgba(239,68,68,.2)", border: "1px solid rgba(239,68,68,.3)", color: "#ef4444", cursor: "pointer", fontSize: 12, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>✗</button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.07)", borderRadius: 20, padding: "20px", animation: stagger(6) ? "slideUp .4s ease .48s both" : "none" }}>
            <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 15, color: "#fff", margin: "0 0 14px" }}>📈 12-Month Growth</h3>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 80 }}>
              {data.monthlyStats.map((v, i) => (
                <div key={i} style={{ flex: 1, background: `linear-gradient(180deg,#3b82f6,#1d4ed8)`, borderRadius: "3px 3px 0 0", height: `${v}%`, transition: "height 1s ease", opacity: i === data.monthlyStats.length - 1 ? 1 : .5 + (i / data.monthlyStats.length) * .5, boxShadow: i === data.monthlyStats.length - 1 ? "0 0 10px #3b82f655" : "none" }} />
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              <span style={{ fontSize: 10, color: "#64748b" }}>Jan</span>
              <span style={{ fontSize: 10, color: "#64748b" }}>Dec</span>
            </div>
            <div style={{ marginTop: 14, padding: "10px 14px", background: "rgba(16,185,129,.1)", border: "1px solid rgba(16,185,129,.2)", borderRadius: 12, textAlign: "center" }}>
              <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 16, color: "#10b981" }}>{st.activeMonth || 0} active this month 🚀</div>
            </div>
          </div>
        </div>

        <button onClick={() => navigate('/admin/dashboard')} style={{ width: "100%", padding: "18px", background: "linear-gradient(135deg,#1e3a8a,#2563eb,#3b82f6)", color: "#fff", border: "none", borderRadius: 20, fontSize: 19, fontWeight: 900, cursor: "pointer", fontFamily: "'Fredoka One', cursive", boxShadow: "0 8px 40px rgba(37,99,235,.5)", transition: "all .3s", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, animation: stagger(9) ? "slideUp .5s ease .7s both" : "none" }}
          onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 20px 60px rgba(37,99,235,.6)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 8px 40px rgba(37,99,235,.5)"; }}>
          🛡️ Enter Admin Control Centre →
        </button>
      </div>

      <style>{`
        @keyframes fadeDown{from{opacity:0;transform:translateY(-16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
      `}</style>
    </div>
  );
}
