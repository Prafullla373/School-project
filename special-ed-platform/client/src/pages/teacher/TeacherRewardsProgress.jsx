import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getProgressByStudent, getStudentRewardsAndBadges } from '../../services/teacherService';

const BG = 'rgba(15,20,30,.7)';
const BRD = 'rgba(255,255,255,.08)';

export default function TeacherRewardsProgress({ students, avgAcc }) {
  const [selStudent, setSelStudent] = useState(null);
  const portalRef = useRef(null);

  // Compute Class Aggregates
  const totalStars = students.reduce((sum, s) => sum + (s.stars || 0), 0);
  const totalBadges = students.reduce((sum, s) => sum + (s.totalBadges || 0), 0);
  const activeToday = students.filter(s => {
    if (!s.lastActive) return false;
    const now = new Date();
    const la = new Date(s.lastActive);
    return la.toDateString() === now.toDateString();
  }).length;

  useEffect(() => {
    if (selStudent && portalRef.current) {
      portalRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [selStudent]);

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @keyframes fadeSlideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes neonPulse { 0%,100%{box-shadow: 0 0 10px rgba(124, 58, 237, 0.4);} 50%{box-shadow: 0 0 20px rgba(124, 58, 237, 0.8);} }
      `}</style>
      
      {/* 1. MASTER HUD */}
      <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 26, color: '#fff', margin: '0 0 20px' }}>🌟 Master Tracker & Analytics</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 32 }}>
        {[
          ["⭐", totalStars, "Total Class Stars", "#fbbf24"],
          ["🏅", totalBadges, "Badges Awarded", "#10b981"],
          ["📊", `${avgAcc}%`, "Avg Accuracy", "#3b82f6"],
          ["⚡", `${activeToday}/${students.length}`, "Active Today", "#ec4899"],
        ].map(([ico, val, lbl, col], i) => (
          <div key={i} style={{ 
            background: `linear-gradient(135deg, ${col}22, transparent)`, 
            border: `1px solid ${col}44`, borderRadius: 20, padding: 24, textAlign: 'center', 
            transition: 'all .3s', cursor: 'default', animation: `fadeSlideUp .4s ease ${i * 0.1}s both`
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = `0 16px 40px ${col}33`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
            <div style={{ fontSize: 40, marginBottom: 12, filter: `drop-shadow(0 0 15px ${col}66)` }}>{ico}</div>
            <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 32, color: '#fff' }}>{val}</div>
            <div style={{ fontSize: 13, fontWeight: 800, color: col, textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>{lbl}</div>
          </div>
        ))}
      </div>

      {/* 2. THE ROSTER MATRIX */}
      <div style={{ background: BG, backdropFilter: 'blur(24px)', border: `1px solid ${BRD}`, borderRadius: 24, padding: 24, marginBottom: 32 }}>
        <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 18, color: '#fff', fontWeight: 900, margin: '0 0 20px' }}>
          👨‍🎓 Deep-Scan Class Roster
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {students.map((s, idx) => {
            const isSel = selStudent === s._id;
            return (
              <div key={s._id} style={{
                background: isSel ? 'rgba(124,58,237,.15)' : 'rgba(0,0,0,.3)',
                border: `1px solid ${isSel ? '#7c3aed' : BRD}`,
                borderRadius: 16, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                transition: 'all .3s', animation: `fadeSlideUp .3s ease ${idx * 0.05}s both`,
                boxShadow: isSel ? '0 0 30px rgba(124,58,237,.2)' : 'none'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#7c3aed33', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 900, color: '#a855f7', overflow: 'hidden' }}>
                    {s.userId?.profilePhoto ? <img src={s.userId.profilePhoto} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} /> : (s.name || s.userId?.name || '?')[0]}
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#fff', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{s.name || s.userId?.name}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,.5)', fontWeight: 600, display: 'flex', gap: 10, marginTop: 4 }}>
                      <span>⭐ {s.stars || 0}</span>
                      <span>🏅 {s.totalBadges || 0}</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => setSelStudent(s._id)} style={{
                  padding: '8px 16px', borderRadius: 20, 
                  background: isSel ? '#7c3aed' : 'rgba(255,255,255,.05)',
                  border: isSel ? 'none' : `1px solid ${BRD}`,
                  color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer', transition: 'all .2s',
                  animation: isSel ? 'neonPulse 2s infinite' : 'none'
                }}>
                  {isSel ? 'ACTIVE' : '🔍 CHECK'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. DRILL-DOWN PORTAL */}
      <div ref={portalRef}>
        {selStudent && <DrillDownPortal studentId={selStudent} studentObj={students.find(s => s._id === selStudent)} />}
      </div>
      
    </div>
  );
}

function DrillDownPortal({ studentId, studentObj }) {
  const { data: progRes, isLoading: pL } = useQuery({ refetchInterval: 1000, 
    queryKey: ['teacherStudentProgress', studentId],
    queryFn: () => getProgressByStudent(studentId)
  });
  
  const { data: rwdRes, isLoading: rL } = useQuery({ refetchInterval: 1000, 
    queryKey: ['teacherStudentRewards', studentId],
    queryFn: () => getStudentRewardsAndBadges(studentId)
  });

  if (pL || rL) return (
    <div style={{ textAlign: 'center', padding: 80, color: '#7c3aed', fontWeight: 800, fontSize: 18, animation: 'fadeSlideUp .3s ease' }}>
      Decrypting Telemetry for {studentObj?.userId?.name}...
    </div>
  );

  const progressLine = progRes?.data?.progress || [];
  const badges = rwdRes?.data?.badges || [];
  const name = studentObj?.userId?.name || 'Student';

  return (
    <div style={{ background: 'rgba(10,5,20,.6)', backdropFilter: 'blur(30px)', border: `1px solid #7c3aed55`, borderRadius: 24, padding: 32, animation: 'fadeSlideUp .4s ease', boxShadow: '0 20px 50px rgba(0,0,0,.5), inset 0 0 100px rgba(124,58,237,.05)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32, borderBottom: `1px solid ${BRD}`, paddingBottom: 24 }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, color: '#fff', boxShadow: '0 0 20px rgba(124,58,237,.5)' }}>
          {studentObj?.userId?.profilePhoto ? <img src={studentObj.userId.profilePhoto} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}} /> : name[0]}
        </div>
        <div>
          <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 28, color: '#fff', margin: 0 }}>{name}'s Telemetry</h2>
          <p style={{ color: '#a855f7', fontSize: 14, fontWeight: 800, margin: '4px 0 0' }}>Total Level {studentObj?.level || 1} • {studentObj?.streak || 0} Day Streak 🔥</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 32 }}>
        
        {/* LEFT COL: HISTORY LOG */}
        <div>
           <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 16, color: '#fff', fontWeight: 900, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
             <span style={{ fontSize: 20 }}>📈</span> Activity Progress Log
           </h3>
           <div style={{ background: 'rgba(0,0,0,.3)', border: `1px solid ${BRD}`, borderRadius: 16, padding: 16, maxHeight: 400, overflowY: 'auto' }}>
             {progressLine.length === 0 ? (
                <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,.3)', fontWeight: 600 }}>No activities logged yet.</div>
             ) : progressLine.map((p, i) => (
               <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', borderBottom: i < progressLine.length - 1 ? `1px solid ${BRD}` : 'none' }}>
                 <div>
                   <div style={{ fontSize: 13, fontWeight: 800, color: '#e2e8f0' }}>{p.activityId?.title || 'Unknown Activity'}</div>
                   <div style={{ fontSize: 11, color: 'rgba(255,255,255,.4)', marginTop: 2 }}>{new Date(p.sessionDate).toLocaleDateString()}</div>
                 </div>
                 <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                   <div style={{ background: p.accuracy >= 80 ? '#10b98122' : p.accuracy >= 50 ? '#f59e0b22' : '#ef444422', color: p.accuracy >= 80 ? '#10b981' : p.accuracy >= 50 ? '#f59e0b' : '#ef4444', padding: '4px 8px', borderRadius: 8, fontSize: 12, fontWeight: 900 }}>
                     {p.accuracy}% Acc
                   </div>
                   <div style={{ background: '#fbbf2422', color: '#fbbf24', padding: '4px 8px', borderRadius: 8, fontSize: 12, fontWeight: 900 }}>
                     +{p.starsEarned || 0} ⭐
                   </div>
                 </div>
               </div>
             ))}
           </div>
        </div>

        {/* RIGHT COL: UNLOCKED BADGES */}
        <div>
           <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 16, color: '#fff', fontWeight: 900, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
             <span style={{ fontSize: 20 }}>🏅</span> Unlocked Trophies & Badges
           </h3>
           <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 16 }}>
             {badges.length === 0 ? (
                <div style={{ gridColumn: '1 / -1', padding: 40, textAlign: 'center', color: 'rgba(255,255,255,.3)', fontWeight: 600, background: 'rgba(0,0,0,.3)', borderRadius: 16, border: `1px solid ${BRD}` }}>
                  Currently no badges unlocked.
                </div>
             ) : badges.map((sb, i) => {
               const b = sb.badgeId;
               return (
                 <div key={i} style={{ 
                   background: 'linear-gradient(180deg, rgba(255,255,255,.05), rgba(0,0,0,.4))', 
                   border: `1px solid ${BRD}`, borderRadius: 16, padding: 16, textAlign: 'center',
                   transition: 'all .3s', cursor: 'default', animation: `fadeSlideUp .3s ease ${i * 0.1}s both`
                 }}
                   onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px) scale(1.05)'; e.currentTarget.style.background = 'linear-gradient(180deg, rgba(124,58,237,.15), rgba(0,0,0,.6))'; e.currentTarget.style.borderColor = '#7c3aed88'; }}
                   onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.background = 'linear-gradient(180deg, rgba(255,255,255,.05), rgba(0,0,0,.4))'; e.currentTarget.style.borderColor = BRD; }}>
                   <img src={b?.imageUrl} alt={b?.name} style={{ width: 64, height: 64, objectFit: 'contain', marginBottom: 12, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.5))' }} />
                   <div style={{ fontSize: 12, fontWeight: 900, color: '#fff', lineHeight: 1.2 }}>{b?.name || 'Mystery Badge'}</div>
                   <div style={{ fontSize: 9, color: 'rgba(255,255,255,.4)', marginTop: 6, fontWeight: 600 }}>Earned: {new Date(sb.earnedAt).toLocaleDateString()}</div>
                 </div>
               );
             })}
           </div>
        </div>

      </div>
    </div>
  );
}
