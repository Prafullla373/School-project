import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getStudents, getDailyAttendance, markAttendance, getAttendanceStats } from '../../services/teacherService';
import toast from 'react-hot-toast';

/* ── CONSTANTS ── */
const C = '#6366f1';
const GRADIENT = 'linear-gradient(135deg, #6366f1, #818cf8, #a5b4fc)';
const STATUS_CONFIG = {
  Present: { color: '#10b981', l: 'Present', i: '✅' },
  Absent:  { color: '#ef4444', l: 'Absent', i: '❌' },
  Late:    { color: '#f59e0b', l: 'Late', i: '⏳' },
  Excused: { color: '#8b5cf6', l: 'Excused', i: '📝' }
};

export default function TeacherAttendance() {
  const queryClient = useQueryClient();
  
  // Date State (Defaults to Today in local YYYY-MM-DD)
  const [dateObj, setDateObj] = useState(new Date());
  const selectedDate = dateObj.toLocaleDateString('en-CA'); // 'YYYY-MM-DD' natively

  const [localRoll, setLocalRoll] = useState({});
  const [hasChanges, setHasChanges] = useState(false);

  /* ── DATA FETCHING ── */
  const { data: stdRes, isLoading: sLoad } = useQuery({ refetchInterval: 1000,  queryKey:['teacherStudents'], queryFn:getStudents });
  const students = stdRes?.data?.students || [];

  const { data: attRes, isLoading: aLoad } = useQuery({ refetchInterval: 1000,  
    queryKey: ['dailyAttendance', selectedDate], 
    queryFn: () => getDailyAttendance(selectedDate) 
  });
  const savedRecords = attRes?.data?.records || [];

  const { data: hRes } = useQuery({ refetchInterval: 1000,  queryKey: ['attendanceStats'], queryFn: getAttendanceStats });
  const historyStats = hRes?.data?.stats || [];

  /* ── SYNC LOCAL ROSTER STATE WITH SAVED DB STATE ── */
  useEffect(() => {
    const roll = {};
    savedRecords.forEach(r => roll[r.studentId] = r.status);
    setLocalRoll(roll);
    setHasChanges(false);
  }, [savedRecords, selectedDate]);

  /* ── MUTATION ── */
  const saveMut = useMutation({
    mutationFn: (records) => markAttendance({ date: selectedDate, records }),
    onSuccess: () => {
      toast.success('Attendance saved for ' + selectedDate);
      setHasChanges(false);
      queryClient.invalidateQueries(['dailyAttendance', selectedDate]);
      queryClient.invalidateQueries(['attendanceStats']);
    },
    onError: () => toast.error('Failed to save attendance.')
  });

  /* ── HANDLERS ── */
  const handleMark = (studentId, status) => {
    setLocalRoll(p => ({ ...p, [studentId]: status }));
    setHasChanges(true);
  };

  const markAllPresent = () => {
    const roll = { ...localRoll };
    students.forEach(s => { if (!roll[s._id]) roll[s._id] = 'Present'; });
    setLocalRoll(roll);
    setHasChanges(true);
  };

  const handleSave = () => {
    const recordsToSave = Object.keys(localRoll).map(id => ({ studentId: id, status: localRoll[id] }));
    if (recordsToSave.length > 0) saveMut.mutate(recordsToSave);
  };

  const handlePrevDay = () => { const d = new Date(dateObj); d.setDate(d.getDate()-1); setDateObj(d); }
  const handleNextDay = () => { const d = new Date(dateObj); d.setDate(d.getDate()+1); setDateObj(d); }
  const handleToday = () => setDateObj(new Date());

  /* ── STATISTICS CALC ── */
  const stats = useMemo(() => {
    let present = 0, absent = 0, late = 0, excused = 0;
    Object.values(localRoll).forEach(s => {
      if (s === 'Present') present++;
      if (s === 'Absent') absent++;
      if (s === 'Late') late++;
      if (s === 'Excused') excused++;
    });
    const marked = present + absent + late + excused;
    const total = students.length;
    const missing = total - marked;
    const presentRate = marked > 0 ? Math.round((present / marked) * 100) : 0;
    
    // SVG Donut Calculations
    const circleCircumference = 2 * Math.PI * 40;
    const activeDash = (present / (total||1)) * circleCircumference;
    return { present, absent, late, excused, marked, total, missing, presentRate, circleCircumference, activeDash };
  }, [localRoll, students]);

  /* ── STYLES ── */
  const tc = '#fff', sc = 'rgba(255,255,255,.5)', cb = 'rgba(255,255,255,.04)', brd = 'rgba(255,255,255,.08)';

  if (sLoad) {
    return (
      <div style={{ textAlign:'center', padding:100, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
        <div style={{ fontSize:52, marginBottom:16, animation:'pulse 1.5s infinite' }}>📅</div>
        <div style={{ fontSize:20, fontWeight:700, color:'#e8e8f8' }}>Loading Class Roster...</div>
        <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeInScale { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .std-card { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .std-card:hover { transform: translateY(-4px); box-shadow: 0 10px 25px rgba(0,0,0,0.2); background: rgba(255,255,255,0.06) !important; border-color: rgba(255,255,255,0.15) !important; }
        .mark-btn { transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); flex: 1; display:flex; align-items:center; justify-content:center; gap:6px; padding: 12px 0; border-radius: 12px; font-weight: 800; font-size: 13px; cursor: pointer; border: 1px solid transparent; background: rgba(255,255,255,0.04); color: ${sc}; }
        .mark-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }
      `}</style>

      {/* HEADER: DATE NAVIGATOR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, animation: 'fadeUp .4s ease' }}>
        <div>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 36, color: tc, margin: '0 0 10px', letterSpacing: -.5 }}>Roll Call</h1>
          <p style={{ color: sc, fontSize: 16, margin: 0, fontWeight: 600, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Securely track and analyze classroom attendance trends.</p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', background: cb, border: `1px solid ${brd}`, borderRadius: 20, padding: 8, gap: 8 }}>
          <button onClick={handlePrevDay} style={{ width: 44, height: 44, borderRadius: 12, border: 'none', background: 'rgba(255,255,255,.05)', color: tc, fontSize: 20, cursor: 'pointer', transition: 'all .2s' }} onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.1)'} onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,.05)'}>‹</button>
          <div style={{ padding: '0 20px', textAlign: 'center', minWidth: 160 }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: C, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 2 }}>{dateObj.toLocaleDateString('en-US', { weekday: 'long' })}</div>
            <div style={{ fontSize: 18, fontWeight: 900, color: tc, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
          </div>
          <button onClick={handleNextDay} style={{ width: 44, height: 44, borderRadius: 12, border: 'none', background: 'rgba(255,255,255,.05)', color: tc, fontSize: 20, cursor: 'pointer', transition: 'all .2s' }} onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.1)'} onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,.05)'}>›</button>
          <button onClick={handleToday} style={{ marginLeft: 8, padding: '0 20px', height: 44, borderRadius: 12, border: 'none', background: 'rgba(99,102,241,.15)', color: '#818cf8', fontWeight: 800, cursor: 'pointer', transition: 'all .2s' }} onMouseEnter={e => e.currentTarget.style.background='rgba(99,102,241,.25)'} onMouseLeave={e => e.currentTarget.style.background='rgba(99,102,241,.15)'}>Today</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 360px', gap: 32, alignItems: 'start' }}>
        
        {/* LEFT COLUMN: INTERACTIVE ROSTER */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, animation: 'fadeUp .5s ease' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 20, color: tc, margin: 0, fontWeight: 800 }}>
              Class List <span style={{ color: sc, fontSize: 15, fontWeight: 600 }}>({students.length} Students)</span>
            </h2>
            <div style={{ display: 'flex', gap: 12 }}>
              <button disabled={stats.marked === stats.total} onClick={markAllPresent} style={{ padding: '10px 20px', borderRadius: 12, border: `1px solid rgba(16,185,129,.3)`, background: 'rgba(16,185,129,.15)', color: '#10b981', fontWeight: 800, fontSize: 13, cursor: stats.marked === stats.total ? 'not-allowed' : 'pointer', opacity: stats.marked === stats.total ? 0.5 : 1, transition: 'all .2s' }}>
                <span style={{marginRight:8}}>⚡</span> Mark Unmarked as Present
              </button>
              {(hasChanges || stats.marked === 0) && (
                <button onClick={handleSave} disabled={saveMut.isPending} style={{ padding: '10px 24px', borderRadius: 12, border: 'none', background: GRADIENT, color: '#fff', fontWeight: 800, fontSize: 13, cursor: 'pointer', transition: 'all .2s', boxShadow: '0 4px 15px rgba(99,102,241,.4)' }}>
                  {saveMut.isPending ? 'Saving...' : 'Save Roll Call'}
                </button>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 16 }}>
            {students.length === 0 ? <p style={{color:sc}}>No students enrolled.</p> : students.map((s, idx) => {
              const mk = localRoll[s._id];
              const isMk = !!mk;
              return (
                <div key={s._id} className="std-card" style={{ background: cb, border: `1px solid ${brd}`, borderRadius: 20, padding: 20, position: 'relative', overflow: 'hidden', animation: `fadeInScale .4s ease ${idx * 0.04}s backwards` }}>
                  
                  {/* Status Glow Bar */}
                  {isMk && (
                    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, background: STATUS_CONFIG[mk].color, transition: 'all .3s ease' }} />
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20, paddingLeft: isMk ? 8 : 0, transition: 'all .3s ease' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: isMk ? STATUS_CONFIG[mk].color+'20' : 'rgba(255,255,255,.05)', color: isMk ? STATUS_CONFIG[mk].color : tc, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 900, overflow: 'hidden', transition: 'all .3s' }}>
                        {s.userId?.profilePhoto ? <img src={s.userId.profilePhoto} alt="" style={{width:'100%', height:'100%', objectFit:'cover'}} /> : (s.name || s.userId?.name || '?')[0]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: tc, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{s.name || s.userId?.name || 'Unknown'}</div>
                      <div style={{ fontSize: 13, color: sc, fontWeight: 600 }}>Roll: {s.rollNumber || 'N/A'} • {s.disability?.[0] || 'General'}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, paddingLeft: isMk ? 8 : 0, transition: 'all .3s ease' }}>
                    {Object.keys(STATUS_CONFIG).map(sk => {
                      const active = mk === sk;
                      const cfg = STATUS_CONFIG[sk];
                      return (
                        <button key={sk} onClick={() => handleMark(s._id, sk)} className="mark-btn"
                          style={{
                            background: active ? cfg.color+'15' : 'rgba(255,255,255,0.03)',
                            transform: active ? 'scale(1.02)' : 'scale(1)',
                            border: active ? `1px solid ${cfg.color}50` : `1px solid transparent`,
                            color: active ? cfg.color : sc,
                            opacity: (isMk && !active) ? 0.3 : 1
                          }}
                          onMouseEnter={e => !active && (e.currentTarget.style.color = cfg.color)} 
                          onMouseLeave={e => !active && (e.currentTarget.style.color = sc)}
                        >
                          <span style={{ fontSize: 14 }}>{cfg.i}</span>
                          {active && sk}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: GRAPHS & HISTORY */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, animation: 'fadeUp .6s ease', position: 'sticky', top: 100 }}>
          
          {/* Today's Roster Statistics */}
          <div style={{ background: cb, border: `1px solid ${brd}`, borderRadius: 24, padding: 24, position: 'relative', overflow: 'hidden' }}>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 18, color: tc, margin: '0 0 24px', fontWeight: 800 }}>Daily Statistics</h3>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 24 }}>
              {/* Animated SVG Donut */}
              <div style={{ position: 'relative', width: 90, height: 90 }}>
                <svg width="90" height="90" viewBox="0 0 90 90" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="45" cy="45" r="40" fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="10" />
                  <circle cx="45" cy="45" r="40" fill="none" stroke="#10b981" strokeWidth="10" 
                    strokeLinecap="round" strokeDasharray={stats.circleCircumference} strokeDashoffset={stats.circleCircumference - stats.activeDash} 
                    style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }} />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: 20, fontWeight: 900, color: tc, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{stats.presentRate}%</span>
                  <span style={{ fontSize: 9, fontWeight: 800, color: '#10b981', letterSpacing: 1, textTransform:'uppercase' }}>Present</span>
                </div>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <span style={{ color: sc, fontSize: 13, fontWeight: 700 }}>Marked</span>
                   <span style={{ color: tc, fontSize: 15, fontWeight: 900 }}>{stats.marked} / {stats.total}</span>
                 </div>
                 <div style={{ width: '100%', height: 6, background: 'rgba(255,255,255,.05)', borderRadius: 10 }}>
                   <div style={{ width: `${(stats.marked/(stats.total||1))*100}%`, height: '100%', background: C, borderRadius: 10, transition: 'width .5s ease' }} />
                 </div>
                 {stats.missing > 0 && <span style={{ color: '#f59e0b', fontSize: 11, fontWeight: 800 }}>⚠️ {stats.missing} unmarked records</span>}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ background: 'rgba(16,185,129,.1)', padding: '12px', borderRadius: 16 }}>
                <div style={{ color: '#10b981', fontSize: 11, fontWeight: 900, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>Present</div>
                <div style={{ color: tc, fontSize: 22, fontWeight: 900, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{stats.present}</div>
              </div>
              <div style={{ background: 'rgba(239,68,68,.1)', padding: '12px', borderRadius: 16 }}>
                <div style={{ color: '#ef4444', fontSize: 11, fontWeight: 900, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>Absent</div>
                <div style={{ color: tc, fontSize: 22, fontWeight: 900, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{stats.absent}</div>
              </div>
            </div>
          </div>

          {/* Historical Trends */}
          <div style={{ background: cb, border: `1px solid ${brd}`, borderRadius: 24, padding: 24, overflow: 'hidden' }}>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 18, color: tc, margin: '0 0 8px', fontWeight: 800 }}>Attendance Trends</h3>
            <p style={{ color: sc, fontSize: 13, margin: '0 0 20px', fontWeight: 600 }}>Past 30 activity dates in database.</p>
            
            {historyStats.length === 0 ? <div style={{ color: sc, fontSize: 13, textAlign: 'center', padding: 20 }}>No historical data calculated.</div> : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {historyStats.slice(-7).reverse().map((h, i) => {
                  const rate = h.total > 0 ? Math.round((h.present / h.total) * 100) : 0;
                  const cColor = rate >= 80 ? '#10b981' : rate >= 50 ? '#f59e0b' : '#ef4444';
                  const dt = new Date(h._id).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 44, fontSize: 12, fontWeight: 800, color: sc, textAlign: 'right' }}>{dt}</div>
                      <div style={{ flex: 1, height: 16, background: 'rgba(255,255,255,.05)', borderRadius: 20, overflow: 'hidden' }}>
                        <div style={{ width: `${rate}%`, height: '100%', background: cColor, borderRadius: 20 }} />
                      </div>
                      <div style={{ width: 32, fontSize: 12, fontWeight: 900, color: cColor, textAlign: 'right' }}>{rate}%</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
