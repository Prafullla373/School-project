import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getStudents, getAllProgress, getProgressByStudent, getStudentRewardsAndBadges } from '../../services/teacherService';

/* ════════════════════════════════════════════════════════════════
   TEACHER REWARDS & PROGRESS DASHBOARD
   Premium, animated, dynamic view of class rewards & per-student progress.
════════════════════════════════════════════════════════════════ */

export default function TeacherRewards() {
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Fetch all students & overall class progress
  const { data: stdRes, isLoading: stdLoading } = useQuery({ queryKey: ['teacherStudents'], queryFn: getStudents, refetchInterval: 60000 });
  const { data: progRes, isLoading: progLoading } = useQuery({ queryKey: ['teacherAllProgress'], queryFn: getAllProgress, refetchInterval: 60000 });

  const students = stdRes?.data?.students || stdRes?.students || [];
  const allProgress = progRes?.data?.progress || progRes?.progress || [];

  // Compute overall class stats dynamically
  const classStats = useMemo(() => {
    let totalStars = 0;
    let totalAcc = 0;
    const activeToday = new Set();
    const todayStr = new Date().toDateString();

    allProgress.forEach(p => {
      totalStars += (p.starsEarned || 0);
      totalAcc += (p.accuracy || 0);
      if (p.sessionDate && new Date(p.sessionDate).toDateString() === todayStr) {
        const sId = typeof p.studentId === 'object' ? p.studentId._id : p.studentId;
        if (sId) activeToday.add(String(sId));
      }
    });

    const activitiesCount = allProgress.length;
    const avgAcc = activitiesCount > 0 ? Math.round(totalAcc / activitiesCount) : 0;
    const activeCount = activeToday.size;
    const totalBadges = students.reduce((sum, s) => sum + (s.totalBadges || 0), 0);

    return { totalStars, avgAcc, activeCount, activitiesCount, totalBadges };
  }, [allProgress, students]);

  if (stdLoading || progLoading) {
    return (
      <div style={{ textAlign: "center", padding: "100px", color: "#6366f1", fontFamily: "'Nunito',sans-serif" }}>
        <div style={{ fontSize: 40, animation: "pulse 1.5s infinite" }}>🔄</div>
        <h3 style={{ marginTop: 16 }}>Loading Class Data...</h3>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Nunito',sans-serif", position: "relative" }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes popIn { 0% { opacity: 0; transform: scale(0.9); } 100% { opacity: 1; transform: scale(1); } }
        @keyframes shine { to { background-position: 200% center; } }
        @keyframes modalEnter { from { opacity: 0; backdrop-filter: blur(0px); } to { opacity: 1; backdrop-filter: blur(10px); } }
        @keyframes modalSlide { from { transform: translateY(100px) scale(0.95); opacity: 0; } to { transform: translateY(0) scale(1); opacity: 1; } }
        .glass-card { background: #161622; border: 1px solid #2a2a3c; border-radius: 24px; padding: 24px; box-shadow: 0 10px 30px rgba(0,0,0,0.2); }
        .hover-lift { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .hover-lift:hover { transform: translateY(-8px); box-shadow: 0 16px 40px rgba(99, 102, 241, 0.2); }
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 30, animation: "fadeUp 0.4s ease" }}>
        <div style={{ width: 56, height: 56, borderRadius: 20, background: 'linear-gradient(135deg, #4f46e5, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, boxShadow: "0 8px 24px rgba(79, 70, 229, 0.3)", flexShrink: 0 }}>
          🏆
        </div>
        <div>
          <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 28, color: '#e8e8f8', margin: 0, letterSpacing: 0.5 }}>Rewards & Progress</h2>
          <p style={{ fontSize: 14, color: '#94a3b8', margin: "4px 0 0 0" }}>Track achievements, monitor growth, and celebrate class success in real-time.</p>
        </div>
      </div>

      {/* Big Screen Class Aggregate Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20, marginBottom: 40 }}>
        <div className="glass-card hover-lift" style={{ animation: "fadeUp 0.5s ease 0.1s both", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -30, right: -20, fontSize: 100, opacity: 0.05, pointerEvents: "none" }}>⭐</div>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#f59e0b', letterSpacing: 1.5, marginBottom: 8, textTransform: "uppercase" }}>Class Total Stars</div>
          <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 42, color: '#fff', display: "flex", alignItems: "center", gap: 10 }}>
            {classStats.totalStars.toLocaleString()} <span style={{ fontSize: 32 }}>⭐</span>
          </div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 8 }}>Combined stars earned by all students</div>
        </div>

        <div className="glass-card hover-lift" style={{ animation: "fadeUp 0.5s ease 0.2s both", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -30, right: -20, fontSize: 100, opacity: 0.05, pointerEvents: "none" }}>📈</div>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#10b981', letterSpacing: 1.5, marginBottom: 8, textTransform: "uppercase" }}>Average Accuracy</div>
          <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 42, color: '#fff', display: "flex", alignItems: "center", gap: 10 }}>
            {classStats.avgAcc}% <span style={{ fontSize: 32 }}>🎯</span>
          </div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 8 }}>Across {classStats.activitiesCount} total activities</div>
        </div>

        <div className="glass-card hover-lift" style={{ animation: "fadeUp 0.5s ease 0.3s both", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -30, right: -20, fontSize: 100, opacity: 0.05, pointerEvents: "none" }}>🔥</div>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#3b82f6', letterSpacing: 1.5, marginBottom: 8, textTransform: "uppercase" }}>Active Today</div>
          <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 42, color: '#fff', display: "flex", alignItems: "center", gap: 10 }}>
            {classStats.activeCount} <span style={{ fontSize: 32, opacity: 0.6 }}>/ {students.length}</span>
          </div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 8 }}>Students engaged in learning today</div>
        </div>
      </div>

      {/* Student List header */}
      <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 20, color: '#fff', marginBottom: 20, borderBottom: "1px solid #2a2a3c", paddingBottom: 10 }}>
        👨‍🎓 Student Breakdown
      </h3>

      {/* Student Cards Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
        {students.length === 0 ? (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: 60, color: "#6b7280", background: "#161622", borderRadius: 20 }}>
            No students found in your class.
          </div>
        ) : (
          students.map((s, i) => (
            <div key={s._id} className="glass-card hover-lift" onClick={() => setSelectedStudent(s)} style={{ cursor: "pointer", animation: `popIn 0.4s ease ${i * 0.05}s both`, padding: "20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#4f46e522", border: "2px solid #4f46e555", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, overflow: "hidden", flexShrink: 0 }}>
                  {s.userId?.profilePhoto ? (
                    <img src={s.userId.profilePhoto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    s.userId?.name?.charAt(0) || 'S'
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 18, color: '#e8e8f8', marginBottom: 2 }}>
                    {s.userId?.name || 'Student'}
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>
                    Age: {s.age} • Level {s.currentLevel || 1}
                  </div>
                </div>
              </div>
              
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, padding: "12px 16px", background: "#0a0a14", borderRadius: 14 }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 800 }}>STARS</div>
                  <div style={{ fontSize: 16, fontWeight: 900, color: "#f59e0b" }}>⭐ {s.totalStars || 0}</div>
                </div>
                <div style={{ width: 1, height: 24, background: "#2a2a3c" }} />
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 800 }}>STREAK</div>
                  <div style={{ fontSize: 16, fontWeight: 900, color: "#ef4444" }}>🔥 {s.streakDays || 0}</div>
                </div>
                <div style={{ width: 1, height: 24, background: "#2a2a3c" }} />
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 800 }}>BADGES</div>
                  <div style={{ fontSize: 16, fontWeight: 900, color: "#a855f7" }}>🏅 {s.totalBadges || 0}</div>
                </div>
              </div>

              <div style={{ marginTop: 16, textAlign: "center" }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#6366f1" }}>View Full Progress →</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Student Detail Modal Backdrop */}
      {selectedStudent && (
        <StudentDetailModal 
          student={selectedStudent} 
          onClose={() => setSelectedStudent(null)} 
          allClassProgress={allProgress} 
        />
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   STUDENT DETAIL MODAL
   Fetches individual specific data and shows a rich dashboard.
════════════════════════════════════════════════════════════════ */
function StudentDetailModal({ student, onClose, allClassProgress }) {
  const { data: progRes, isLoading: pL } = useQuery({ refetchInterval: 1000,  queryKey: ['progress', student._id], queryFn: () => getProgressByStudent(student._id) });
  const { data: rewRes, isLoading: rL } = useQuery({ refetchInterval: 1000,  queryKey: ['rewards', student._id], queryFn: () => getStudentRewardsAndBadges(student._id) });

  const progress = progRes?.data?.progress || progRes?.progress || [];
  const badges = rewRes?.data?.badges || rewRes?.badges || [];

  const loading = pL || rL;

  // Compute student-specific deep stats
  const accStats = useMemo(() => {
    if (!progress.length) return { recentAvg: 0, bestSkill: "N/A" };
    const recent = progress.slice(0, 10);
    const recentAvg = Math.round(recent.reduce((s, p) => s + (p.accuracy || 0), 0) / recent.length);
    
    const skillMap = {};
    progress.forEach(p => {
      if (!p.cognitiveSkillPracticed) return;
      if (!skillMap[p.cognitiveSkillPracticed]) skillMap[p.cognitiveSkillPracticed] = { sum: 0, count: 0 };
      skillMap[p.cognitiveSkillPracticed].sum += (p.accuracy || 0);
      skillMap[p.cognitiveSkillPracticed].count += 1;
    });

    let bestSkill = "General";
    let bestAcc = 0;
    Object.keys(skillMap).forEach(k => {
      if (skillMap[k].count >= 2) {
        const avg = skillMap[k].sum / skillMap[k].count;
        if (avg > bestAcc) { bestAcc = avg; bestSkill = k; }
      }
    });

    return { recentAvg, bestSkill: bestAcc > 0 ? bestSkill : "General" };
  }, [progress]);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", animation: "modalEnter 0.3s ease", padding: 20 }}>
      <div style={{ background: "#0f0f17", width: "100%", maxWidth: 1000, maxHeight: "90vh", borderRadius: 28, border: "1px solid #2a2a3c", boxShadow: "0 24px 60px rgba(0,0,0,0.5)", display: "flex", flexDirection: "column", animation: "modalSlide 0.4s cubic-bezier(0.16, 1, 0.3, 1)", overflow: "hidden" }}>
        
        {/* Cover Header */}
        <div style={{ background: "linear-gradient(135deg, #312e81, #6366f1, #9333ea)", padding: "30px 40px", position: "relative", flexShrink: 0 }}>
          <button onClick={onClose} style={{ position: "absolute", top: 20, right: 20, width: 40, height: 40, borderRadius: "50%", background: "rgba(0,0,0,0.2)", border: "none", color: '#fff', fontSize: 20, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(5px)" }}>✕</button>
          
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div style={{ width: 80, height: 80, borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, overflow: "hidden", border: "4px solid rgba(255,255,255,0.4)", boxShadow: "0 8px 24px rgba(0,0,0,0.2)" }}>
              {student.userId?.profilePhoto ? (
                <img src={student.userId.profilePhoto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                student.userId?.name?.charAt(0) || 'S'
              )}
            </div>
            <div>
              <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 32, color: '#fff', margin: "0 0 6px 0", textShadow: "0 2px 10px rgba(0,0,0,0.2)" }}>
                {student.userId?.name || 'Student'}
              </h2>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <span style={{ background: "rgba(255,255,255,0.2)", color: '#fff', padding: "4px 12px", borderRadius: 50, fontSize: 12, fontWeight: 800, backdropFilter: "blur(5px)" }}>Age {student.age}</span>
                <span style={{ background: "rgba(255,255,255,0.2)", color: '#fff', padding: "4px 12px", borderRadius: 50, fontSize: 12, fontWeight: 800, backdropFilter: "blur(5px)" }}>Level {student.currentLevel || 1}</span>
                <span style={{ background: "rgba(255,255,255,0.2)", color: '#fff', padding: "4px 12px", borderRadius: 50, fontSize: 12, fontWeight: 800, backdropFilter: "blur(5px)" }}>Diagnostic: {(student.diagnosis || []).join(", ") || "None"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div style={{ padding: "30px 40px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 30 }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: "60px", color: "#6366f1" }}>
              <div style={{ fontSize: 36, animation: "pulse 1.5s infinite" }}>⏳</div>
              <h4 style={{ marginTop: 12 }}>Loading Student Data...</h4>
            </div>
          ) : (
            <>
              {/* Highlight Stats Row */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
                {[
                   { label: "Total Stars", val: student.totalStars || 0, icon: "⭐", bg: "#f59e0b22", col: "#f59e0b" },
                   { label: "Best Skill", val: accStats.bestSkill, icon: "🧠", bg: "#10b98122", col: "#10b981" },
                   { label: "Recent Accuracy", val: `${accStats.recentAvg}%`, icon: "🎯", bg: "#3b82f622", col: "#3b82f6" },
                   { label: "Current Streak", val: `${student.streakDays || 0} Days`, icon: "🔥", bg: "#ef444422", col: "#ef4444" }
                ].map((stat, i) => (
                  <div key={i} style={{ background: "#161622", border: "1px solid #2a2a3c", borderRadius: 20, padding: 16, display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: stat.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{stat.icon}</div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5 }}>{stat.label}</div>
                      <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 22, color: stat.col }}>{stat.val}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 30 }}>
                {/* Visual Timeline / Progress List */}
                <div style={{ background: "#161622", border: "1px solid #2a2a3c", borderRadius: 24, padding: "26px", display: "flex", flexDirection: "column" }}>
                  <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 18, color: "#e8e8f8", margin: "0 0 20px 0" }}>📈 Recent Activity Timeline</h3>
                  {progress.length === 0 ? (
                    <div style={{ textAlign: "center", color: "#64748b", marginTop: 40 }}>No activity logged yet.</div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, overflowY: "auto", paddingRight: 10 }}>
                      {progress.slice(0, 15).map((p, i) => (
                         <div key={p._id || i} style={{ display: "flex", gap: 16, position: "relative" }}>
                           {/* Timeline line */}
                           {i < Math.min(progress.length, 15) - 1 && <div style={{ position: "absolute", left: 19, top: 40, bottom: -16, width: 2, background: "#2a2a3c", zIndex: 1 }} />}
                           
                           {/* Icon bullet */}
                           <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#1e1e2d", border: "2px solid #3b82f6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, zIndex: 2, flexShrink: 0 }}>
                             {p.accuracy >= 80 ? "🏆" : p.accuracy >= 50 ? "👍" : "💪"}
                           </div>
                           
                           {/* Card */}
                           <div style={{ background: "#1e1e2d", border: "1px solid #2a2a3c", borderRadius: 16, padding: "14px 18px", flex: 1 }}>
                             <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                               <div style={{ fontWeight: 800, fontSize: 14, color: '#fff' }}>
                                 {p.activityId?.title || 'Unknown Activity'} 
                                 <span style={{ fontSize: 11, color: "#3b82f6", marginLeft: 8, background: "#3b82f615", padding: "2px 8px", borderRadius: 6 }}>{p.cognitiveSkillPracticed || p.activityId?.type || 'General'}</span>
                               </div>
                               <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>
                                  {p.sessionDate ? new Date(p.sessionDate).toLocaleDateString() : 'Recent'}
                               </div>
                             </div>
                             <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                               <span style={{ fontSize: 13, color: "#94a3b8" }}>Accuracy: <span style={{ fontWeight: 800, color: p.accuracy >= 80 ? "#10b981" : p.accuracy >= 50 ? "#f59e0b" : "#ef4444" }}>{p.accuracy}%</span></span>
                               <span style={{ fontSize: 13, color: "#f59e0b", fontWeight: 800 }}>+{p.starsEarned || 0} ⭐</span>
                             </div>
                           </div>
                         </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Achieved Badges */}
                <div style={{ background: "#161622", border: "1px solid #2a2a3c", borderRadius: 24, padding: "26px" }}>
                  <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 18, color: "#e8e8f8", margin: "0 0 20px 0" }}>🎖 Unlocked Badges</h3>
                  {badges.length === 0 ? (
                    <div style={{ textAlign: "center", color: "#64748b", marginTop: 40 }}>This student hasn't unlocked any badges yet.</div>
                  ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 16 }}>
                      {badges.map((b, i) => {
                        const badgeObj = b.badgeId || {};
                        return (
                          <div key={b._id || i} style={{ background: "#1e1e2d", border: "1px solid #2a2a3c", borderRadius: 20, padding: "16px 10px", textAlign: "center", animation: `popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) ${i*0.05}s both`, transition: "transform 0.2s" }}
                               onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05) translateY(-5px)"}
                               onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                            <div style={{ width: 64, height: 64, borderRadius: "50%", background: badgeObj.color ? badgeObj.color + "22" : "#a855f722", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, margin: "0 auto 10px", border: `2px solid ${badgeObj.color || '#a855f7'}`, boxShadow: `0 4px 16px ${badgeObj.color || '#a855f7'}33` }}>
                              {badgeObj.icon || '🏅'}
                            </div>
                            <div style={{ fontWeight: 800, fontSize: 12, color: "#e8e8f8", lineHeight: 1.3, marginBottom: 4 }}>
                              {badgeObj.title || 'Badge Earned'}
                            </div>
                            <div style={{ fontSize: 10, color: "#64748b" }}>
                              {new Date(b.earnedAt).toLocaleDateString()}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
