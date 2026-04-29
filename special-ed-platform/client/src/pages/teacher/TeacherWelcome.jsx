import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getStudents, getAssignments, getDashboardAnalytics } from '../../services/teacherService';
import { useAuth } from '../../context/AuthContext.jsx';

function useStagger(count, delayMs = 90) {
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

export default function TeacherWelcome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const stagger = useStagger(9, 90);
  const greeting = getGreeting();
  const [ticker, setTicker] = useState(0);

  const { data: studentsRes, isLoading: bgS } = useQuery({ refetchInterval: 1000,  queryKey:['teacherStudents'], queryFn: getStudents });
  const { data: assignmentsRes, isLoading: bgA } = useQuery({ refetchInterval: 1000,  queryKey:['teacherAssignments'], queryFn: getAssignments });
  const { data: analyticsRes, isLoading: bgAn } = useQuery({ refetchInterval: 1000,  queryKey:['teacherDashAnalytics'], queryFn: getDashboardAnalytics });

  const students = studentsRes?.data?.students || [];
  const assignments = assignmentsRes?.data?.assignments || [];
  const aData = analyticsRes?.data || {};

  const totalStudents = aData.totalStudents || students.length;
  const activeToday = aData.activeToday || 0;
  const assignmentsDue = assignments.filter(a => !a.isCompleted).length;

  const perStudent = aData.students || [];
  const topStudentObj = [...perStudent].sort((a, b) => (b.avgAccuracy || 0) - (a.avgAccuracy || 0))[0];
  const classAvgAccuracy = aData.classAvgAccuracy || (perStudent.length ? Math.round(perStudent.reduce((s, p) => s + (p.avgAccuracy || 0), 0) / perStudent.length) : 0);
  
  const needsAttentionRaw = perStudent.filter(p => (p.avgAccuracy || 0) < 50).slice(0,2);
  const needAttention = needsAttentionRaw.length > 0 ? needsAttentionRaw.map((s) => ({
    name: s.name, 
    issue: (s.avgAccuracy || 0) < 50 ? "Needs more practice" : "No activity recently", 
    icon: (s.avgAccuracy || 0) < 50 ? "⚠️" : "😴", 
    color: (s.avgAccuracy || 0) < 50 ? "#ef4444" : "#f59e0b"
  })) : [{ name: "All Students", issue: "Everyone is doing great!", icon: "🌟", color: "#10b981" }];

  const recentActivity = (aData.recentFeed || []).slice(0,4).map(a => ({
    student: a.student || "Student",
    activity: a.activity || "Activity",
    accuracy: a.accuracy || 0,
    time: new Date(a.time || a.createdAt).toLocaleDateString(),
    stars: a.stars || 0     
  }));

  const weekMapping = [0,0,0,0,0,0,0];
  if (Array.isArray(aData.weeklyAccuracy)) {
    aData.weeklyAccuracy.forEach((v, i) => {
      weekMapping[i] = Math.round(v || 0);
    });
  }

  const data = {
    totalStudents, activeToday, assignmentsDue,
    classAvgAccuracy, topStudent: topStudentObj?.name || "N/A", topAccuracy: topStudentObj?.avgAccuracy || 0,
    needAttention, recentActivity, weeklyStats: weekMapping
  };

  const tickerItems = [`⚠️ Check on ${data.needAttention[0]?.name || 'students'}`, "📄 Upload worksheet due Friday", `🏆 ${data.topStudent} doing great today!`];
  useEffect(() => { const t = setInterval(() => setTicker(p => (p + 1) % tickerItems.length), 3000); return () => clearInterval(t); }, [tickerItems.length]);

  const onEnter = () => navigate('/teacher');

  if (bgS || bgA) return <div style={{ minHeight: "100vh", background: "#050511", display: "grid", placeItems: "center" }}><div style={{ color: "#6366f1", fontSize: 24 }}>📚 Loading Classroom...</div></div>;

  return (
    <div style={{ minHeight: "100vh", background: "#050511", position: "relative", overflow: "hidden", fontFamily: "'Sora', sans-serif" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(ellipse at 20% 20%, #312e8122 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, #4c1d9518 0%, transparent 50%), radial-gradient(ellipse at 50% 50%, #6366f114 0%, transparent 60%)`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg,#6366f1,#8b5cf6,#a78bfa,#8b5cf6,#6366f1)" }} />

      <div style={{ position: "relative", zIndex: 2, maxWidth: 1000, margin: "0 auto", padding: "28px 20px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 16 }}>
          <div style={{ animation: "fadeRight .6s ease" }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#6366f1", letterSpacing: 3, marginBottom: 6 }}>{greeting.icon} {greeting.text.toUpperCase()} · {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }).toUpperCase()}</div>
            <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(28px,4vw,48px)", color: "#fff", margin: "0 0 6px", letterSpacing: -0.5 }}>
              Ready to inspire, <span style={{ color: "#a78bfa" }}>{user?.name || 'Teacher'}?</span> 📚
            </h1>
            <p style={{ color: "#9ca3af", fontSize: 15, fontWeight: 600, margin: 0 }}>Your classroom is waiting. {data.activeToday} students are active right now.</p>
          </div>
          <div style={{ background: "rgba(99,102,241,.15)", border: "1px solid rgba(99,102,241,.3)", borderRadius: 18, padding: "14px 20px", animation: "fadeLeft .6s ease" }}>
            <div style={{ fontSize: 11, color: "#6366f1", fontWeight: 800, marginBottom: 6, letterSpacing: 1 }}>📢 LIVE UPDATES</div>
            <div style={{ fontSize: 13, color: "#fff", fontWeight: 700, animation: "fadeInText .4s ease" }} key={ticker}>{tickerItems[ticker]}</div>
          </div>
        </div>

        {/* Top stat cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
          {[
            { icon: "👨‍🎓", val: data.totalStudents, lbl: "Total Students", col: "#6366f1", sub: `${data.activeToday} active now` },
            { icon: "📌", val: data.assignmentsDue, lbl: "Assignments Due", col: "#8b5cf6", sub: "This week" },
            { icon: "📊", val: `${data.classAvgAccuracy}%`, lbl: "Class Avg Accuracy", col: "#10b981", sub: "+4% this week" },
            { icon: "⚡", val: data.activeToday, lbl: "Active Today", col: "#10b981", sub: "Students active" },
          ].map((s, i) => (
            <div key={i} style={{ background: s.urgent ? "rgba(239,68,68,.1)" : "rgba(255,255,255,.04)", border: `1px solid ${s.col}33`, borderRadius: 20, padding: "18px 16px", animation: stagger(i) ? `slideUp .4s ease ${i * .08}s both` : "none", transition: "all .25s" }}
              onMouseEnter={e => { e.currentTarget.style.background = s.col + "15"; e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 12px 32px ${s.col}22`; }}
              onMouseLeave={e => { e.currentTarget.style.background = s.urgent ? "rgba(239,68,68,.1)" : "rgba(255,255,255,.04)"; e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: s.col + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 10 }}>{s.icon}</div>
              <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 30, color: "#fff", lineHeight: 1, marginBottom: 4 }}>{s.val}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#9ca3af", marginBottom: 3 }}>{s.lbl}</div>
              <div style={{ fontSize: 11, color: s.col, fontWeight: 700 }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Middle row */}
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16, marginBottom: 16 }}>
          <div style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 22, padding: "22px", animation: stagger(4) ? "slideUp .5s ease .35s both" : "none" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, color: "#fff", margin: 0 }}>📈 Weekly Class Accuracy</h3>
              <span style={{ fontSize: 12, color: "#10b981", fontWeight: 800 }}>↑ Improving</span>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 100 }}>
              {data.weeklyStats.map((v, i) => (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
                  <div style={{ fontSize: 10, color: "#6b7280", fontWeight: 700 }}>{v}%</div>
                  <div style={{ width: "100%", background: `linear-gradient(180deg,#6366f1,#8b5cf6)`, borderRadius: "5px 5px 0 0", height: `${v}%`, transition: "height 1s ease", boxShadow: "0 0 8px rgba(99,102,241,.4)" }} />
                  <div style={{ fontSize: 9, color: "#6b7280" }}>{["M", "T", "W", "T", "F", "S", "S"][i]}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 22, padding: "22px", animation: stagger(5) ? "slideUp .5s ease .43s both" : "none" }}>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, color: "#fff", margin: "0 0 14px" }}>⚠️ Needs Attention</h3>
            {data.needAttention.map((n, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", background: n.color + "12", border: `1px solid ${n.color}30`, borderRadius: 14, marginBottom: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 12, background: n.color + "25", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{n.icon}</div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 14, color: "#fff" }}>{n.name}</div>
                  <div style={{ fontSize: 12, color: n.color }}>{n.issue}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent activity */}
        <div style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 22, padding: "22px", marginBottom: 20, animation: stagger(6) ? "slideUp .5s ease .5s both" : "none" }}>
          <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, color: "#fff", margin: "0 0 14px" }}>⚡ Recent Student Activity</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {data.recentActivity.map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", background: "rgba(255,255,255,.03)", borderRadius: 14, transition: "all .2s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(99,102,241,.08)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,.03)"; }}>
                <div style={{ width: 38, height: 38, borderRadius: 12, background: "rgba(99,102,241,.2)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, color: "#a78bfa", flexShrink: 0 }}>{a.student.split(" ")[0][0]}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 14, color: "#fff" }}>{a.student}</div>
                  <div style={{ fontSize: 12, color: "#9ca3af" }}>{a.activity}</div>
                </div>
                <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 13, fontWeight: 900, color: a.accuracy >= 80 ? "#10b981" : "#8b5cf6" }}>{a.accuracy}%</div>
                <div style={{ fontSize: 10, color: "#6b7280" }}>accuracy</div>
              </div>
              <div style={{ fontSize: 16 }}>{"⭐".repeat(a.stars || 0)}</div>
              <div style={{ fontSize: 11, color: "#6b7280", minWidth: 50, textAlign: "right" }}>{a.time}</div>
            </div>
          ))}
          {data.recentActivity.length === 0 && (
            <div style={{ textAlign: "center", padding: "20px", color: "#9ca3af", fontStyle: "italic" }}>No recent activity yet. Assign some tasks!</div>
          )}
        </div>
        </div>

        <button onClick={() => navigate('/teacher/dashboard')} style={{ width: "100%", padding: "18px", background: "linear-gradient(135deg,#6366f1,#8b5cf6,#a78bfa)", color: "#fff", border: "none", borderRadius: 20, fontSize: 19, fontWeight: 900, cursor: "pointer", fontFamily: "'Plus Jakarta Sans', sans-serif", boxShadow: "0 8px 40px rgba(99,102,241,.5)", transition: "all .3s", display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}
          onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 20px 60px rgba(99,102,241,.6)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 8px 40px rgba(99,102,241,.5)"; }}>
          📚 Enter Classroom Dashboard →
        </button>
      </div>

      <style>{`
        @keyframes fadeRight{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:translateX(0)}}
        @keyframes fadeLeft{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
        @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeInText{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
      `}</style>
    </div>
  );
}
