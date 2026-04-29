import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getChildProfile, getChildProgress } from '../../services/parentService';
import { useAuth } from '../../context/AuthContext.jsx';

function useStagger(count, delayMs = 100) {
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

export default function ParentWelcome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [petalAnim, setPetalAnim] = useState(false);
  const stagger = useStagger(8, 100);
  const greeting = getGreeting();

  const { data: profileRes, isLoading: pL } = useQuery({ queryKey:['childProfile'], queryFn: getChildProfile, refetchInterval: 1000 });
  const { data: progressRes, isLoading: pR } = useQuery({ queryKey:['childProgress'], queryFn: getChildProgress, refetchInterval: 1000 });

  const cProf = profileRes?.data?.student || {};
  const cProg = progressRes?.data?.progress || [];

  const completedToday = cProg.filter(p => new Date(p.sessionDate).toDateString() === new Date().toDateString()).length;
  const recentFeedback = profileRes?.data?.recentFeedback || {};

  const child = {
    name: cProf.userId?.name || "Your Child", age: cProf.age || 8, grade: cProf.standard || "Class 3", diagnosis: cProf.diagnosis?.[0] || "None",
    level: cProf.currentLevel || 1, levelName: "Explorer 🌟", stars: cProf.totalStars || 0, streak: cProf.streakDays || 0,
    lastActive: cProg.length ? new Date(cProg[0].sessionDate).toLocaleDateString() : "Never", accuracy: cProg.length ? cProg[0].accuracy : 0, weeklyImprovement: 0,
    cognitiveSkills: (() => {
      if (!cProg.length) return [
        { label: "Memory", pct: 0, color: "#059669" }, { label: "Language", pct: 0, color: "#0ea5e9" },
        { label: "Reasoning", pct: 0, color: "#7c3aed" }, { label: "Motor", pct: 0, color: "#f59e0b" }
      ];
      const skillsMap = {};
      cProg.forEach(p => {
        if (!p.cognitiveSkillPracticed) return;
        if (!skillsMap[p.cognitiveSkillPracticed]) skillsMap[p.cognitiveSkillPracticed] = { sum: 0, count: 0 };
        skillsMap[p.cognitiveSkillPracticed].sum += (p.accuracy || 0);
        skillsMap[p.cognitiveSkillPracticed].count += 1;
      });
      const colors = ["#059669", "#0ea5e9", "#7c3aed", "#f59e0b", "#ec4899", "#ef4444"];
      const skills = Object.keys(skillsMap).map((skill, i) => ({
        label: skill,
        pct: Math.round(skillsMap[skill].sum / skillsMap[skill].count),
        color: colors[i % colors.length]
      }));
      return skills.length > 0 ? skills.slice(0, 4) : [
        { label: "General", pct: cProg[0]?.accuracy || 0, color: "#0ea5e9" }
      ];
    })(),
    recentFeedback: {
      teacher: recentFeedback.teacher?.name || "Ms. Priya", text: recentFeedback.text || `${cProf.userId?.name || 'Your child'} is doing great on the platform!`,
      type: "positive", date: recentFeedback.createdAt ? new Date(recentFeedback.createdAt).toLocaleDateString() : "Recently",
    },
    thisWeek: { completed: cProg.length, stars: cProg.reduce((sum, p) => sum + (p.starsEarned || 0), 0), badges: cProf.totalBadges || 0, bestActivity: cProg[0]?.activityId?.title || "Memory Game" },
  };

  useEffect(() => { setTimeout(() => setPetalAnim(true), 400); }, []);

  const onEnter = () => navigate('/parent');

  if (pL || pR) return <div style={{ minHeight: "100vh", background: "#1e1b4b", display: "grid", placeItems: "center" }}><div style={{ color: "#d8b4fe", fontSize: 24 }}>✨ Gathering insights...</div></div>;

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg, #1e1b4b 0%, #312e81 30%, #4c1d95 60%, #6d28d9 100%)", position: "relative", overflow: "hidden", fontFamily: "'Nunito', sans-serif" }}>
      {[["-10%", "-5%", 400, "#8b5cf6"], ["85%", "60%", 300, "#a855f7"], ["30%", "85%", 250, "#c084fc"], ["70%", "15%", 200, "#d8b4fe"]].map(([l, t, s, c], i) => (
        <div key={i} style={{ position: "absolute", left: l, top: t, width: s, height: s, borderRadius: "50%", background: `radial-gradient(circle, ${c}18, transparent 70%)`, animation: `breathe ${5 + i}s ease-in-out infinite`, pointerEvents: "none" }} />
      ))}
      {["✨", "💫", "🌟", "⭐", "🌙", "☁️", "🎈", "🪁"].map((e, i) => (
        <div key={i} style={{ position: "absolute", fontSize: 20 + (i % 3) * 8, left: `${8 + i * 11}%`, top: `${8 + (i % 4) * 20}%`, animation: `leafFloat ${4 + i * 0.5}s ease-in-out ${i * 0.3}s infinite`, opacity: 0.4, pointerEvents: "none", zIndex: 1 }}>{e}</div>
      ))}

      <div style={{ position: "relative", zIndex: 2, maxWidth: 860, margin: "0 auto", padding: "32px 20px" }}>
        <div style={{ textAlign: "center", marginBottom: 28, animation: "fadeDown .6s ease" }}>
          <div style={{ fontSize: 72, animation: "bounceIn .7s cubic-bezier(.34,1.56,.64,1)", filter: "drop-shadow(0 0 20px rgba(168,85,247,.5))" }}>✨</div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,.15)", borderRadius: 50, padding: "6px 18px", marginBottom: 10, marginTop: 6 }}>
            <span>{greeting.icon}</span>
            <span style={{ fontSize: 12, fontWeight: 800, color: "rgba(255,255,255,.9)", letterSpacing: 1 }}>{greeting.text.toUpperCase()}</span>
          </div>
          <h1 style={{ fontFamily: "'Fredoka One', cursive", fontSize: "clamp(28px,4.5vw,50px)", color: "#fff", margin: "0 0 8px", textShadow: "0 4px 24px rgba(0,0,0,.3)" }}>Welcome, {user?.name || 'Parent'}! 💜</h1>
          <p style={{ color: "rgba(255,255,255,.8)", fontSize: 16, fontWeight: 700 }}>See how {child.name} is learning today 💫</p>
        </div>

        {/* Child profile card */}
        <div style={{ background: "rgba(255,255,255,.12)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,.25)", borderRadius: 28, padding: "28px", marginBottom: 20, animation: stagger(0) ? "slideUp .5s ease both" : "none" }}>
          <div style={{ display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" }}>
            <div style={{ flexShrink: 0, textAlign: "center" }}>
              <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg,#8b5cf6,#c084fc)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, boxShadow: "0 8px 32px rgba(139,92,246,.5)", border: "3px solid rgba(255,255,255,.4)", marginBottom: 8 }}>😊</div>
              <div style={{ background: "linear-gradient(135deg,#f59e0b,#fbbf24)", borderRadius: 10, padding: "4px 12px", display: "inline-block" }}>
                <div style={{ fontSize: 11, fontWeight: 900, color: "#fff" }}>Lv.{child.level} {child.levelName}</div>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 180 }}>
              <h2 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 26, color: "#fff", margin: "0 0 4px" }}>{child.name}</h2>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                {[["👦", `Age ${child.age}`, "#10b981"], ["📚", child.grade, "#3b82f6"], ["🩺", child.diagnosis, "#f59e0b"], ["⚡", `Last active: ${child.lastActive}`, "#8b5cf6"]].map(([ico, lbl, col], i) => (
                  <span key={i} style={{ fontSize: 12, background: col + "25", color: "#fff", borderRadius: 10, padding: "4px 10px", fontWeight: 700 }}>{ico} {lbl}</span>
                ))}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 22 }}>⭐</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,.7)" }}>{child.stars} stars earned</span>
                    <span style={{ fontSize: 11, color: "#fbbf24", fontWeight: 800 }}>+{child.weeklyImprovement}% this week! 📈</span>
                  </div>
                  <div style={{ background: "rgba(255,255,255,.15)", borderRadius: 99, height: 10, overflow: "hidden" }}>
                    <div style={{ width: `${(child.stars / 300) * 100}%`, height: "100%", background: "linear-gradient(90deg,#10b981,#34d399,#fbbf24)", borderRadius: 99, transition: "width 1.2s ease", boxShadow: "0 0 10px rgba(16,185,129,.6)" }} />
                  </div>
                </div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, minWidth: 180 }}>
              {[["✅", child.thisWeek.completed, "Activities", "#10b981"], ["⭐", child.thisWeek.stars, "Stars Earned", "#f59e0b"], ["🏅", child.thisWeek.badges, "New Badges", "#a855f7"], ["📊", `${child.accuracy}%`, "Accuracy", "#3b82f6"]].map(([ico, val, lbl, col], i) => (
                <div key={i} style={{ background: col + "20", border: `1px solid ${col}40`, borderRadius: 14, padding: "10px", textAlign: "center", animation: stagger(i + 1) ? `slideUp .4s ease ${i * .08}s both` : "none", transition: "all .3s cubic-bezier(0.4, 0, 0.2, 1)", cursor: "pointer" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-5px) scale(1.03)"; e.currentTarget.style.boxShadow = `0 10px 20px ${col}40`; e.currentTarget.style.background = col + "30"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.background = col + "20"; }}>
                  <div style={{ fontSize: 20, marginBottom: 2 }}>{ico}</div>
                  <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: 20, color: "#fff" }}>{val}</div>
                  <div style={{ fontSize: 9, color: "rgba(255,255,255,.6)", fontWeight: 700, letterSpacing: .5 }}>{lbl}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Skills + Feedback */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 22 }}>
          <div style={{ background: "rgba(255,255,255,.1)", backdropFilter: "blur(16px)", borderRadius: 24, padding: "24px", border: "1px solid rgba(255,255,255,.18)", animation: stagger(5) ? "slideUp .5s ease .4s both" : "none" }}>
            <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 16, color: "#fff", margin: "0 0 16px", display: "flex", alignItems: "center", gap: 8 }}>🧠 Cognitive Skills</h3>
            {child.cognitiveSkills.map((s, i) => (
              <div key={i} style={{ marginBottom: 12, padding: "8px", borderRadius: "12px", transition: "all 0.3s ease", cursor: "pointer" }}
                   onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,.05)"; e.currentTarget.style.transform = "translateX(5px)"; }}
                   onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.transform = "none"; }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: "rgba(255,255,255,.8)" }}>{s.label}</span>
                  <span style={{ fontSize: 12, fontWeight: 900, color: s.color }}>{s.pct}%</span>
                </div>
                <div style={{ background: "rgba(255,255,255,.15)", borderRadius: 99, height: 9 }}>
                  <div style={{ width: `${s.pct}%`, height: "100%", background: s.color, borderRadius: 99, transition: "width 1.2s ease", boxShadow: `0 0 8px ${s.color}88` }} />
                </div>
              </div>
            ))}
          </div>
          <div style={{ background: "rgba(255,255,255,.1)", backdropFilter: "blur(16px)", borderRadius: 24, padding: "24px", border: "1px solid rgba(255,255,255,.18)", animation: stagger(6) ? "slideUp .5s ease .5s both" : "none" }}>
            <h3 style={{ fontFamily: "'Fredoka One', cursive", fontSize: 16, color: "#fff", margin: "0 0 16px", display: "flex", alignItems: "center", gap: 8 }}>💬 Latest Feedback</h3>
            <div style={{ background: "rgba(139,92,246,.15)", border: "1px solid rgba(139,92,246,.3)", borderRadius: 16, padding: "16px", marginBottom: 14, transition: "transform 0.3s ease", cursor: "pointer" }}
                 onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
                 onMouseLeave={e => e.currentTarget.style.transform = "none"}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#d8b4fe" }}>{child.recentFeedback.teacher}</span>
                <span style={{ fontSize: 11, color: "rgba(255,255,255,.5)" }}>{child.recentFeedback.date}</span>
              </div>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,.85)", lineHeight: 1.6, margin: 0 }}>{child.recentFeedback.text}</p>
            </div>
            <div style={{ background: "rgba(245,158,11,.15)", border: "1px solid rgba(245,158,11,.3)", borderRadius: 14, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 22 }}>🏆</span>
              <div>
                <div style={{ fontSize: 11, color: "#fbbf24", fontWeight: 800 }}>BEST ACTIVITY THIS WEEK</div>
                <div style={{ fontSize: 14, color: "#fff", fontWeight: 800 }}>{child.thisWeek.bestActivity}</div>
              </div>
            </div>
          </div>
        </div>

        <button onClick={() => navigate('/parent/dashboard')} style={{ width: "100%", padding: "18px", background: "linear-gradient(135deg,#6d28d9,#8b5cf6,#a855f7)", color: "#fff", border: "none", borderRadius: 20, fontSize: 19, fontWeight: 900, cursor: "pointer", fontFamily: "'Fredoka One', cursive", boxShadow: "0 8px 40px rgba(109,40,217,.5)", transition: "all .3s", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, animation: stagger(7) ? "slideUp .5s ease .7s both" : "none" }}
          onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 20px 60px rgba(109,40,217,.6)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 8px 40px rgba(109,40,217,.5)"; }}>
          ✨ View {child.name}&apos;s Full Dashboard →
        </button>
      </div>

      <style>{`
        @keyframes breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
        @keyframes leafFloat{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-16px) rotate(5deg)}}
        @keyframes fadeDown{from{opacity:0;transform:translateY(-20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes bounceIn{0%{opacity:0;transform:scale(.4)}60%{transform:scale(1.1)}100%{opacity:1;transform:scale(1)}}
        @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>
    </div>
  );
}
