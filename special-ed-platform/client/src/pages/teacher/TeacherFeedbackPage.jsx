import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getStudents, createFeedback, getStudentFeedback } from '../../services/teacherService';
import toast from 'react-hot-toast';

export default function TeacherFeedbackPage() {
  const queryClient = useQueryClient();
  const [selStudents, setSelStudents] = useState([]);
  
  // Composer state
  const [text, setText] = useState('');
  
  const [hov, setHov] = useState(null);
  const chatEndRef = useRef(null);

  const C = '#6366f1';
  const GRADIENT = 'linear-gradient(135deg, #6366f1, #8b5cf6)';
  const BG_COLOR = 'rgba(15,15,25,.6)';
  const BORDER_C = 'rgba(255,255,255,.08)';

  /* ── DATA STREAMS ── */
  const { data: studentsRes, isLoading: sLoad } = useQuery({ refetchInterval: 1000,  queryKey: ['teacherStudents'], queryFn: getStudents });
  const students = studentsRes?.data?.students || [];

  const isSingleSelection = selStudents.length === 1;
  const activeStudentId = isSingleSelection ? selStudents[0]._id : null;

  const { data: feedbackRes, isLoading: fLoad } = useQuery({ refetchInterval: 1000, 
    queryKey: ['studentFeedback', activeStudentId],
    queryFn: () => getStudentFeedback(activeStudentId),
    enabled: !!activeStudentId
  });
  const history = feedbackRes?.data?.feedback || [];

  useEffect(() => {
    // Scroll chat to bottom when history updates
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [history]);

  /* ── MUTATIONS ── */
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (selStudents.length === 0 || !text.trim()) return toast.error('Empty transmissions or zero students selected.');
    
    setIsSending(true);
    let successCount = 0;
    
    for (const student of selStudents) {
      try {
        await createFeedback({
          studentId: student._id,
          feedbackText: text.trim(),
        });
        successCount++;
      } catch (err) {
        console.error(`Failed to send to ${student.name}`, err);
      }
    }
    
    setIsSending(false);
    if (successCount > 0) {
      toast.success(`Message sent to ${successCount} student(s).`, { icon: '🚀' });
      setText('');
      if (isSingleSelection) {
        queryClient.invalidateQueries(['studentFeedback', activeStudentId]);
      }
    } else {
      toast.error('Failed to dispatch feedback packet.');
    }
  };

  if (sLoad) return <div style={{ textAlign: 'center', padding: 80, color: C, fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 20, fontWeight: 800 }}>Establishing Network Link...</div>;

  return (
    <div style={{ fontFamily: "'Inter',sans-serif", display: 'flex', gap: 24, height: 'calc(100vh - 120px)', minHeight: 600 }}>
      <style>{`
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,.1); border-radius: 10px; }
        @keyframes slideIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(.95); } to { opacity: 1; transform: scale(1); } }
      `}</style>

      {/* ═══ LEFT PANE: ENROLLMENT ROSTER ═══ */}
      <div style={{ 
        width: 320, background: BG_COLOR, backdropFilter: 'blur(24px)', border: `1px solid ${BORDER_C}`, 
        borderRadius: 24, display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0,
        boxShadow: '0 20px 40px rgba(0,0,0,.3)'
      }}>
        <div style={{ padding: '24px 24px 16px', borderBottom: `1px solid ${BORDER_C}`, background: 'rgba(255,255,255,.02)' }}>
          <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 22, color: '#fff', margin: 0 }}>Student Feedback</h2>
          <p style={{ color: 'rgba(255,255,255,.5)', fontSize: 13, margin: '4px 0 0', fontWeight: 600 }}>Message Students & Parents</p>
          <div style={{ marginTop: 12 }}>
            <button 
              onClick={() => selStudents.length === students.length ? setSelStudents([]) : setSelStudents([...students])}
              style={{ width: '100%', padding: '8px', borderRadius: 8, border: `1px solid ${C}55`, background: selStudents.length === students.length ? C : 'transparent', color: '#fff', cursor: 'pointer', fontWeight: 700, transition: 'all .2s' }}
            >
              {selStudents.length === students.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {students.map(s => {
            const isSel = selStudents.some(sel => sel._id === s._id);
            return (
              <div key={s._id} onClick={() => {
                if (isSel) setSelStudents(prev => prev.filter(sel => sel._id !== s._id));
                else setSelStudents(prev => [...prev, s]);
              }}
                onMouseEnter={() => setHov(s._id)} onMouseLeave={() => setHov(null)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '14px', borderRadius: 18, cursor: 'pointer',
                  background: isSel ? `linear-gradient(135deg, ${C}22, ${C}11)` : hov === s._id ? 'rgba(255,255,255,.04)' : 'transparent',
                  border: `1px solid ${isSel ? C : 'transparent'}`,
                  transition: 'all .3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                  transform: isSel ? 'scale(1.02)' : 'scale(1)'
                }}>
                <div style={{ position: 'relative' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: C + '33', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 900, color: '#a5b4fc', overflow: 'hidden', boxShadow: isSel ? `0 0 16px ${C}66` : 'none' }}>
                    {s.userId?.profilePhoto ? <img src={s.userId.profilePhoto} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} /> : (s.name || s.userId?.name || '?')[0]}
                  </div>
                  {/* Status dot */}
                  <div style={{ position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: 6, background: '#10b981', border: '2px solid #161622' }} />
                </div>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: isSel ? '#fff' : '#e2e8f0', fontFamily: "'Plus Jakarta Sans',sans-serif", whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                    {s.name || s.userId?.name}
                  </div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,.4)', fontWeight: 600 }}>Level {s.currentLevel || 1} • {s.disability?.[0] || 'Enrolled'}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══ RIGHT PANE: MESSAGING HUD ═══ */}
      <div style={{ 
        flex: 1, background: BG_COLOR, backdropFilter: 'blur(24px)', border: `1px solid ${BORDER_C}`, 
        borderRadius: 24, display: 'flex', flexDirection: 'column', overflow: 'hidden',
        boxShadow: '0 20px 40px rgba(0,0,0,.3)'
      }}>
        {selStudents.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40, animation: 'scaleIn .5s ease' }}>
            <div style={{ width: 120, height: 120, borderRadius: 60, background: 'rgba(255,255,255,.02)', border: `1px solid ${BORDER_C}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, marginBottom: 24 }}>💬</div>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 28, color: '#fff', margin: '0 0 12px' }}>Communication Hub</h3>
            <p style={{ color: 'rgba(255,255,255,.5)', fontSize: 15, textAlign: 'center', maxWidth: 300, fontWeight: 600, lineHeight: 1.6 }}>
              Select students on the left to send them direct feedback messages.
            </p>
          </div>
        ) : (
          <>
            {/* THREAD HEADER */}
            <div style={{ padding: '20px 24px', borderBottom: `1px solid ${BORDER_C}`, background: 'rgba(255,255,255,.02)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', animation: 'slideIn .3s ease' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                 <div style={{ width: 48, height: 48, borderRadius: 16, background: C + '33', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, color: '#a5b4fc', overflow:'hidden' }}>
                    {isSingleSelection ? (selStudents[0].userId?.profilePhoto ? <img src={selStudents[0].userId.profilePhoto} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} /> : (selStudents[0].name || selStudents[0].userId?.name || '?')[0]) : '👥'}
                 </div>
                 <div>
                   <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 20, color: '#fff', margin: 0, fontWeight: 900 }}>
                     {isSingleSelection ? (selStudents[0].name || selStudents[0].userId?.name) : `${selStudents.length} Students Selected`}
                   </h3>
                   <div style={{ fontSize: 12, color: '#10b981', fontWeight: 800, marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                     <span style={{ width: 6, height: 6, borderRadius: 3, background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
                     Ready to Send Message
                   </div>
                 </div>
               </div>
            </div>

            {/* THREAD HISTORY MAP */}
            <div style={{ flex: 1, padding: 24, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
              {!isSingleSelection ? (
                 <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                   <div style={{ fontSize: 40, opacity: 0.5, marginBottom: 16 }}>📢</div>
                   <div style={{ color: 'rgba(255,255,255,.4)', fontWeight: 800 }}>Broadcast Mode</div>
                   <p style={{ color: 'rgba(255,255,255,.3)', fontSize: 13, marginTop: 8 }}>Your message will be sent to all {selStudents.length} selected students.</p>
                 </div>
              ) : fLoad ? (
                <div style={{ color: 'rgba(255,255,255,.4)', textAlign: 'center', fontWeight: 800, padding: 40 }}>Loading messages...</div>
              ) : history.length === 0 ? (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                   <div style={{ fontSize: 40, opacity: 0.5, marginBottom: 16 }}>🌱</div>
                   <div style={{ color: 'rgba(255,255,255,.4)', fontWeight: 800 }}>No messages yet. Send the first one!</div>
                </div>
              ) : (
                history.map((msg, idx) => (
                  <div key={msg._id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', animation: `slideIn .4s ease ${idx * 0.05}s both` }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,.3)', marginBottom: 8, marginRight: 4 }}>
                      {msg.isRead && <span style={{ color: '#10b981', marginRight: 8 }}>✓✓ Read</span>}
                      {new Date(msg.createdAt).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                    
                    <div style={{ background: GRADIENT, padding: '16px 20px', borderRadius: '24px 24px 4px 24px', maxWidth: '80%', boxShadow: '0 12px 24px rgba(99,102,241,.2)', position: 'relative' }}>
                      <p style={{ margin: 0, color: '#fff', fontSize: 15, lineHeight: 1.6, fontWeight: 500 }}>{msg.feedbackText}</p>
                      
                      {/* Render Student Reactions */}
                      {(msg.reactions?.thumbsUp > 0 || msg.reactions?.smile > 0 || msg.reactions?.star > 0 || msg.reactions?.heart > 0 || msg.isUnderstood) && (
                        <div style={{ position: 'absolute', bottom: -14, right: 16, display: 'flex', gap: 4, background: '#1e1b4b', padding: '2px 8px', borderRadius: 12, border: '1px solid #4338ca', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
                           {msg.isUnderstood && <span style={{ fontSize: 12 }} title="Understood">👍</span>}
                           {msg.reactions?.thumbsUp > 0 && <span style={{ fontSize: 12 }}>👍 {msg.reactions.thumbsUp}</span>}
                           {msg.reactions?.smile > 0 && <span style={{ fontSize: 12 }}>😊 {msg.reactions.smile}</span>}
                           {msg.reactions?.star > 0 && <span style={{ fontSize: 12 }}>⭐ {msg.reactions.star}</span>}
                           {msg.reactions?.heart > 0 && <span style={{ fontSize: 12 }}>❤️ {msg.reactions.heart}</span>}
                        </div>
                      )}
                    </div>
                    <div style={{ height: (msg.reactions?.thumbsUp > 0 || msg.reactions?.smile > 0 || msg.reactions?.star > 0 || msg.reactions?.heart > 0 || msg.isUnderstood) ? 14 : 0 }} />
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>

            {/* MESSAGE COMPOSER */}
            <div style={{ padding: 20, borderTop: `1px solid ${BORDER_C}`, background: 'rgba(0,0,0,.2)' }}>
               <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                 <div style={{ flex: 1, background: 'rgba(255,255,255,.03)', border: `1px solid ${BORDER_C}`, borderRadius: '24px', padding: '10px 16px', display: 'flex', alignItems: 'center' }}>
                   <textarea value={text} onChange={e => setText(e.target.value)} placeholder={`Message ${isSingleSelection ? selStudents[0].userId?.name : 'selected students'}...`} rows={2}
                     style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', fontSize: 15, outline: 'none', resize: 'none', fontFamily: "'Inter',sans-serif", fontWeight: 500, minHeight: 40, paddingTop: 8 }} 
                     onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e); } }}
                   />
                 </div>

                 <button type="button" onClick={handleSubmit} disabled={isSending || !text.trim()} style={{ padding: '0 24px', height: 48, borderRadius: 24, background: text.trim() ? GRADIENT : 'rgba(255,255,255,.05)', border: 'none', color: text.trim() ? '#fff' : 'rgba(255,255,255,.3)', fontWeight: 900, fontSize: 14, cursor: text.trim() ? 'pointer' : 'not-allowed', fontFamily: "'Plus Jakarta Sans',sans-serif", display: 'flex', alignItems: 'center', gap: 8, transition: 'all .3s', flexShrink: 0, boxShadow: text.trim() ? '0 10px 20px rgba(99,102,241,.3)' : 'none', marginBottom: 6 }}>
                   {isSending ? '🛡️' : '🚀 Send'}
                 </button>
               </div>
               {text.trim() && <div style={{ textAlign: 'right', fontSize: 10, color: 'rgba(255,255,255,.3)', marginTop: 8, marginRight: 24 }}>Press Enter to send</div>}
            </div>
          </>
        )}
      </div>

    </div>
  );
}
