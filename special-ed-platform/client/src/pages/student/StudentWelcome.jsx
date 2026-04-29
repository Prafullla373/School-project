import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getGamification, getMyProgress, getAssignedActivities, getAssignedWorksheets } from '../../services/studentService';
import { useAuth } from '../../context/AuthContext.jsx';

/* ── Stagger helper ── */
function useStagger(count, delayMs = 130) {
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

export default function StudentWelcome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const [xpFill, setXpFill] = useState(0);
  const [showBurst, setShowBurst] = useState(false);
  const [counter, setCounter] = useState(0);
  const stagger = useStagger(6, 130);
  const greeting = getGreeting();

  const { data: gamificationRes, isLoading: bgLoading } = useQuery({ refetchInterval: 1000, 
    queryKey: ['gamification'],
    queryFn: getGamification
  });

  const { data: progressRes } = useQuery({ refetchInterval: 1000, 
    queryKey: ['myProgress'],
    queryFn: getMyProgress
  });

  const { data: actRes, isLoading: actLoading } = useQuery({ refetchInterval: 1000, 
    queryKey: ['assignedActivities'],
    queryFn: getAssignedActivities
  });

  const { data: workRes, isLoading: workLoading } = useQuery({ refetchInterval: 1000, 
    queryKey: ['assignedWorksheets'],
    queryFn: getAssignedWorksheets
  });

  const gData = gamificationRes?.data || { totalStars: 0, totalBadges: 0, currentLevel: 1, level: { name: 'Beginner', maxStars: 100 } };
  const pData = progressRes?.data?.progress || [];
  
  const activities = actRes?.data?.assignments || [];
  const worksheets = workRes?.data?.worksheets || [];

  const completedToday = pData.filter(p => new Date(p.sessionDate).toDateString() === new Date().toDateString()).length;

  const dynamicTasks = activities.map(a => ({
    icon: a.activityId?.thumbnailUrl ? "🖼️" : "🎮",
    name: a.activityId?.title || "Activity",
    skill: a.activityId?.cognitiveSkill || "General",
    stars: 0,
    done: a.isCompleted,
    color: "#a855f7"
  })).concat(worksheets.map(w => ({
    icon: "📄",
    name: w.title || "Worksheet",
    skill: w.subject || "General",
    stars: 0,
    done: !!w.isCompleted,
    color: "#10b981"
  })));

  const maxVisibleTasks = 6;
  const mockData = {
    level: gData.currentLevel, levelName: gData.level.name, stars: gData.totalStars, 
    worksheetsCompleted: gData.worksheetsCompleted || 0, nextLevel: gData.level.maxWorksheets || 15,
    streak: gData.streakDays || 0, badges: gData.totalBadges, todayActivities: dynamicTasks.length, completedToday,
    recentBadge: "First Step",
    todayTasks: dynamicTasks.length > 0 ? dynamicTasks : [
      { icon: "🎉", name: "Welcome!", skill: "Platform", stars: 0, done: true, color: "#f59e0b" }
    ],
  };
  const visibleTasks = mockData.todayTasks.slice(0, maxVisibleTasks);
  const remainingTasks = Math.max(0, mockData.todayTasks.length - maxVisibleTasks);

  useEffect(() => {
    const target = mockData.worksheetsCompleted;
    const step = Math.max(1, Math.ceil(target / 60));
    const t = setInterval(() => {
      setCounter(p => { if (p + step >= target) { clearInterval(t); return target; } return p + step; });
    }, 25);
    return () => clearInterval(t);
  }, [mockData.worksheetsCompleted]);

  useEffect(() => {
    setTimeout(() => {
      setXpFill(Math.min(100, (mockData.worksheetsCompleted / mockData.nextLevel) * 100));
      setTimeout(() => setShowBurst(true), 800);
    }, 600);
  }, [mockData.worksheetsCompleted, mockData.nextLevel]);

  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext("2d"); let id;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener("resize", resize);

    const stars = Array.from({ length: 120 }, () => ({
      x: Math.random(), y: Math.random(), r: 0.5 + Math.random() * 2,
      alpha: 0.3 + Math.random() * 0.7, twinkle: Math.random() * Math.PI * 2, ts: 0.02 + Math.random() * 0.04,
    }));
    const meteors = Array.from({ length: 3 }, () => ({
      x: Math.random(), y: 0, vx: -0.003, vy: 0.004, len: 0.12, active: false, timer: Math.random() * 200,
    }));

    const draw = () => {
      c.width = c.offsetWidth;
      const W = c.width, H = c.height;
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#0a0015"); bg.addColorStop(0.5, "#0d0628"); bg.addColorStop(1, "#05091a");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      [[0.2, 0.3, 200, "#7c3aed"], [0.8, 0.7, 160, "#ec4899"], [0.5, 0.5, 120, "#3b82f6"]].forEach(([rx, ry, r, col]) => {
        const g = ctx.createRadialGradient(rx * W, ry * H, 0, rx * W, ry * H, r);
        g.addColorStop(0, col + "22"); g.addColorStop(1, "transparent");
        ctx.beginPath(); ctx.arc(rx * W, ry * H, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      });

      stars.forEach(s => {
        s.twinkle += s.ts;
        const a = s.alpha * (0.5 + 0.5 * Math.sin(s.twinkle));
        ctx.globalAlpha = a; ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2); ctx.fill();
      });

      meteors.forEach(m => {
        if (!m.active) { m.timer--; if (m.timer <= 0) { m.active = true; m.x = 1.1; m.y = Math.random() * 0.5; m.timer = 300 + Math.random() * 400; } return; }
        m.x += m.vx; m.y += m.vy;
        if (m.x < -m.len || m.y > 1) { m.active = false; }
        const g2 = ctx.createLinearGradient(m.x * W, m.y * H, (m.x + m.len) * W, (m.y - m.len * 0.5) * H);
        g2.addColorStop(0, "transparent"); g2.addColorStop(1, "rgba(255,255,255,.8)");
        ctx.globalAlpha = 1; ctx.strokeStyle = g2; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(m.x * W, m.y * H); ctx.lineTo((m.x + m.len) * W, (m.y - m.len * 0.5) * H); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(id); window.removeEventListener("resize", resize); };
  }, []);

  const onEnter = () => navigate('/student');

  if (bgLoading || actLoading || workLoading) return <div style={{ minHeight: "100vh", background: "#05091a", display: "grid", placeItems: "center" }}><div style={{ color: "#fff", fontSize: 24 }}>✨ Loading your world...</div></div>;

  return (
    <div style={{ minHeight: "100vh", background: "#05091a", position: "relative", overflow: "hidden", fontFamily: "'Nunito', sans-serif", display: "flex", flexDirection: "column" }}>
      <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 0 }} />

      {["⭐", "🌟", "✨", "💫", "🎮", "🧩", "🎨", "🏆", "🎯", "🌈"].map((e, i) => (
        <div key={i} style={{ position: "absolute", fontSize: 18 + (i % 3) * 6, left: `${5 + i * 9}%`, top: `${10 + (i % 4) * 18}%`, animation: `float${i % 3} ${3 + i * 0.4}s ease-in-out infinite`, opacity: 0.6, zIndex: 1, pointerEvents: "none", filter: "drop-shadow(0 0 8px rgba(168,85,247,.5))" }}>{e}</div>
      ))}

      <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: "20px" }}>
        <div style={{ textAlign: "center", marginBottom: 24, animation: "zoomIn .6s cubic-bezier(.34,1.56,.64,1)" }}>
          <div style={{ fontSize: 90, animation: "mascotFloat 3s ease-in-out infinite", filter: "drop-shadow(0 0 30px rgba(168,85,247,.6))", marginBottom: 8 }}>🦄</div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(168,85,247,.2)", border: "1px solid rgba(168,85,247,.4)", borderRadius: 50, padding: "6px 18px", marginBottom: 12 }}>
            <span style={{ fontSize: 16 }}>{greeting.icon}</span>
            <span style={{ fontSize: 13, fontWeight: 800, color: "#c4b5fd", letterSpacing: 1 }}>{greeting.text.toUpperCase()}</span>
          </div>
          <h1 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "clamp(32px,5vw,58px)", color: "#fff", margin: "0 0 8px", textShadow: "0 0 40px rgba(168,85,247,.8), 0 4px 20px rgba(0,0,0,.4)" }}>
            Hey {user?.name || 'Student'}! 🌟
          </h1>
          <p style={{ color: "rgba(255,255,255,.75)", fontSize: 17, fontWeight: 700, margin: 0 }}>Ready for today&apos;s learning adventure?</p>
        </div>

        <div style={{ background: "rgba(255,255,255,.06)", backdropFilter: "blur(24px)", border: "1px solid rgba(255,255,255,.12)", borderRadius: 32, padding: "32px", width: "100%", maxWidth: 780, boxShadow: "0 32px 80px rgba(0,0,0,.4)" }}>
          <div style={{ display: "flex", gap: 20, marginBottom: 28, flexWrap: "wrap" }}>
            <div style={{ flex: "0 0 auto", background: "linear-gradient(135deg,#7c3aed,#a855f7)", borderRadius: 22, padding: "20px 24px", minWidth: 160, boxShadow: "0 8px 32px rgba(124,58,237,.5)", animation: stagger(0) ? "slideUp .5s ease both" : "none" }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,.7)", letterSpacing: 2, marginBottom: 4 }}>CURRENT LEVEL</div>
              <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 42, color: "#fff", lineHeight: 1 }}>Lv.{mockData.level}</div>
              <div style={{ fontSize: 14, color: "#e9d5ff", fontWeight: 700, marginTop: 4 }}>{mockData.levelName}</div>
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 32, filter: "drop-shadow(0 0 12px #34d399)" }}>📄</span>
                  <div>
                    <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 36, color: "#34d399", lineHeight: 1 }}>{counter}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontWeight: 700 }}>WORKSHEETS DONE</div>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 13, color: "rgba(255,255,255,.6)", fontWeight: 700 }}>{Math.max(0, mockData.nextLevel - mockData.worksheetsCompleted)} to Level {mockData.level + 1}</div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,.4)" }}>{mockData.worksheetsCompleted} / {mockData.nextLevel} 📄</div>
                </div>
              </div>
              <div style={{ background: "rgba(255,255,255,.1)", borderRadius: 99, height: 14, overflow: "hidden", position: "relative" }}>
                <div style={{ height: "100%", width: `${xpFill}%`, background: "linear-gradient(90deg,#7c3aed,#a855f7,#ec4899)", borderRadius: 99, transition: "width 1.4s cubic-bezier(.34,1.2,.64,1)", boxShadow: "0 0 20px rgba(168,85,247,.8)" }} />
                {showBurst && <div style={{ position: "absolute", right: `${100 - xpFill}%`, top: -4, fontSize: 18, animation: "starBurst .5s ease" }}>✨</div>}
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
                {[["⭐", `${mockData.stars} Total Stars`, "#facc15"], ["🔥", `${mockData.streak} Day Streak`, "#f59e0b"], ["🏅", `${mockData.badges} Badges`, "#10b981"], ["📅", `${mockData.completedToday}/${mockData.todayActivities} Today`, "#3b82f6"]].map(([ico, lbl, col], i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, background: col + "22", border: `1px solid ${col}44`, borderRadius: 12, padding: "6px 12px", animation: stagger(i + 1) ? `slideUp .4s ease ${i * .1}s both` : "none" }}>
                    <span style={{ fontSize: 16 }}>{ico}</span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: "#fff" }}>{lbl}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 18, color: "#e9d5ff", margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
              📅 Today&apos;s Missions
              <span style={{ fontSize: 11, background: "rgba(168,85,247,.3)", borderRadius: 50, padding: "3px 10px", color: "#c4b5fd", fontFamily: "'Nunito', sans-serif", fontWeight: 800 }}>{mockData.completedToday}/{mockData.todayActivities} done</span>
            </h3>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {visibleTasks.map((t, i) => (
                <div key={i} style={{ flex: "1 1 180px", background: t.done ? "rgba(16,185,129,.15)" : "rgba(255,255,255,.06)", border: `1px solid ${t.done ? "#10b981" : "rgba(255,255,255,.1)"}`, borderRadius: 18, padding: "16px", display: "flex", alignItems: "center", gap: 12, animation: stagger(i + 3) ? `slideUp .4s ease ${i * .1}s both` : "none", transition: "all .2s", cursor: "pointer" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 12px 32px ${t.color}33`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ width: 44, height: 44, borderRadius: 14, background: t.color + "25", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{t.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "#fff", marginBottom: 2 }}>{t.name}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,.5)" }}>{t.skill} · {"⭐".repeat(t.stars)}</div>
                  </div>
                  <div style={{ fontSize: 18 }}>{t.done ? "✅" : "▶"}</div>
                </div>
              ))}
              {remainingTasks > 0 && (
                <div style={{ flex: "1 1 180px", background: "rgba(124,58,237,.16)", border: "1px dashed rgba(196,181,253,.6)", borderRadius: 18, padding: "16px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, color: "#ddd6fe", fontWeight: 900 }}>
                  <span style={{ fontSize: 22 }}>+</span>
                  <span>{remainingTasks} more</span>
                </div>
              )}
            </div>
          </div>

          <div style={{ background: "linear-gradient(135deg,rgba(251,191,36,.15),rgba(245,158,11,.08))", border: "1px solid rgba(251,191,36,.3)", borderRadius: 18, padding: "14px 20px", display: "flex", alignItems: "center", gap: 14, marginBottom: 24, animation: stagger(5) ? "slideUp .5s ease .6s both" : "none" }}>
            <div style={{ fontSize: 32 }}>🏆</div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#fbbf24", letterSpacing: 1 }}>LATEST ACHIEVEMENT</div>
              <div style={{ fontSize: 16, fontWeight: 900, color: "#fff" }}>{mockData.recentBadge} unlocked!</div>
            </div>
            <div style={{ marginLeft: "auto", fontSize: 24, animation: "mascotFloat 2s ease-in-out infinite" }}>✨</div>
          </div>

          <button onClick={() => navigate('/student/dashboard')} style={{ width: "100%", padding: "18px", background: "linear-gradient(135deg,#7c3aed,#a855f7,#ec4899)", color: "#fff", border: "none", borderRadius: 20, fontSize: 20, fontWeight: 900, cursor: "pointer", fontFamily: "'Fredoka One', cursive", boxShadow: "0 8px 40px rgba(124,58,237,.6)", transition: "all .3s ease", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, letterSpacing: .5 }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px) scale(1.02)"; e.currentTarget.style.boxShadow = "0 20px 60px rgba(124,58,237,.7)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 8px 40px rgba(124,58,237,.6)"; }}>
            🚀 Start Learning Now!
          </button>
        </div>
      </div>

      <style>{`
        @keyframes float0{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-18px) rotate(5deg)}}
        @keyframes float1{0%,100%{transform:translateY(0) rotate(3deg)}50%{transform:translateY(-14px) rotate(-3deg)}}
        @keyframes float2{0%,100%{transform:translateY(0)}50%{transform:translateY(-22px)}}
        @keyframes mascotFloat{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-16px) rotate(3deg)}}
        @keyframes zoomIn{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:scale(1)}}
        @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes starBurst{0%{opacity:0;transform:scale(0)}50%{transform:scale(1.5)}100%{opacity:1;transform:scale(1)}}
      `}</style>
    </div>
  );
}
