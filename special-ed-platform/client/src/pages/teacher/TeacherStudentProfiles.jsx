import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getStudents, getProgressByStudent, getFeedbackByStudent } from '../../services/teacherService';

/* ── CONSTANTS ── */
const C = '#6366f1';
const GRADIENT = 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #d946ef 100%)';
const LEVEL_COLORS = { 1:'#3b82f6', 2:'#10b981', 3:'#f59e0b', 4:'#ef4444', 5:'#7c3aed' };

export default function TeacherStudentProfiles() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const studentIdParam = searchParams.get('id');

  const [activeTab, setActiveTab] = useState('overview');

  /* ── DATA FETCHING ── */
  const { data: stdRes, isLoading: sLoad } = useQuery({ refetchInterval: 1000,  queryKey:['teacherStudents'], queryFn:getStudents });
  const students = stdRes?.data?.students || [];

  const selectedStudentId = studentIdParam || (students.length > 0 ? students[0]._id : null);
  
  const { data: pRes, isLoading: pLoad } = useQuery({ refetchInterval: 1000, 
    queryKey: ['teacherProgress', selectedStudentId],
    queryFn: () => getProgressByStudent(selectedStudentId),
    enabled: !!selectedStudentId
  });

  const { data: fRes, isLoading: fLoad } = useQuery({ refetchInterval: 1000, 
    queryKey: ['teacherFeedback', selectedStudentId],
    queryFn: () => getFeedbackByStudent(selectedStudentId),
    enabled: !!selectedStudentId
  });

  // Hydrate ID
  useEffect(() => {
    if (!studentIdParam && students.length > 0) setSearchParams({ id: students[0]._id });
  }, [studentIdParam, students, setSearchParams]);

  const selectedStudent = useMemo(() => students.find(s => s._id === selectedStudentId) || null, [students, selectedStudentId]);
  const progressLogs = pRes?.data?.progress || [];
  const feedbackLogs = fRes?.data?.feedback || [];

  /* ── PERFORMANCE ENGINE ── */
  const performanceStats = useMemo(() => {
    if (!progressLogs.length) return { acc: 0, actCount: 0, skillBreakdown: [], recent: [] };
    
    let sumAcc = 0;
    const skillMap = {};
    progressLogs.forEach(p => {
      sumAcc += (p.accuracy || 0);
      const skill = p.cognitiveSkillPracticed || p.activityId?.type || 'General';
      if(!skillMap[skill]) skillMap[skill] = { skill, total: 0, count: 0 };
      skillMap[skill].total += (p.accuracy || 0);
      skillMap[skill].count++;
    });

    const skillBreakdown = Object.values(skillMap).map(s => ({
      skill: s.skill, avg: Math.round(s.total / s.count)
    })).sort((a,b) => b.avg - a.avg);

    return {
      acc: Math.round(sumAcc / progressLogs.length),
      actCount: progressLogs.length,
      skillBreakdown,
      recent: progressLogs.slice(0, 5)
    };
  }, [progressLogs]);

  /* ── STYLES ── */
  const tc = '#fff', sc = 'rgba(255,255,255,.5)', cb = 'rgba(20,20,35,.8)', brd = 'rgba(255,255,255,.08)';

  if (sLoad) {
    return (
      <div style={{ textAlign:'center', padding:100, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
        <div style={{ fontSize:52, marginBottom:16, animation:'pulse 1.5s infinite' }}>🗂️</div>
        <div style={{ fontSize:20, fontWeight:700, color:'#e8e8f8' }}>Loading Data Matrix...</div>
        <style>{`@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}`}</style>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', fontFamily: "'Inter', sans-serif", display: 'flex', gap: 32, alignItems: 'stretch' }}>
      <style>{`
        @keyframes slideIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes glowPulse { 0%,100%{box-shadow: 0 0 20px rgba(99,102,241,.1)} 50%{box-shadow: 0 0 40px rgba(139,92,246,.3)} }
        
        .stud-card { transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); cursor: pointer; border-left: 3px solid transparent; }
        .stud-card:hover { background: rgba(255,255,255,.06) !important; transform: translateX(6px); border-left-color: ${C}; }
        
        .tab-btn { position: relative; overflow: hidden; transition: all 0.3s ease; }
        .tab-btn::after { content: ''; position: absolute; bottom: 0; left: 50%; width: 0; height: 2px; background: ${C}; transition: all 0.3s ease; transform: translateX(-50%); }
        .tab-btn:hover { color: #fff !important; background: rgba(255,255,255,.05); }
        .tab-btn.active::after { width: 80%; }
        
        .action-btn { transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); position: relative; overflow: hidden; z-index: 1;}
        .action-btn::before { content: ''; position: absolute; inset: 0; background: linear-gradient(120deg, rgba(255,255,255,0), rgba(255,255,255,.2), rgba(255,255,255,0)); transform: translateX(-100%); transition: all .4s ease; z-index: -1;}
        .action-btn:hover { transform: translateY(-4px); box-shadow: 0 10px 20px rgba(0,0,0,.3); }
        .action-btn:hover::before { transform: translateX(100%); }
        
        .glass-panel { background: rgba(15,15,25,.6); backdrop-filter: blur(24px); border: 1px solid rgba(255,255,255,.06); box-shadow: 0 30px 60px rgba(0,0,0,.3); }
        
        .log-row { transition: all 0.2s ease; border-left: 2px solid transparent;}
        .log-row:hover { background: rgba(255,255,255,.03) !important; transform: translateX(4px); border-left-color: #10b981; }
      `}</style>

      {/* ⬅️ LEFT MENU: PREMIUM DIRECTORY */}
      <div className="glass-panel" style={{ width: 320, borderRadius: 32, display: 'flex', flexDirection: 'column', overflow: 'hidden', animation: 'slideIn .4s ease', height: 'calc(100vh - 120px)', position: 'sticky', top: 100 }}>
        
        <div style={{ padding: '32px 24px 24px', borderBottom: `1px solid ${brd}`, background: 'rgba(0,0,0,.2)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -50, right: -50, width: 100, height: 100, background: C, filter: 'blur(60px)', opacity: 0.3, borderRadius: '50%' }} />
          <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 26, color: tc, margin: '0 0 4px', letterSpacing: -.5 }}>Directory</h2>
          <p style={{ color: sc, fontSize: 13, margin: 0, fontWeight: 700, fontFamily:"'Plus Jakarta Sans',sans-serif", textTransform: 'uppercase', letterSpacing: 1.5 }}>
            <span style={{ color: C }}>{students.length}</span> Active Students
          </p>
        </div>
        
        <div style={{ overflowY: 'auto', flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {students.map(s => {
            const isSel = s._id === selectedStudentId;
            const nm = s.name || s.userId?.name || 'Student';
            const level = s.currentLevel || 1;
            return (
              <div key={s._id} className="stud-card" onClick={() => setSearchParams({ id: s._id })}
                style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 16, background: isSel ? 'rgba(99,102,241,.12)' : 'transparent', border: isSel ? `1px solid rgba(99,102,241,.3)` : '1px solid transparent', boxShadow: isSel ? `0 8px 24px rgba(99,102,241,.15)` : 'none' }}>
                <div style={{ width: 42, height: 42, borderRadius: 14, background: LEVEL_COLORS[level]+'15', display: 'flex', alignItems: 'center', justifyContent: 'center', color: LEVEL_COLORS[level], fontWeight: 900, overflow:'hidden', flexShrink: 0, boxShadow: `inset 0 0 0 1px ${LEVEL_COLORS[level]}40` }}>
                  {s.userId?.profilePhoto ? <img src={s.userId.profilePhoto} alt="" style={{width:'100%', height:'100%', objectFit:'cover'}} /> : nm[0]}
                </div>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: isSel ? '#fff' : tc, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{nm}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <span style={{ fontSize: 10, background: LEVEL_COLORS[level]+'20', color: LEVEL_COLORS[level], padding: '2px 8px', borderRadius: 4, fontWeight: 900 }}>LV {level}</span>
                    <span style={{ fontSize: 11, color: isSel ? '#a5b4fc' : sc, fontWeight: 600 }}>{s.disability?.[0]||'General'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ➡️ RIGHT CONTENT: DEEP DIVE PROFILER */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 32, animation: 'fadeUp .5s ease backwards' }}>
        
        {/* HEADER PROFILE IDENTIFIER */}
        {selectedStudent ? (
          <div className="glass-panel" style={{ borderRadius: 32, padding: 40, display: 'flex', alignItems: 'center', gap: 32, animation: 'glowPulse 6s infinite alternate', position: 'relative', overflow: 'hidden' }}>
             
             {/* Decorative Background Element */}
             <div style={{ position: 'absolute', bottom: -100, right: -100, width: 300, height: 300, background: LEVEL_COLORS[selectedStudent.currentLevel||1], filter: 'blur(120px)', opacity: 0.15, borderRadius: '50%' }} />

             <div style={{ width: 110, height: 110, borderRadius: 32, background: LEVEL_COLORS[selectedStudent.currentLevel||1]+'15', display: 'flex', alignItems: 'center', justifyContent: 'center', color: LEVEL_COLORS[selectedStudent.currentLevel||1], fontSize: 40, fontWeight: 900, overflow:'hidden', flexShrink: 0, boxShadow: `inset 0 0 0 2px ${LEVEL_COLORS[selectedStudent.currentLevel||1]}40` }}>
                {selectedStudent.userId?.profilePhoto ? <img src={selectedStudent.userId.profilePhoto} alt="" style={{width:'100%', height:'100%', objectFit:'cover'}} /> : (selectedStudent.name || selectedStudent.userId?.name || 'S')[0]}
             </div>
             
             <div style={{ flex: 1, zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
                  <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 36, color: tc, margin: 0, letterSpacing: -.5 }}>{selectedStudent.name || selectedStudent.userId?.name || 'Unknown Student'}</h1>
                  <span style={{ fontSize: 12, fontWeight: 900, background: LEVEL_COLORS[selectedStudent.currentLevel||1]+'20', color: LEVEL_COLORS[selectedStudent.currentLevel||1], borderRadius: 8, padding: '6px 14px', textTransform:'uppercase', letterSpacing:1, boxShadow: `0 0 10px ${LEVEL_COLORS[selectedStudent.currentLevel||1]}30` }}>
                    Level {selectedStudent.currentLevel||1}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 24, color: sc, fontSize: 14, fontWeight: 600, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{fontSize:18}}>📧</span> {selectedStudent.userId?.email}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{fontSize:18}}>🧬</span> {selectedStudent.disability?.[0] || 'Not specified'}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{fontSize:18}}>🗓️</span> Age {selectedStudent.age || '?'}</span>
                </div>
             </div>
             
             <div style={{ display: 'flex', flexDirection: 'column', gap: 12, zIndex: 1, alignItems: 'flex-end' }}>
                <button className="action-btn" onClick={() => navigate('/teacher/assign-activities')} style={{ background: GRADIENT, padding: '12px 24px', borderRadius: 16, border: 'none', color: '#fff', fontWeight: 800, fontSize: 14, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", display:'flex', alignItems:'center', gap:8 }}>
                  <span>📋</span> Assign Activity
                </button>
                <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ padding: '10px 16px', borderRadius: 14, background: 'rgba(251,191,36,.1)', border: '1px solid rgba(251,191,36,.2)', color: '#fbbf24', fontSize: 13, fontWeight: 800, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>⭐ {selectedStudent.totalStars || 0} Stars</div>
                  <div style={{ padding: '10px 16px', borderRadius: 14, background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.2)', color: '#ef4444', fontSize: 13, fontWeight: 800, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>🔥 {selectedStudent.streakDays || 0} Day Streak</div>
                </div>
             </div>
          </div>
        ) : (
          <div className="glass-panel" style={{ padding: 60, borderRadius: 32, textAlign: 'center', color: sc }}>
             <div style={{ fontSize: 60, marginBottom: 16 }}>🧑‍🎓</div>
             <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", color:tc }}>No Student Selected</h2>
             <p>Please select a student from the directory.</p>
          </div>
        )}

        {/* TABS CONTROLLER */}
        {selectedStudent && (
          <div style={{ display: 'flex', gap: 12, borderBottom: `2px solid rgba(255,255,255,.05)`, paddingBottom: 16 }}>
            {[
              { id: 'overview', i: '📊', l: 'Performance Matrix' },
              { id: 'activity', i: '⚡', l: 'Activity Timeline' },
              { id: 'feedback', i: '💬', l: 'Communication Log' },
            ].map(t => {
              const act = activeTab === t.id;
              return (
                <button key={t.id} onClick={() => setActiveTab(t.id)} className={`tab-btn ${act ? 'active' : ''}`}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 24px', background: act ? 'rgba(255,255,255,.05)' : 'transparent', border: 'none', borderRadius: '16px 16px 0 0', color: act ? '#fff' : sc, fontSize: 15, fontWeight: act ? 900 : 700, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                  <span style={{ fontSize: 18, filter: act ? 'drop-shadow(0 0 8px rgba(255,255,255,.4))' : 'none' }}>{t.i}</span> {t.l}
                </button>
              )
            })}
          </div>
        )}

        {/* TAB BODY ENGINES */}
        {selectedStudent && (
          <div style={{ flex: 1, minHeight: 400, animation: 'fadeUp .4s ease' }}>
            
            {(pLoad || fLoad) && (
              <div style={{ textAlign: 'center', padding: 80, color: sc, fontSize: 16, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                <span style={{ fontSize: 40, display: 'block', marginBottom: 16, animation: 'pulse 1.5s infinite' }}>🔬</span> Analyzing student metrics...
              </div>
            )}

            {/* TAB 1: OVERVIEW METRICS */}
            {activeTab === 'overview' && !pLoad && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
                
                <div className="glass-panel" style={{ borderRadius: 32, padding: 32, position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: GRADIENT }} />
                  <h3 style={{ margin: '0 0 24px', color: tc, fontSize: 18, fontWeight: 800, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Core Diagnostics</h3>
                  {progressLogs.length === 0 ? <p style={{color:sc,fontSize:14}}>Awaiting activity completions.</p> : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                      <div style={{ background: 'rgba(0,0,0,.2)', padding: 20, borderRadius: 20, border: `1px solid ${brd}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                          <span style={{ color: sc, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>Average Accuracy</span>
                          <span style={{ color: performanceStats.acc >= 80 ? '#10b981' : performanceStats.acc >= 50 ? '#f59e0b' : '#ef4444', fontSize: 24, fontWeight: 900, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{performanceStats.acc}%</span>
                        </div>
                        <div style={{ width: '100%', height: 10, background: 'rgba(0,0,0,.4)', borderRadius: 10, overflow: 'hidden' }}>
                          <div style={{ width: `${performanceStats.acc}%`, height: '100%', background: performanceStats.acc >= 80 ? '#10b981' : performanceStats.acc >= 50 ? '#f59e0b' : '#ef4444', borderRadius: 10, transition: 'width 1s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }} />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 16 }}>
                        <div style={{ background: 'rgba(99,102,241,.1)', padding: 20, borderRadius: 20, border: `1px solid rgba(99,102,241,.2)` }}>
                          <div style={{ color: '#818cf8', fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Total Sessions</div>
                          <div style={{ color: tc, fontSize: 28, fontWeight: 900, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{performanceStats.actCount}</div>
                        </div>
                        <div style={{ background: 'rgba(16,185,129,.1)', padding: 20, borderRadius: 20, border: `1px solid rgba(16,185,129,.2)` }}>
                          <div style={{ color: '#34d399', fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Stars Earned</div>
                          <div style={{ color: tc, fontSize: 28, fontWeight: 900, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{selectedStudent.totalStars || 0}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="glass-panel" style={{ borderRadius: 32, padding: 32 }}>
                   <h3 style={{ margin: '0 0 24px', color: tc, fontSize: 18, fontWeight: 800, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Cognitive Skill Map</h3>
                   {performanceStats.skillBreakdown.length === 0 ? <p style={{color:sc,fontSize:14}}>Insufficient data for mapping.</p> : (
                     <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                       {performanceStats.skillBreakdown.map((sk, idx) => (
                         <div key={idx}>
                           <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: tc, fontWeight: 800, fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 8 }}>
                             <span>{sk.skill}</span>
                             <span style={{ color: C, background: C+'20', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 900 }}>{sk.avg}%</span>
                           </div>
                           <div style={{ width: '100%', height: 8, background: 'rgba(0,0,0,.3)', borderRadius: 10, overflow: 'hidden' }}>
                             <div style={{ width: `${sk.avg}%`, height: '100%', background: C, borderRadius: 10, transition: `width 1s cubic-bezier(0.175, 0.885, 0.32, 1.275) ${idx*0.1}s backwards` }} />
                           </div>
                         </div>
                       ))}
                     </div>
                   )}
                </div>
              </div>
            )}

            {/* TAB 2: ACTIVITY TIMELINE */}
            {activeTab === 'activity' && !pLoad && (
              <div className="glass-panel" style={{ borderRadius: 32, padding: 32 }}>
                <h3 style={{ margin: '0 0 24px', color: tc, fontSize: 18, fontWeight: 800, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Chronological Log</h3>
                {progressLogs.length === 0 ? <p style={{color:sc,fontSize:14}}>No history available for this student.</p> : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {progressLogs.map((p, idx) => {
                      const dt = new Date(p.sessionDate);
                      const isGood = p.accuracy >= 75;
                      return (
                        <div key={idx} className="log-row" style={{ display: 'flex', alignItems: 'center', gap: 20, padding: 20, borderRadius: 20, border: `1px solid ${brd}`, background: 'rgba(0,0,0,.2)' }}>
                           <div style={{ width: 48, height: 48, borderRadius: 16, background: isGood ? '#10b98115' : '#f59e0b15', color: isGood ? '#10b981' : '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, boxShadow: `inset 0 0 0 1px ${isGood ? '#10b98140' : '#f59e0b40'}` }}>
                             {isGood ? '🏆' : '🎯'}
                           </div>
                           <div style={{ flex: 1 }}>
                             <div style={{ fontSize: 16, fontWeight: 800, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 4 }}>{p.activityId?.title || 'System Activity'}</div>
                             <div style={{ display: 'flex', gap: 12, fontSize: 12, color: sc, fontWeight: 600 }}>
                               <span>🗓️ {dt.toLocaleDateString()}</span>
                               <span>⏱️ {dt.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span>
                               <span style={{ color: '#a5b4fc', background: '#a5b4fc15', padding: '0 6px', borderRadius: 4 }}>Focus: {p.cognitiveSkillPracticed || 'Logic'}</span>
                             </div>
                           </div>
                           <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                             <div style={{ fontSize: 18, fontWeight: 900, fontFamily: "'Plus Jakarta Sans',sans-serif", color: isGood ? '#10b981' : '#f59e0b' }}>{p.accuracy || 0}%</div>
                             {p.starsEarned > 0 && <div style={{ fontSize: 14 }}>{'⭐'.repeat(p.starsEarned)}</div>}
                           </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: FEEDBACK & COMMUNICATIONS */}
            {activeTab === 'feedback' && !fLoad && (
              <div className="glass-panel" style={{ borderRadius: 32, padding: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                  <h3 style={{ margin: 0, color: tc, fontSize: 18, fontWeight: 800, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Direct Communications</h3>
                  <button className="action-btn" onClick={() => navigate('/teacher/feedback')} style={{ padding: '10px 20px', borderRadius: 12, border: 'none', background: 'rgba(99,102,241,.15)', color: '#818cf8', fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>
                    + Send New Feedback
                  </button>
                </div>
                
                {feedbackLogs.length === 0 ? (
                  <div style={{ textAlign:'center', padding: 60, background: 'rgba(0,0,0,.2)', borderRadius: 24, border: `1px dashed ${brd}` }}>
                    <div style={{ fontSize: 40, marginBottom: 16 }}>📫</div>
                    <p style={{ color: tc, fontSize: 18, fontWeight: 800, margin: '0 0 12px', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Inbox Empty</p>
                    <p style={{ color: sc, fontSize: 14, margin: 0 }}>No critical feedback has been issued yet. Keep up the good work!</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    {feedbackLogs.map((f, idx) => {
                      const dt = new Date(f.dateGiven);
                      return (
                        <div key={idx} style={{ padding: 24, borderRadius: 20, border: `1px solid ${brd}`, background: 'rgba(0,0,0,.2)', position: 'relative' }}>
                          <span style={{ position: 'absolute', top: 24, right: 24, fontSize: 12, color: sc, fontWeight: 700, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{dt.toLocaleDateString()}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                            <div style={{ width: 40, height: 40, borderRadius: 12, background: C+'15', color: C, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🧑‍🏫</div>
                            <div style={{ fontSize: 16, fontWeight: 800, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Teacher Feedback</div>
                          </div>
                          <div style={{ fontSize: 15, color: '#e8e8f8', lineHeight: 1.6, marginBottom: 16, fontWeight: 500 }}>"{f.feedbackText}"</div>
                          {f.improvementSuggestions && (
                            <div style={{ background: 'rgba(245,158,11,.1)', padding: '16px', borderRadius: 14, borderLeft: '3px solid #f59e0b', fontSize: 13, color: '#fcd34d', fontWeight: 600, lineHeight: 1.5 }}>
                              <strong style={{ display: 'block', marginBottom: 6, letterSpacing: 1.5, fontSize: 11, textTransform: 'uppercase', color: '#fbbf24' }}>Improvement Focus:</strong> 
                              {f.improvementSuggestions}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
