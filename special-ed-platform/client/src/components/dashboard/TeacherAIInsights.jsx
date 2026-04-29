import React, { useMemo } from 'react';

/* ════════════════════════════════════════════════════════════════
   🤖 TEACHER AI INSIGHTS
   Analyzes student assignment data and generates recommended actions
   and warnings for the teacher.
════════════════════════════════════════════════════════════════ */

export default function TeacherAIInsights({ students, assignments, darkMode, cfg }) {
  const D = darkMode;
  const C = cfg.color;
  const tc = D ? "#fff" : "#1e293b";
  const sc = D ? "rgba(255,255,255,.5)" : "#64748b";

  // AI Logic: generate insights based on assignments
  const insights = useMemo(() => {
    if (!students || !assignments) return [];
    
    const studentMap = {};
    students.forEach(s => { studentMap[s._id] = s; });

    const grouped = assignments.reduce((acc, a) => {
      if (!a.studentId) return acc;
      const sId = typeof a.studentId === 'object' ? a.studentId._id : a.studentId;
      if (!acc[sId]) acc[sId] = [];
      acc[sId].push(a);
      return acc;
    }, {});

    const generated = [];

    // Analyze each student
    Object.keys(grouped).forEach(sId => {
      const student = students.find(s => s._id === sId) || Object.values(studentMap).find(s => s._id === sId);
      if (!student) return;
      const sName = student.userId?.name || "Unknown Student";
      const sAssigned = grouped[sId];
      
      const completed = sAssigned.filter(a => a.isCompleted);
      const pending = sAssigned.filter(a => !a.isCompleted);
      
      // 1. Check for consistent low accuracy
      const lowAcc = completed.filter(a => a.accuracy < 60);
      if (lowAcc.length >= 2) {
        generated.push({
          type: 'warning',
          icon: '📉',
          title: `${sName} is struggling with accuracy`,
          desc: `Scored below 60% on ${lowAcc.length} recent activities.`,
          action: 'Assign Remedial Worksheets',
          color: '#ef4444'
        });
      }

      // 2. Check for high performance
      const highAcc = completed.filter(a => a.accuracy >= 90);
      if (highAcc.length >= 3) {
        generated.push({
          type: 'success',
          icon: '🌟',
          title: `${sName} is excelling!`,
          desc: `Consistently scoring 90%+ on recent activities.`,
          action: 'Assign Advanced Level',
          color: '#10b981'
        });
      }

      // 3. Recommended Activities based on weak skills
      if (lowAcc.length > 0) {
        const weakSkill = lowAcc[0].activityId?.cognitiveSkill || "Phonics";
        generated.push({
          type: 'recommendation',
          icon: '🤖',
          title: `AI Recommendation for ${sName}`,
          desc: `Based on recent scores, ${sName} would benefit from more practice in ${weakSkill}.`,
          action: `Assign ${weakSkill} Activities`,
          color: C
        });
      }

      // 4. Inactivity warning
      if (pending.length > 5 && completed.length === 0) {
         generated.push({
          type: 'alert',
          icon: '⏳',
          title: `${sName} has high pending work`,
          desc: `There are ${pending.length} unstarted activities assigned.`,
          action: 'Send Reminder',
          color: '#f59e0b'
        });
      }
    });

    // Default insights if not enough data
    if (generated.length === 0 && students.length > 0) {
      generated.push({
        type: 'recommendation',
        icon: '🤖',
        title: 'Class is performing well!',
        desc: 'Based on the current data, all students are on track. No specific interventions needed right now.',
        action: 'Explore New Activities',
        color: C
      });
    }

    return generated.sort((a,b) => (a.type === 'warning' ? -1 : 1));
  }, [students, assignments, C]);

  return (
    <div style={{ animation: "cardIn .4s ease" }}>
      <div style={{ marginBottom: 25, display:"flex", alignItems:"center", gap:14 }}>
        <div style={{ width:52,height:52,borderRadius:16,background:C+"22",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26 }}>🤖</div>
        <div>
          <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 24, color: tc, margin: 0 }}>AI Insights</h3>
          <p style={{ fontSize: 13, color: sc, fontWeight: 600, margin: 0, fontFamily: "'Nunito',sans-serif" }}>
            Automated recommendations based on student performance data.
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
        {insights.map((ins, i) => (
          <div key={i} style={{
            background: D ? "rgba(255,255,255,.03)" : "#fff",
            border: `2px solid ${ins.color}44`,
            borderRadius: 24, padding: "24px",
            boxShadow: `0 8px 32px ${ins.color}15`,
            position: "relative", overflow: "hidden",
            transition: "transform .3s",
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'none'}
          >
            <div style={{ position: "absolute", top: 0, right: 0, width: 120, height: 120, background: ins.color, borderRadius: "50%", filter: "blur(60px)", opacity: 0.15, pointerEvents: "none" }} />
            
            <div style={{ display: "flex", gap: 14, marginBottom: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 16, background: ins.color+"22", color: ins.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>
                {ins.icon}
              </div>
              <div>
                <h4 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 16, color: tc, margin: "0 0 6px", lineHeight: 1.2 }}>{ins.title}</h4>
                <div style={{ fontSize: 10, fontWeight: 800, color: ins.color, textTransform: "uppercase", letterSpacing: .5 }}>{ins.type}</div>
              </div>
            </div>
            
            <p style={{ fontSize: 13, color: D ? "rgba(255,255,255,.6)" : "#475569", lineHeight: 1.6, margin: "0 0 20px", fontFamily: "'Nunito',sans-serif" }}>
              {ins.desc}
            </p>
            
            <button style={{
              width: "100%", padding: "12px", borderRadius: 14, border: "none",
              background: ins.color, color: "#fff", fontWeight: 800, fontSize: 13,
              cursor: "pointer", fontFamily: "'Nunito',sans-serif",
              boxShadow: `0 4px 14px ${ins.color}44`, transition: "all .2s"
            }}
            onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.1)'}
            onMouseLeave={e => e.currentTarget.style.filter = 'none'}
            >
              {ins.action}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
