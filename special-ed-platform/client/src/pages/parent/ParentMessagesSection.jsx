import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getParentMessages, sendParentReply } from '../../services/parentService';
import toast from 'react-hot-toast';

const C = '#0891b2';
const BG = 'rgba(15,25,20,.6)';
const BRD = 'rgba(255,255,255,.08)';

export default function ParentMessagesSection({ user, darkMode }) {
  const queryClient = useQueryClient();
  const [selTeacher, setSelTeacher] = useState(null);
  const chatEndRef = useRef(null);
  const [replyText, setReplyText] = useState('');

  const { data: routeRes, isLoading } = useQuery({ refetchInterval: 1000,
    queryKey: ['parentMessagesList'],
    queryFn: getParentMessages,
    refetchInterval: 1000
  });

  const messages = routeRes?.data?.messages || [];

  // Group messages by Teacher
  const threads = {};
  messages.forEach(m => {
    const tid = String(m.teacherId?._id);
    if (!threads[tid]) {
      threads[tid] = {
        teacher: m.teacherId,
        student: m.studentId,
        messages: [],
        unreadCount: 0
      };
    }
    threads[tid].messages.push(m);
    if (!m.isRead && (m.senderRole || 'teacher') === 'teacher') threads[tid].unreadCount++;
  });

  const getMsgType = (type) => {
    switch(type) {
      case 'alert': return { icon: '🚨', label: 'Alert', color: '#ef4444' };
      case 'reminder': return { icon: '⏰', label: 'Reminder', color: '#f59e0b' };
      case 'appreciation': return { icon: '🌟', label: 'Appreciation', color: '#10b981' };
      case 'concern': return { icon: '⚠️', label: 'Concern', color: '#f97316' };
      default: return { icon: '💬', label: 'General', color: '#6366f1' };
    }
  };

  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [selTeacher, messages]);

  const teacherList = Object.values(threads).sort((a,b) => {
    const timeA = new Date(a.messages[a.messages.length - 1]?.createdAt || 0).getTime();
    const timeB = new Date(b.messages[b.messages.length - 1]?.createdAt || 0).getTime();
    return timeB - timeA;
  });

  const sendReplyMut = useMutation({
    mutationFn: (payload) => sendParentReply(payload),
    onSuccess: () => {
      setReplyText('');
      queryClient.invalidateQueries({ queryKey: ['parentMessagesList'], refetchType: 'active' });
      toast.success('Reply sent to teacher');
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to send reply')
  });

  if (isLoading) return <div style={{ textAlign: 'center', padding: 80, color: C, fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 20, fontWeight: 800 }}>Decrypting Secure Channels...</div>;

  return (
    <div style={{ fontFamily: "'Inter',sans-serif", display: 'flex', gap: 24, height: 'calc(100vh - 120px)', minHeight: 600 }}>
      {/* ═══ LEFT — TEACHER ROSTER ═══ */}
      <div style={{ width: 320, background: BG, backdropFilter: 'blur(24px)', border: `1px solid ${BRD}`, borderRadius: 24, display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0, boxShadow: '0 20px 40px rgba(0,0,0,.3)' }}>
        
        <div style={{ padding: '24px 24px 16px', borderBottom: `1px solid ${BRD}`, background: 'rgba(255,255,255,.02)' }}>
          <h2 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 22, color: '#fff', margin: '0 0 4px' }}>📨 Teacher Inbox</h2>
          <p style={{ color: 'rgba(255,255,255,.4)', fontSize: 13, margin: '0', fontWeight: 600 }}>Messages regarding {user?.name}'s progress</p>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {teacherList.length === 0 ? (
             <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,.3)', fontWeight: 600, fontSize: 13 }}>No messages received yet.</div>
          ) : teacherList.map(th => {
            const isSel = selTeacher === th.teacher._id;
            return (
              <div key={th.teacher._id} onClick={() => setSelTeacher(th.teacher._id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 18, cursor: 'pointer',
                  background: isSel ? `${C}22` : 'transparent',
                  border: `1px solid ${isSel ? C : 'transparent'}`, transition: 'all .3s',
                }}>
                <div style={{ position: 'relative' }}>
                  <div style={{ width: 42, height: 42, borderRadius: '50%', background: C + '33', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 900, color: '#22d3ee', overflow: 'hidden' }}>
                    {th.teacher.profilePhoto ? <img src={th.teacher.profilePhoto} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} /> : (th.teacher.name || '?')[0]}
                  </div>
                  {th.unreadCount > 0 && <div style={{ position: 'absolute', top: -4, right: -4, width: 18, height: 18, borderRadius: 9, background: '#ef4444', color: '#fff', fontSize: 10, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{th.unreadCount}</div>}
                </div>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#e2e8f0', fontFamily: "'Plus Jakarta Sans',sans-serif", whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    {th.teacher.name}
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.35)', fontWeight: 600, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {th.messages[0]?.message}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══ RIGHT — MESSAGING THREAD ═══ */}
      <div style={{ flex: 1, background: BG, backdropFilter: 'blur(24px)', border: `1px solid ${BRD}`, borderRadius: 24, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,.3)' }}>
        
        {!selTeacher ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 48, opacity: 0.4, marginBottom: 16 }}>🏫</div>
            <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 24, color: '#fff', margin: '0 0 12px' }}>Inbox securely encrypted</h3>
            <p style={{ color: 'rgba(255,255,255,.45)', fontSize: 15, textAlign: 'center', maxWidth: 300, fontWeight: 600, lineHeight: 1.6 }}>
              Select a teacher on the left to read their direct messages and alerts concerning your child.
            </p>
          </div>
        ) : (
          <>
            {(() => {
               const activeThread = threads[selTeacher];
               const tr = activeThread.teacher;
               return (
                 <>
                   {/* HEADER BAR */}
                   <div style={{ padding: '18px 24px', borderBottom: `1px solid ${BRD}`, background: 'rgba(255,255,255,.02)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                       <div style={{ width: 48, height: 48, borderRadius: 16, background: C + '33', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, color: '#22d3ee', overflow: 'hidden' }}>
                         {tr.profilePhoto ? <img src={tr.profilePhoto} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} /> : (tr.name || '?')[0]}
                       </div>
                       <div>
                         <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 18, color: '#fff', margin: 0, fontWeight: 900 }}>Teacher {tr.name}</h3>
                         <div style={{ fontSize: 12, color: '#3b82f6', fontWeight: 700, marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                           <span style={{ width: 6, height: 6, borderRadius: 3, background: '#3b82f6', boxShadow: '0 0 8px #3b82f6' }} />
                           Instructor
                         </div>
                       </div>
                     </div>
                   </div>

                   {/* THREAD HISTORY */}
                   <div style={{ flex: 1, padding: 24, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
                     {[...activeThread.messages].reverse().map((m, idx) => {
                       const conf = getMsgType(m.type);
                       const isParentMsg = m.senderRole === 'parent';
                       const bubbleBg = isParentMsg ? 'linear-gradient(135deg, #06b6d4, #0891b2)' : `linear-gradient(135deg, ${C}22, ${C}11)`;
                       const bubbleBorder = isParentMsg ? '1px solid rgba(34,211,238,.45)' : `1px solid ${C}44`;
                       return (
                         <div key={m._id} style={{ display: 'flex', flexDirection: 'column', alignItems: isParentMsg ? 'flex-end' : 'flex-start' }}>
                           <div style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,.25)', marginBottom: 8, marginLeft: isParentMsg ? 0 : 4, marginRight: isParentMsg ? 4 : 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                             <span>{new Date(m.createdAt).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                             {m.priority === 'urgent' && <span style={{ background: '#ef444420', color: '#ef4444', padding: '2px 8px', borderRadius: 8, fontSize: 10, fontWeight: 900 }}>🔥 URGENT</span>}
                           </div>
                           
                           <div style={{ background: bubbleBg, border: bubbleBorder, padding: '16px 20px', borderRadius: isParentMsg ? '24px 24px 4px 24px' : '4px 24px 24px 24px', maxWidth: '80%', boxShadow: `0 12px 24px rgba(0,0,0,.15)` }}>
                             {m.subject && <div style={{ fontSize: 12, fontWeight: 900, color: conf.color, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>{conf.icon} {m.subject}</div>}
                             <p style={{ margin: 0, color: '#e2e8f0', fontSize: 15, lineHeight: 1.6, fontWeight: 500, wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{m.message}</p>
                             <div style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
                               <span style={{ background: 'rgba(0,0,0,.3)', padding: '3px 10px', borderRadius: 8, fontSize: 10, fontWeight: 800, color: isParentMsg ? '#a5f3fc' : conf.color, textTransform: 'capitalize' }}>{m.type}</span>
                               {isParentMsg && (
                                 <span style={{ fontSize: 11, color: m.isRead ? '#86efac' : 'rgba(255,255,255,.6)', fontWeight: 800 }}>
                                   {m.isRead ? '✓✓ Read' : '✓ Sent'}
                                 </span>
                               )}
                             </div>
                           </div>
                         </div>
                       );
                     })}
                     <div ref={chatEndRef} />
                   </div>
                   
                   {/* COMPOSER */}
                   <div style={{ padding: '16px 20px', borderTop: `1px solid ${BRD}`, background: 'rgba(0,0,0,.2)' }}>
                     <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
                       <div style={{ flex: 1, background: 'rgba(255,255,255,.03)', border: `1px solid ${BRD}`, borderRadius: 20, padding: '10px 14px', display: 'flex', alignItems: 'center' }}>
                         <textarea
                           value={replyText}
                           onChange={(e) => setReplyText(e.target.value)}
                           placeholder={`Reply to ${tr.name}...`}
                           rows={1}
                           style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', fontSize: 14, outline: 'none', resize: 'none', fontFamily: "'Inter',sans-serif", minHeight: 22 }}
                           onKeyDown={(e) => {
                             if (e.key === 'Enter' && !e.shiftKey) {
                               e.preventDefault();
                               if (!replyText.trim()) return;
                               sendReplyMut.mutate({
                                 studentId: activeThread.student?._id,
                                 message: replyText.trim(),
                                 type: 'general',
                                 priority: 'normal'
                               });
                             }
                           }}
                         />
                       </div>
                       <button
                         type="button"
                         onClick={() => {
                           if (!replyText.trim()) return;
                           sendReplyMut.mutate({
                             studentId: activeThread.student?._id,
                             message: replyText.trim(),
                             type: 'general',
                             priority: 'normal'
                           });
                         }}
                         disabled={sendReplyMut.isPending || !replyText.trim()}
                         style={{
                           height: 42,
                           padding: '0 16px',
                           borderRadius: 20,
                           border: 'none',
                           background: replyText.trim() ? 'linear-gradient(135deg, #06b6d4, #0891b2)' : 'rgba(255,255,255,.05)',
                           color: replyText.trim() ? '#fff' : 'rgba(255,255,255,.3)',
                           fontWeight: 900,
                           cursor: replyText.trim() ? 'pointer' : 'not-allowed'
                         }}
                       >
                         {sendReplyMut.isPending ? 'Sending...' : 'Send'}
                       </button>
                     </div>
                     <div style={{ marginTop: 6, fontSize: 11, color: 'rgba(255,255,255,.4)' }}>Enter to send, Shift+Enter for new line</div>
                   </div>
                 </>
               );
            })()}
          </>
        )}
      </div>
    </div>
  );
}
