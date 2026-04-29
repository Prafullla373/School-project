import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getStudents, getAllProgress, updateStudent } from '../../services/teacherService';
import toast from 'react-hot-toast';

/* ── CONSTANTS ── */
const C = '#6366f1';
const GRADIENT = 'linear-gradient(135deg, #6366f1, #818cf8, #a5b4fc)';
const LEVEL_NAMES = { 1:'Beginner', 2:'Explorer', 3:'Achiever', 4:'Master', 5:'Champion' };
const LEVEL_COLORS = { 1:'#3b82f6', 2:'#10b981', 3:'#f59e0b', 4:'#ef4444', 5:'#7c3aed' };

export default function TeacherStudents() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('All');
  const [filterType, setFilterType] = useState('All');
  const [hoverRow, setHoverRow] = useState(null);
  
  // New State for bulk actions & modals
  const [selectedIds, setSelectedIds] = useState([]);
  const [editModal, setEditModal] = useState(null); // stores student object
  const [notesModal, setNotesModal] = useState(null); // stores student object
  
  /* ── DATA FETCHING ── */
  const { data: studentsRes, isLoading: sLoad } = useQuery({ refetchInterval: 1000,  queryKey: ['teacherStudents'], queryFn: getStudents });
  const { data: pRes } = useQuery({ refetchInterval: 1000,  queryKey: ['teacherProgressAll'], queryFn: getAllProgress });
  
  const rawStudents = studentsRes?.data?.students || [];
  const progressData = pRes?.data?.progress || [];

  const updateMut = useMutation({
    mutationFn: ({id, data}) => updateStudent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['teacherStudents']);
      setEditModal(null);
      setNotesModal(null);
      toast.success('Updated successfully! 🎉');
    },
    onError: () => toast.error('Failed to update student.')
  });

  /* ── DATA COMPUTATION ── */
  const students = useMemo(() => {
    return rawStudents.map(s => {
      const sProg = progressData.filter(p => String(p.studentId?._id) === String(s._id));
      const acc = sProg.length ? Math.round(sProg.reduce((sum, p) => sum + (p.accuracy||0), 0) / sProg.length) : 0;
      const isActiveToday = sProg.some(p => {
        const d = new Date(p.sessionDate);
        const t = new Date();
        return d.getDate() === t.getDate() && d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear();
      });

      return {
        ...s,
        displayName: s.name || s.userId?.name || 'Unknown Student',
        email: s.userId?.email || 'No email',
        photo: s.userId?.profilePhoto || null,
        levelNum: s.currentLevel || 1,
        accuracy: acc,
        recentActivity: isActiveToday ? 'Online Today' : (s.lastActivityDate ? `${Math.floor((Date.now() - new Date(s.lastActivityDate))/86400000)}d ago` : 'Offline'),
      };
    }).filter(s => {
      const matchesSearch = s.displayName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            s.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesLevel = filterLevel === 'All' || s.levelNum.toString() === filterLevel;
      const matchesType = filterType === 'All' || (s.diagnosis?.[0] || 'Other') === filterType;
      return matchesSearch && matchesLevel && matchesType;
    });
  }, [rawStudents, progressData, searchTerm, filterLevel, filterType]);

  const stats = useMemo(() => {
    return {
      total: rawStudents.length,
      activeToday: students.filter(s => s.recentActivity === 'Online Today').length,
      avgAcc: students.length ? Math.round(students.reduce((a, b) => a + b.accuracy, 0) / students.length) : 0
    };
  }, [students, rawStudents]);

  const handleBulkSelect = (id) => {
    if (selectedIds.includes(id)) setSelectedIds(p => p.filter(x => x !== id));
    else setSelectedIds(p => [...p, id]);
  };
  const toggleAll = () => {
    if (selectedIds.length === students.length) setSelectedIds([]);
    else setSelectedIds(students.map(s => s._id));
  };


  /* ── STYLES ── */
  const tc = '#fff', sc = 'rgba(255,255,255,.5)', cb = 'rgba(255,255,255,.04)', brd = 'rgba(255,255,255,.08)';

  if (sLoad) {
    return (
      <div style={{ textAlign:'center', padding:100, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
        <div style={{ fontSize:52, marginBottom:16, animation:'pulse 1.5s infinite' }}>👨‍🎓</div>
        <div style={{ fontSize:20, fontWeight:700, color:'#e8e8f8' }}>Loading Class Roster...</div>
        <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(30px) translateX(-50%); } to { opacity: 1; transform: translateY(0) translateX(-50%); } }
        .std-btn:hover { background: rgba(255,255,255,.15) !important; transform: translateY(-2px); }
        .act-btn:hover { background: rgba(99,102,241,.15) !important; color: #818cf8 !important; }
        .cust-check { appearance: none; width: 18px; height: 18px; border: 2px solid rgba(255,255,255,.3); border-radius: 6px; cursor: pointer; transition: all .2s; }
        .cust-check:checked { background: #6366f1; border-color: #6366f1; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z'/%3E%3C/svg%3E"); background-size: 80%; background-position: center; background-repeat: no-repeat; }
        .premium-select { transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .premium-select:hover { background-color: rgba(255,255,255,0.08) !important; border-color: rgba(99,102,241,0.6) !important; transform: translateY(-2px); box-shadow: 0 8px 16px rgba(0,0,0,0.15); }
      `}</style>

      {/* HEADER SECTION */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24, animation: 'fadeUp .4s ease' }}>
        <div>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 36, color: tc, margin: '0 0 10px', letterSpacing: -.5 }}>Class Roster</h1>
          <p style={{ color: sc, fontSize: 16, margin: 0, fontWeight: 600, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Viewing {students.length} of {stats.total} total students
          </p>
        </div>
        <button onClick={() => navigate('/teacher/students/register')}
          style={{ padding: '14px 28px', borderRadius: 16, border: 'none', background: GRADIENT, color: tc, fontWeight: 800, fontSize: 15, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, transition: 'all .3s', boxShadow: '0 8px 24px rgba(99,102,241,.3)' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'} onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
          <span style={{ fontSize: 20 }}>+</span> Add New Student
        </button>
      </div>

      {/* QUICK STATS & SEARCH BAR */}
      <div style={{ background: cb, border: `1px solid ${brd}`, borderRadius: 24, padding: 24, marginBottom: 24, display: 'flex', gap: 24, alignItems: 'center', animation: 'fadeUp .5s ease' }}>
        <div style={{ flex: 1, display: 'flex', gap: 12 }}>
          <div style={{ position: 'relative', flex: 2 }}>
            <span style={{ position: 'absolute', left: 16, top: 14, fontSize: 18, color: sc }}>🔍</span>
            <input type="text" placeholder="Search by name or email..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '14px 16px 14px 44px', borderRadius: 14, border: `1px solid ${brd}`, background: 'rgba(0,0,0,.2)', color: tc, fontSize: 15, outline: 'none', fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 600, transition: 'all .2s' }}
               />
          </div>
          <select value={filterLevel} onChange={e => setFilterLevel(e.target.value)} className="premium-select"
            style={{ flex: 1, padding: '14px 16px', borderRadius: 14, border: `1px solid ${brd}`, background: 'rgba(0,0,0,.2)', color: tc, fontSize: 14, outline: 'none', fontWeight: 600, cursor: 'pointer', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='rgba(255,255,255,0.4)' viewBox='0 0 12 8'%3E%3Cpath d='M6 8L0 0h12z'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 16px center' }}>
            <option value="All" style={{color:'#000'}}>All Levels</option>
            {Object.keys(LEVEL_NAMES).map(k => <option key={k} value={k} style={{color:'#000'}}>Lv {k} - {LEVEL_NAMES[k]}</option>)}
          </select>
          <select value={filterType} onChange={e => setFilterType(e.target.value)} className="premium-select"
            style={{ flex: 1, padding: '14px 16px', borderRadius: 14, border: `1px solid ${brd}`, background: 'rgba(0,0,0,.2)', color: tc, fontSize: 14, outline: 'none', fontWeight: 600, cursor: 'pointer', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='rgba(255,255,255,0.4)' viewBox='0 0 12 8'%3E%3Cpath d='M6 8L0 0h12z'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 16px center' }}>
            <option value="All" style={{color:'#000'}}>All Needs</option>
            {["ADHD", "Autism Spectrum Disorder", "Learning Disability", "Slow Learner", "Dyslexia", "Dyscalculia", "Other"].map(k => <option key={k} value={k} style={{color:'#000'}}>{k}</option>)}
          </select>
        </div>

        <div style={{ width: 1, height: 40, background: brd, margin: '0 10px' }} />
        
        <div style={{ display: 'flex', gap: 32, paddingRight: 10 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 900, color: '#10b981', letterSpacing: 1.5 }}>ACTIVE TODAY</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: tc, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{stats.activeToday}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 900, color: '#f59e0b', letterSpacing: 1.5 }}>AVG ACCURACY</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: tc, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{stats.avgAcc}%</div>
          </div>
        </div>
      </div>

      {/* ROSTER TABLE */}
      <div style={{ background: cb, border: `1px solid ${brd}`, borderRadius: 24, overflow: 'hidden', animation: 'fadeUp .6s ease', boxShadow: '0 10px 40px rgba(0,0,0,.1)' }}>
        {students.length === 0 ? (
          <div style={{ padding: 80, textAlign: 'center' }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>📭</div>
            <h3 style={{ fontSize: 22, color: tc, margin: '0 0 8px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>No students found</h3>
            <p style={{ color: sc, fontSize: 15, margin: 0 }}>Try adjusting your filters or register a new student.</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: 'rgba(0,0,0,.2)' }}>
              <tr>
                <th style={{ padding: '18px 24px', width: 40 }}>
                  <input type="checkbox" className="cust-check" checked={selectedIds.length === students.length && students.length > 0} onChange={toggleAll} />
                </th>
                {['Student Info', 'Disability', 'Level & Performance', 'Streak', 'Actions'].map((h, i) => (
                  <th key={i} style={{ padding: '18px 24px', fontSize: 12, fontWeight: 800, color: sc, letterSpacing: 1, textTransform: 'uppercase', borderBottom: `1px solid ${brd}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((s) => {
                const lCol = LEVEL_COLORS[s.levelNum];
                const accCol = s.accuracy >= 80 ? '#10b981' : s.accuracy >= 50 ? '#f59e0b' : '#ef4444';
                return (
                  <tr key={s._id} 
                    onMouseEnter={() => setHoverRow(s._id)} onMouseLeave={() => setHoverRow(null)}
                    style={{ background: hoverRow === s._id ? 'rgba(255,255,255,.03)' : (selectedIds.includes(s._id) ? 'rgba(99,102,241,.08)' : 'transparent'), transition: 'all .2s', borderBottom: `1px solid ${brd}` }}>
                    
                    <td style={{ padding: '16px 24px' }}>
                       <input type="checkbox" className="cust-check" checked={selectedIds.includes(s._id)} onChange={() => handleBulkSelect(s._id)} />
                    </td>

                    <td style={{ padding: '16px 24px', cursor: 'pointer' }} onClick={() => navigate(`/teacher/students/profiles?id=${s._id}`)}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div style={{ width: 44, height: 44, borderRadius: 14, background: `${C}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 900, color: C, flexShrink: 0, overflow: 'hidden' }}>
                          {s.photo ? <img src={s.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : s.displayName[0]}
                        </div>
                        <div>
                          <div style={{ fontSize: 16, fontWeight: 800, color: tc, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{s.displayName}</div>
                          <div style={{ fontSize: 13, color: sc }}>Roll: {s.rollNumber || 'N/A'} • {s.email}</div>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                        <span style={{ fontSize: 12, fontWeight: 800, color: tc }}>{s.diagnosis?.[0] || 'Not specified'}</span>
                      </div>
                      <div style={{ fontSize: 12, color: '#fcd34d', fontWeight:600 }}>{s.cognitiveLevel?.toUpperCase() || ''}</div>
                    </td>

                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 900, background: lCol+'20', color: lCol, borderRadius: 8, padding: '4px 10px' }}>
                          Lv {s.levelNum}
                        </span>
                        <span style={{ fontSize: 13, fontWeight: 800, color: accCol }}>{s.accuracy}% Acc</span>
                        <span style={{ fontSize: 13, fontWeight: 800, color: '#fbbf24' }}>⭐ {s.totalStars || 0}</span>
                      </div>
                      <div style={{ width: 140, height: 6, background: 'rgba(0,0,0,.3)', borderRadius: 10, overflow: 'hidden' }}>
                        <div style={{ width: `${s.accuracy}%`, height: '100%', background: accCol, borderRadius: 10 }} />
                      </div>
                    </td>

                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 16 }}>🔥</span>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: tc }}>{s.streakDays || 0} Days</div>
                          <div style={{ fontSize: 11, color: s.recentActivity === 'Online Today' ? '#10b981' : sc, fontWeight: s.recentActivity === 'Online Today' ? 800 : 500 }}>
                            {s.recentActivity}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: hoverRow === s._id ? 1 : 0.6, transition: 'all .2s' }}>
                        <button className="act-btn" onClick={() => setEditModal(s)} title="Edit Profile"
                          style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,.05)', border: `1px solid ${brd}`, color: tc, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all .2s' }}>
                          ✏️
                        </button>
                        <button className="act-btn" onClick={() => setNotesModal(s)} title="Teacher Notes"
                          style={{ width: 36, height: 36, borderRadius: 10, background: s.notes ? '#fbbf2420' : 'rgba(255,255,255,.05)', border: `1px solid ${s.notes ? '#fbbf2440' : brd}`, color: tc, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all .2s' }}>
                          🗒️
                        </button>
                        <button className="act-btn" onClick={() => navigate(`/teacher/students/profiles?id=${s._id}`)} title="Deep Dive"
                          style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,.05)', border: `1px solid ${brd}`, color: tc, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all .2s' }}>
                          🗂️
                        </button>
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* FLOATING ACTION BAR FOR BULK ACTIONS */}
      {selectedIds.length > 0 && (
        <div style={{ position: 'fixed', bottom: 40, left: '50%', transform: 'translateX(-50%)', background: 'rgba(15,23,42,.95)', backdropFilter: 'blur(20px)', border: `1px solid rgba(255,255,255,.1)`, padding: '16px 32px', borderRadius: 100, display: 'flex', alignItems: 'center', gap: 32, boxShadow: '0 20px 60px rgba(0,0,0,.5), 0 0 0 1px rgba(255,255,255,.05)', animation: 'slideUp .4s cubic-bezier(0.175, 0.885, 0.32, 1.275)', zIndex: 100 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 28, height: 28, borderRadius: '50%', background: C, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800 }}>{selectedIds.length}</span>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 15, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Students Selected</span>
          </div>
          <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,.2)' }} />
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => navigate('/teacher/assign-activities')} style={{ padding: '10px 20px', borderRadius: 12, border: 'none', background: 'rgba(255,255,255,.1)', color: '#fff', fontWeight: 800, fontSize: 14, cursor: 'pointer', transition: 'all .2s' }} onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.2)'} onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,.1)'}>
              📋 Bulk Assign Work
            </button>
            <button onClick={() => navigate('/teacher/feedback')} style={{ padding: '10px 20px', borderRadius: 12, border: 'none', background: 'rgba(16,185,129,.2)', color: '#10b981', fontWeight: 800, fontSize: 14, cursor: 'pointer', transition: 'all .2s' }} onMouseEnter={e => e.currentTarget.style.background='rgba(16,185,129,.3)'} onMouseLeave={e => e.currentTarget.style.background='rgba(16,185,129,.2)'}>
              💬 Group Feedback
            </button>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.7)', backdropFilter: 'blur(8px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setEditModal(null)}>
          <div style={{ width: 500, background: '#1e1e2f', border: `1px solid rgba(255,255,255,.1)`, borderRadius: 24, padding: 32, boxShadow: '0 30px 60px rgba(0,0,0,.5)' }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 24, margin: '0 0 24px', letterSpacing: -.5, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 28 }}>✏️</span> Edit Profile: {editModal.displayName}
            </h2>
            <form onSubmit={e => {
               e.preventDefault();
               const fd = new FormData(e.target);
               updateMut.mutate({ id: editModal._id, data: {
                 cognitiveLevel: fd.get('cognitiveLevel'),
                 diagnosis: [fd.get('diagnosis')]
               }});
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                 <div>
                   <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: sc, marginBottom: 8 }}>DIAGNOSIS</label>
                   <select name="diagnosis" defaultValue={editModal.diagnosis?.[0] || "Other"} style={{ width:'100%', padding:'12px 16px', borderRadius:12, border:`1px solid ${brd}`, background:'rgba(0,0,0,.2)', color:tc, fontSize:14, outline:'none' }}>
                     {["ADHD", "Autism Spectrum Disorder", "Learning Disability", "Slow Learner", "Dyslexia", "Dyscalculia", "Other"].map(k => <option key={k} value={k}>{k}</option>)}
                   </select>
                 </div>
                 <div>
                   <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: sc, marginBottom: 8 }}>COGNITIVE LEVEL</label>
                   <select name="cognitiveLevel" defaultValue={editModal.cognitiveLevel || "beginner"} style={{ width:'100%', padding:'12px 16px', borderRadius:12, border:`1px solid ${brd}`, background:'rgba(0,0,0,.2)', color:tc, fontSize:14, outline:'none' }}>
                     <option value="beginner">Beginner</option>
                     <option value="intermediate">Intermediate</option>
                     <option value="advanced">Advanced</option>
                   </select>
                 </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 32 }}>
                <button type="button" onClick={() => setEditModal(null)} style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: 'rgba(255,255,255,.1)', color: tc, fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={updateMut.isPending} style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: C, color: '#fff', fontWeight: 800, cursor: 'pointer' }}>{updateMut.isPending ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TEACHER NOTES MODAL */}
      {notesModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.7)', backdropFilter: 'blur(8px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setNotesModal(null)}>
          <div style={{ width: 500, background: '#1e1e2f', border: `1px solid rgba(255,255,255,.1)`, borderRadius: 24, padding: 32, boxShadow: '0 30px 60px rgba(0,0,0,.5)' }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 24, margin: '0 0 8px', letterSpacing: -.5, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 28 }}>🗒️</span> Private Notes
            </h2>
            <p style={{ color: sc, fontSize: 13, marginBottom: 24, fontWeight: 600 }}>Only visible to teachers. Leave quick remarks on {notesModal.displayName}'s progress.</p>
            <form onSubmit={e => {
               e.preventDefault();
               updateMut.mutate({ id: notesModal._id, data: { notes: e.target.notes.value }});
            }}>
              <textarea name="notes" defaultValue={notesModal.notes || ''} placeholder="Add private observations, milestones, or behavioral notes here..." autoFocus
                style={{ width: '100%', height: 160, padding: 16, borderRadius: 16, border: `1px solid ${brd}`, background: 'rgba(0,0,0,.2)', color: tc, fontSize: 14, outline: 'none', resize: 'none', fontFamily: "'Plus Jakarta Sans',sans-serif", lineHeight: 1.5 }} />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 32 }}>
                <span style={{ fontSize: 12, color: sc, fontWeight: 600 }}>Last edited: {new Date().toLocaleDateString()}</span>
                <div style={{ display: 'flex', gap: 12 }}>
                  <button type="button" onClick={() => setNotesModal(null)} style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: 'rgba(255,255,255,.1)', color: tc, fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
                  <button type="submit" disabled={updateMut.isPending} style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: '#f59e0b', color: '#000', fontWeight: 900, cursor: 'pointer' }}>{updateMut.isPending ? 'Saving...' : 'Save Remarks'}</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
