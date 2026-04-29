import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getStudents, sendParentMessage, getParentMessages } from '../../services/teacherService';
import toast from 'react-hot-toast';

const C = '#d97706';
const GRADIENT = 'linear-gradient(135deg, #d97706, #f59e0b)';
const BG = 'rgba(15,15,25,.6)';
const BRD = 'rgba(255,255,255,.08)';

const MSG_TYPES = [
  { id: 'general',       label: 'General',       icon: '💬', color: '#6366f1' },
  { id: 'alert',         label: 'Alert',         icon: '🚨', color: '#ef4444' },
  { id: 'reminder',      label: 'Reminder',      icon: '⏰', color: '#f59e0b' },
  { id: 'appreciation',  label: 'Appreciation',  icon: '🌟', color: '#10b981' },
  { id: 'concern',       label: 'Concern',       icon: '⚠️', color: '#f97316' },
];

export default function TeacherParentMessages() {
  const queryClient = useQueryClient();
  const [selStudent, setSelStudent] = useState(null);
  const [hov, setHov] = useState(null);
  const [stdSearch, setStdSearch] = useState('');
  const chatEndRef = useRef(null);

  // Composer
  const [msg, setMsg] = useState('');
  const [subject, setSubject] = useState('');
  const [msgType, setMsgType] = useState('general');
  const [priority, setPriority] = useState('normal');
  const [showOptions, setShowOptions] = useState(false);

  const { data: stdRes, isLoading: sLoad } = useQuery({ refetchInterval: 1000,  queryKey: ['teacherStudents'], queryFn: getStudents });
  const students = stdRes?.data?.students || [];

  const { data: msgRes, isLoading: mLoad } = useQuery({ refetchInterval: 1000, 
    queryKey: ['parentMessages', selStudent?._id],
    queryFn: () => getParentMessages(selStudent?._id),
    enabled: !!selStudent
  });
  const history = msgRes?.data?.messages || [];

  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const sendMut = useMutation({
    mutationFn: (payload) => sendParentMessage(payload),
    onSuccess: () => {
      toast.success(`Message delivered to ${selStudent.userId?.name}'s parent! 📬`);
      setMsg(''); setSubject(''); setMsgType('general'); setPriority('normal'); setShowOptions(false);
      queryClient.invalidateQueries(['parentMessages', selStudent._id]);
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to transmit message.')
  });

  const handleSend = (e) => {
    e?.preventDefault();
    if (!selStudent || !msg.trim()) return toast.error('Enter a valid message.');
    sendMut.mutate({ studentId: selStudent._id, message: msg.trim(), subject: subject.trim(), type: msgType, priority });
  };

  const hasParent = (s) => !!s.parentId;

  const filtered = students.filter(s => {
    const nm = (s.name || s.userId?.name || '').toLowerCase();
    return nm.includes(stdSearch.toLowerCase());
  });

  const typeConfig = MSG_TYPES.find(t => t.id === msgType) || MSG_TYPES[0];

  if (sLoad) return <div style={{ textAlign: 'center', padding: 80, color: C, fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 20, fontWeight: 800 }}>Establishing Connection...</div>;

  return (
    <div style={{ fontFamily: "'Inter',sans-serif", display: 'flex', gap: 24, height: 'calc(100vh - 120px)', minHeight: 600 }}>
      <style>{`
        @keyframes slideIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes pulse { 0%,100%{opacity:1}50%{opacity:.5} }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,.1); border-radius: 10px; }
      `}</style>

      {/* ═══ LEFT — STUDENT ROSTER ═══ */}
      <div style={{ width: 320, background: BG, backdropFilter: 'blur(24px)', border: `1px solid ${BRD}`, borderRadius: 24, display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0, boxShadow: '0 20px 40px rgba(0,0,0,.3)' }}>
        
        <div style={{ padding: '24px 24px 16px', borderBottom: `1px solid ${BRD}`, background: 'rgba(255,255,255,.02)' }}>
          <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 22, color: '#fff', margin: '0 0 4px' }}>📨 Parent Messages</h2>
          <p style={{ color: 'rgba(255,255,255,.4)', fontSize: 13, margin: '0 0 16px', fontWeight: 600 }}>Direct line to guardians</p>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(0,0,0,.3)', border: `1px solid ${BRD}`, borderRadius: 14, padding: '0 14px' }}>
            <span style={{ fontSize: 16 }}>🔍</span>
            <input type="text" placeholder="Find student..." value={stdSearch} onChange={e => setStdSearch(e.target.value)}
              style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: 13, fontWeight: 600, padding: '12px 0', fontFamily: "'Inter',sans-serif" }} />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {filtered.map(s => {
            const isSel = selStudent?._id === s._id;
            const linked = hasParent(s);
            return (
              <div key={s._id} onClick={() => linked && setSelStudent(s)}
                onMouseEnter={() => setHov(s._id)} onMouseLeave={() => setHov(null)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 18, cursor: linked ? 'pointer' : 'not-allowed',
                  background: isSel ? `${C}22` : hov === s._id ? 'rgba(255,255,255,.04)' : 'transparent',
                  border: `1px solid ${isSel ? C : 'transparent'}`, transition: 'all .3s', opacity: linked ? 1 : 0.4,
                }}>
                <div style={{ position: 'relative' }}>
                  <div style={{ width: 42, height: 42, borderRadius: '50%', background: C + '33', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 900, color: '#fbbf24', overflow: 'hidden' }}>
                    {s.userId?.profilePhoto ? <img src={s.userId.profilePhoto} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} /> : (s.name || s.userId?.name || '?')[0]}
                  </div>
                  <div style={{ position: 'absolute', bottom: -1, right: -1, width: 12, height: 12, borderRadius: 6, background: linked ? '#10b981' : '#ef4444', border: '2px solid #161622' }} />
                </div>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#e2e8f0', fontFamily: "'Plus Jakarta Sans',sans-serif", whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    {s.name || s.userId?.name}
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.35)', fontWeight: 600 }}>
                    {linked ? '🔗 Parent linked' : '❌ No parent'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══ RIGHT — MESSAGING THREAD ═══ */}
      <div style={{ flex: 1, background: BG, backdropFilter: 'blur(24px)', border: `1px solid ${BRD}`, borderRadius: 24, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,.3)' }}>
        
        {!selStudent ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', animation: 'scaleIn .5s ease' }}>
            <div style={{ width: 120, height: 120, borderRadius: 60, background: 'rgba(255,255,255,.02)', border: `1px solid ${BRD}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, marginBottom: 24 }}>📨</div>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 28, color: '#fff', margin: '0 0 12px' }}>Parent Messaging Hub</h3>
            <p style={{ color: 'rgba(255,255,255,.45)', fontSize: 15, textAlign: 'center', maxWidth: 340, fontWeight: 600, lineHeight: 1.6 }}>
              Select a student from the roster. Messages will be delivered directly to their parent's dashboard instantly.
            </p>
          </div>
        ) : (
          <>
            {/* HEADER BAR */}
            <div style={{ padding: '18px 24px', borderBottom: `1px solid ${BRD}`, background: 'rgba(255,255,255,.02)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', animation: 'slideIn .3s ease' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 16, background: C + '33', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, color: '#fbbf24', overflow: 'hidden' }}>
                  {selStudent.userId?.profilePhoto ? <img src={selStudent.userId.profilePhoto} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} /> : (selStudent.name || selStudent.userId?.name || '?')[0]}
                </div>
                <div>
                  <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 18, color: '#fff', margin: 0, fontWeight: 900 }}>
                    {selStudent.name || selStudent.userId?.name}
                    <span style={{ fontSize: 12, color: 'rgba(255,255,255,.4)', fontWeight: 600, marginLeft: 8 }}>→ Parent</span>
                  </h3>
                  <div style={{ fontSize: 12, color: '#10b981', fontWeight: 700, marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 6, height: 6, borderRadius: 3, background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
                    Parent Bridge Established
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ padding: '6px 14px', borderRadius: 20, background: 'rgba(255,255,255,.05)', fontSize: 12, fontWeight: 800, color: '#fbbf24' }}>
                  {history.length} Messages
                </div>
              </div>
            </div>

            {/* THREAD HISTORY */}
            <div style={{ flex: 1, padding: 24, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
              {mLoad ? (
                <div style={{ color: 'rgba(255,255,255,.4)', textAlign: 'center', fontWeight: 800, padding: 40 }}>Loading thread history...</div>
              ) : history.length === 0 ? (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ fontSize: 48, opacity: 0.4, marginBottom: 16 }}>📭</div>
                  <div style={{ color: 'rgba(255,255,255,.4)', fontWeight: 800, fontSize: 16 }}>No messages yet</div>
                  <div style={{ color: 'rgba(255,255,255,.25)', fontSize: 13, marginTop: 4 }}>Start the conversation with the parent below.</div>
                </div>
              ) : (
                [...history].reverse().map((m, idx) => {
                  const tc = MSG_TYPES.find(t => t.id === m.type) || MSG_TYPES[0];
                  const isTeacherMsg = (m.senderRole || 'teacher') === 'teacher';
                  const bubbleBg = isTeacherMsg ? `linear-gradient(135deg, ${tc.color}, ${tc.color}cc)` : 'linear-gradient(135deg, rgba(255,255,255,.08), rgba(255,255,255,.04))';
                  const bubbleRadius = isTeacherMsg ? '24px 24px 4px 24px' : '4px 24px 24px 24px';
                  return (
                    <div key={m._id} style={{ display: 'flex', flexDirection: 'column', alignItems: isTeacherMsg ? 'flex-end' : 'flex-start', animation: `slideIn .4s ease ${idx * 0.04}s both` }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,.25)', marginBottom: 8, marginRight: isTeacherMsg ? 4 : 0, marginLeft: isTeacherMsg ? 0 : 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>{new Date(m.createdAt).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                        {m.priority === 'urgent' && <span style={{ background: '#ef444420', color: '#ef4444', padding: '2px 8px', borderRadius: 8, fontSize: 10, fontWeight: 900 }}>🔥 URGENT</span>}
                      </div>
                      
                      <div style={{ background: bubbleBg, border: isTeacherMsg ? 'none' : '1px solid rgba(255,255,255,.1)', padding: '16px 20px', borderRadius: bubbleRadius, maxWidth: '80%', boxShadow: `0 12px 24px ${isTeacherMsg ? `${tc.color}22` : 'rgba(0,0,0,.15)'}`, position: 'relative' }}>
                        {m.subject && <div style={{ fontSize: 12, fontWeight: 900, color: isTeacherMsg ? 'rgba(255,255,255,.7)' : '#93c5fd', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>{tc.icon} {m.subject}</div>}
                        <p style={{ margin: 0, color: '#fff', fontSize: 15, lineHeight: 1.6, fontWeight: 500, wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{m.message}</p>
                        <div style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ background: 'rgba(0,0,0,.2)', padding: '3px 10px', borderRadius: 8, fontSize: 10, fontWeight: 800, color: '#fff', textTransform: 'capitalize' }}>{m.type}</span>
                          {isTeacherMsg && (
                            <span style={{ fontSize: 11, color: m.isRead ? '#86efac' : 'rgba(255,255,255,.65)', fontWeight: 800 }}>
                              {m.isRead ? '✓✓ Read' : '✓ Sent'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            {/* COMPOSER */}
            <div style={{ padding: 20, borderTop: `1px solid ${BRD}`, background: 'rgba(0,0,0,.2)' }}>
              
              {showOptions && (
                <div style={{ marginBottom: 16, padding: 16, background: 'rgba(255,255,255,.03)', borderRadius: 16, border: `1px solid ${BRD}`, animation: 'slideIn .2s ease' }}>
                  
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,.4)', letterSpacing: 1, marginBottom: 8, display: 'block' }}>SUBJECT LINE (OPTIONAL)</label>
                    <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="E.g., Weekly Progress Update"
                      style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,.3)', border: `1px solid ${BRD}`, borderRadius: 12, color: '#fff', fontSize: 13, outline: 'none', fontWeight: 600 }} />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <label style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,.4)', letterSpacing: 1, marginBottom: 8, display: 'block' }}>MESSAGE TYPE</label>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {MSG_TYPES.map(t => (
                          <button key={t.id} onClick={() => setMsgType(t.id)} style={{
                            padding: '6px 12px', borderRadius: 10, border: `1px solid ${msgType === t.id ? t.color : BRD}`,
                            background: msgType === t.id ? t.color : 'rgba(0,0,0,.2)', color: msgType === t.id ? '#fff' : 'rgba(255,255,255,.5)',
                            fontSize: 11, fontWeight: 800, cursor: 'pointer', transition: 'all .2s', display: 'flex', alignItems: 'center', gap: 4
                          }}>
                            {t.icon} {t.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,.4)', letterSpacing: 1, marginBottom: 8, display: 'block' }}>PRIORITY</label>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {[{ id: 'normal', label: 'Normal', color: '#10b981' }, { id: 'high', label: 'High', color: '#f59e0b' }, { id: 'urgent', label: 'Urgent', color: '#ef4444' }].map(p => (
                          <button key={p.id} onClick={() => setPriority(p.id)} style={{
                            flex: 1, padding: '8px', borderRadius: 10, border: `1px solid ${priority === p.id ? p.color : BRD}`,
                            background: priority === p.id ? p.color : 'rgba(0,0,0,.2)', color: priority === p.id ? '#fff' : 'rgba(255,255,255,.5)',
                            fontSize: 11, fontWeight: 800, cursor: 'pointer', transition: 'all .2s'
                          }}>
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                <button type="button" onClick={() => setShowOptions(p => !p)} style={{
                  width: 48, height: 48, borderRadius: 16, background: showOptions ? C : 'rgba(255,255,255,.05)',
                  border: `1px solid ${BRD}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
                  cursor: 'pointer', transition: 'all .3s', flexShrink: 0, boxShadow: showOptions ? `0 0 15px ${C}44` : 'none'
                }}>
                  {showOptions ? '⚙️' : '➕'}
                </button>

                <div style={{ flex: 1, background: 'rgba(255,255,255,.03)', border: `1px solid ${BRD}`, borderRadius: 24, padding: '10px 16px', display: 'flex', alignItems: 'center' }}>
                  <textarea value={msg} onChange={e => setMsg(e.target.value)} placeholder={`Message ${selStudent.userId?.name}'s parent...`} rows={1}
                    style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', fontSize: 15, outline: 'none', resize: 'none', fontFamily: "'Inter',sans-serif", fontWeight: 500, minHeight: 24, paddingTop: 6 }}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e); } }}
                  />
                </div>

                <button type="button" onClick={handleSend} disabled={sendMut.isPending} style={{
                  padding: '0 24px', height: 48, borderRadius: 24, 
                  background: msg.trim() ? GRADIENT : 'rgba(255,255,255,.05)',
                  border: 'none', color: msg.trim() ? '#fff' : 'rgba(255,255,255,.3)',
                  fontWeight: 900, fontSize: 14, cursor: msg.trim() ? 'pointer' : 'not-allowed',
                  fontFamily: "'Plus Jakarta Sans',sans-serif", display: 'flex', alignItems: 'center', gap: 8,
                  transition: 'all .3s', flexShrink: 0, boxShadow: msg.trim() ? `0 10px 20px ${C}44` : 'none'
                }}>
                  {sendMut.isPending ? '⏳' : '📬 Send'}
                </button>
              </div>
              {msg.trim() && <div style={{ textAlign: 'right', fontSize: 10, color: 'rgba(255,255,255,.25)', marginTop: 8, marginRight: 24 }}>Press Enter to dispatch • Type: {typeConfig.icon} {typeConfig.label}</div>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
