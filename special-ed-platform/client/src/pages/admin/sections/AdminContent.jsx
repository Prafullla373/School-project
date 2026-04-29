import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPendingActivities, approveActivity, getWorksheets, deleteWorksheet } from '../../../services/adminService';
import toast from 'react-hot-toast';

const TYPE_COLORS = { puzzle:'#3b82f6', memory:'#7c3aed', pattern:'#10b981', matching:'#f59e0b', sorting:'#ec4899', wordPuzzle:'#0ea5e9', pictureReasoning:'#8b5cf6', spatialVisual:'#06b6d4', findDifference:'#ef4444', colorRecognition:'#84cc16', fineMotor:'#d97706' };
const TYPE_ICONS = { puzzle:'🧩', memory:'🧠', pattern:'🔢', matching:'🔗', sorting:'📊', wordPuzzle:'📝', pictureReasoning:'🖼️', spatialVisual:'👁️', findDifference:'🔍', colorRecognition:'🎨', fineMotor:'✋' };

export default function AdminContent({ cfg, darkMode }) {
  const D = darkMode;
  const tc = D ? '#fff' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.5)' : '#64748b';
  const cardBg = D ? 'rgba(255,255,255,.035)' : '#fff';
  const cardBr = D ? 'rgba(255,255,255,.07)' : '#e2e8f0';
  const qc = useQueryClient();

  const [tab, setTab] = useState('pending');
  const [wsSearch, setWsSearch] = useState('');
  const [hovRow, setHovRow] = useState(null);
  const [delWs, setDelWs] = useState(null);

  const { data: pendRes, isLoading: l1 } = useQuery({ refetchInterval: 1000,  queryKey: ['adminPending'], queryFn: getPendingActivities });
  const { data: wsRes, isLoading: l2 } = useQuery({ refetchInterval: 1000,  queryKey: ['adminWorksheets'], queryFn: getWorksheets });

  const pending = pendRes?.data?.activities || [];
  const worksheets = wsRes?.data?.worksheets || [];

  const filteredWs = useMemo(() => {
    if (!wsSearch.trim()) return worksheets;
    const q = wsSearch.toLowerCase();
    return worksheets.filter(w => (w.title || '').toLowerCase().includes(q) || (w.category || '').toLowerCase().includes(q));
  }, [worksheets, wsSearch]);

  const approveMut = useMutation({
    mutationFn: ({ id, approved }) => approveActivity(id, { isApproved: approved }),
    onSuccess: (_, v) => { toast.success(v.approved ? 'Activity approved!' : 'Activity rejected'); qc.invalidateQueries(['adminPending']); },
    onError: e => toast.error(e.response?.data?.message || 'Action failed')
  });

  const delWsMut = useMutation({
    mutationFn: deleteWorksheet,
    onSuccess: () => { toast.success('Worksheet deleted'); qc.invalidateQueries(['adminWorksheets']); setDelWs(null); },
    onError: e => toast.error(e.response?.data?.message || 'Delete failed')
  });

  const isLoading = l1 || l2;
  if (isLoading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:80, gap:12 }}>
      <div style={{ width:28, height:28, border:`3px solid ${cfg.color}33`, borderTopColor:cfg.color, borderRadius:'50%', animation:'spin .7s linear infinite' }}/>
      <span style={{ color:sc, fontWeight:700 }}>Loading content...</span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ animation:'cardIn .4s ease' }}>
      {/* ═══ SUMMARY CARDS ═══ */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16, marginBottom:24 }}>
        {[
          ['⏳', pending.length, 'Pending Review', '#f59e0b', 'Activities awaiting approval'],
          ['📄', worksheets.length, 'Total Worksheets', '#8b5cf6', 'Available learning content'],
          ['✅', 'N/A', 'Approved Activities', '#10b981', 'Review pending activities below'],
        ].map(([ico,val,lbl,col,sub], i) => (
          <div key={lbl} style={{ background:cardBg, border:`1.5px solid ${cardBr}`, borderRadius:20, padding:'20px', position:'relative', overflow:'hidden', animation:`cardIn .4s ease ${i*60}ms both` }}>
            <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:col, opacity:.5 }}/>
            <div style={{ display:'flex', alignItems:'center', gap:14 }}>
              <div style={{ width:48, height:48, borderRadius:14, background:col+'15', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>{ico}</div>
              <div>
                <div style={{ fontSize:26, fontWeight:900, color:tc, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{val}</div>
                <div style={{ fontSize:13, fontWeight:700, color:sc }}>{lbl}</div>
              </div>
            </div>
            <div style={{ fontSize:11, color:col, fontWeight:700, marginTop:10 }}>↳ {sub}</div>
          </div>
        ))}
      </div>

      {/* ═══ TABS ═══ */}
      <div style={{ display:'flex', gap:8, marginBottom:20 }}>
        {[['pending','⏳ Pending Activities',pending.length],['worksheets','📄 Worksheets',worksheets.length]].map(([id,lbl,cnt]) => {
          const active = tab === id;
          return (
            <button key={id} onClick={() => setTab(id)} style={{ padding:'10px 20px', borderRadius:14, border:`1.5px solid ${active ? cfg.color : cardBr}`, background:active ? cfg.color+'15' : 'transparent', color:active ? cfg.color : sc, fontSize:13, fontWeight:800, cursor:'pointer', transition:'all .25s', display:'flex', alignItems:'center', gap:8 }}>
              {lbl} <span style={{ background:active ? cfg.color+'25' : D ? 'rgba(255,255,255,.06)' : '#f1f5f9', padding:'1px 8px', borderRadius:8, fontSize:11 }}>{cnt}</span>
            </button>
          );
        })}
      </div>

      {/* ═══ PENDING ACTIVITIES ═══ */}
      {tab === 'pending' && (
        <div style={{ background:cardBg, border:`1.5px solid ${cardBr}`, borderRadius:20, overflow:'hidden' }}>
          {pending.length > 0 ? pending.map((a, i) => {
            const col = TYPE_COLORS[a.type] || '#64748b';
            const ico = TYPE_ICONS[a.type] || '🎮';
            const isHov = hovRow === a._id;
            return (
              <div key={a._id} onMouseEnter={() => setHovRow(a._id)} onMouseLeave={() => setHovRow(null)}
                style={{ display:'flex', alignItems:'center', gap:16, padding:'16px 22px', borderBottom:`1px solid ${D ? 'rgba(255,255,255,.04)' : '#f8fafc'}`, background:isHov ? (D ? 'rgba(255,255,255,.03)' : '#f8fafc') : 'transparent', transition:'all .2s', animation:`cardIn .3s ease ${i*40}ms both` }}>
                <div style={{ width:46, height:46, borderRadius:14, background:col+'15', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0, transition:'transform .3s', transform:isHov ? 'scale(1.1) rotate(-5deg)' : 'none' }}>{ico}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:14, fontWeight:800, color:tc, marginBottom:2 }}>{a.title}</div>
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                    <span style={{ fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:6, background:col+'15', color:col, textTransform:'capitalize' }}>{a.type}</span>
                    <span style={{ fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:6, background:D ? 'rgba(255,255,255,.06)' : '#f1f5f9', color:sc }}>{a.difficultyLevel}</span>
                    {a.ageGroup?.map(ag => <span key={ag} style={{ fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:6, background:'#0ea5e915', color:'#0ea5e9' }}>{ag}</span>)}
                  </div>
                  {a.description && <div style={{ fontSize:11, color:sc, marginTop:4, lineHeight:1.4, maxHeight:32, overflow:'hidden' }}>{a.description}</div>}
                </div>
                <div style={{ display:'flex', gap:8, flexShrink:0, opacity:isHov ? 1 : 0.5, transition:'opacity .2s' }}>
                  <button onClick={() => approveMut.mutate({ id:a._id, approved:true })} style={{ padding:'8px 16px', borderRadius:12, border:'none', background:'#10b981', color:'#fff', fontSize:12, fontWeight:800, cursor:'pointer', transition:'all .2s', display:'flex', alignItems:'center', gap:4 }}
                    onMouseEnter={e => e.currentTarget.style.transform='translateY(-2px)'} onMouseLeave={e => e.currentTarget.style.transform='none'}>
                    ✓ Approve
                  </button>
                  <button onClick={() => approveMut.mutate({ id:a._id, approved:false })} style={{ padding:'8px 16px', borderRadius:12, border:`1px solid #ef444440`, background:'transparent', color:'#ef4444', fontSize:12, fontWeight:800, cursor:'pointer', transition:'all .2s' }}
                    onMouseEnter={e => { e.currentTarget.style.background='#ef4444'; e.currentTarget.style.color='#fff'; }} onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#ef4444'; }}>
                    ✗ Reject
                  </button>
                </div>
              </div>
            );
          }) : (
            <div style={{ textAlign:'center', padding:'50px 0' }}>
              <div style={{ fontSize:48, marginBottom:10 }}>🎉</div>
              <div style={{ fontSize:16, fontWeight:800, color:'#10b981' }}>All Clear!</div>
              <div style={{ fontSize:13, color:sc }}>No activities pending approval</div>
            </div>
          )}
        </div>
      )}

      {/* ═══ WORKSHEETS ═══ */}
      {tab === 'worksheets' && (
        <>
          <div style={{ marginBottom:16 }}>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:16, pointerEvents:'none' }}>🔍</span>
              <input placeholder="Search worksheets..." value={wsSearch} onChange={e => setWsSearch(e.target.value)}
                style={{ width:'100%', padding:'12px 14px 12px 42px', borderRadius:14, border:`1.5px solid ${cardBr}`, background:cardBg, color:tc, fontSize:14, outline:'none', boxSizing:'border-box', transition:'border-color .2s' }}
                onFocus={e => e.currentTarget.style.borderColor=cfg.color+'66'} onBlur={e => e.currentTarget.style.borderColor=cardBr}/>
            </div>
          </div>
          <div style={{ background:cardBg, border:`1.5px solid ${cardBr}`, borderRadius:20, overflow:'hidden' }}>
            <div style={{ display:'grid', gridTemplateColumns:'2.5fr 1.5fr 1fr 0.8fr', padding:'14px 22px', background:D ? 'rgba(255,255,255,.03)' : '#f8fafc', borderBottom:`1px solid ${cardBr}` }}>
              {['Worksheet','Category','Difficulty','Actions'].map(h => <div key={h} style={{ fontSize:11, fontWeight:800, color:sc, letterSpacing:.5, textTransform:'uppercase' }}>{h}</div>)}
            </div>
            {filteredWs.length > 0 ? filteredWs.map((w, i) => {
              const isHov = hovRow === w._id;
              return (
                <div key={w._id} onMouseEnter={() => setHovRow(w._id)} onMouseLeave={() => setHovRow(null)}
                  style={{ display:'grid', gridTemplateColumns:'2.5fr 1.5fr 1fr 0.8fr', padding:'12px 22px', alignItems:'center', borderBottom:`1px solid ${D ? 'rgba(255,255,255,.04)' : '#f8fafc'}`, background:isHov ? (D ? 'rgba(255,255,255,.03)' : '#f8fafc') : 'transparent', transition:'background .2s', animation:`cardIn .3s ease ${Math.min(i,10)*30}ms both` }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10, minWidth:0 }}>
                    <div style={{ width:34, height:34, borderRadius:10, background:'#8b5cf615', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>📄</div>
                    <div style={{ minWidth:0 }}>
                      <div style={{ fontSize:13, fontWeight:800, color:tc, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{w.title}</div>
                      <div style={{ fontSize:10, color:sc }}>Created {new Date(w.createdAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div style={{ fontSize:12, color:sc, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{w.category || 'Uncategorized'}</div>
                  <div><span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:8, background:w.difficulty === 'advanced' ? '#ef444415' : w.difficulty === 'medium' ? '#f59e0b15' : '#10b98115', color:w.difficulty === 'advanced' ? '#ef4444' : w.difficulty === 'medium' ? '#f59e0b' : '#10b981', textTransform:'capitalize' }}>{w.difficulty || 'N/A'}</span></div>
                  <div style={{ opacity:isHov ? 1 : 0.4, transition:'opacity .2s' }}>
                    <button onClick={() => setDelWs(w)} title="Delete" style={{ width:32, height:32, borderRadius:10, border:`1px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`, background:'transparent', cursor:'pointer', fontSize:14, color:'#ef4444', display:'flex', alignItems:'center', justifyContent:'center', transition:'all .2s' }}
                      onMouseEnter={e => e.currentTarget.style.background='#ef444415'} onMouseLeave={e => e.currentTarget.style.background='transparent'}>🗑️</button>
                  </div>
                </div>
              );
            }) : (
              <div style={{ textAlign:'center', padding:'40px 0' }}>
                <div style={{ fontSize:36, marginBottom:8 }}>📄</div>
                <div style={{ fontSize:14, fontWeight:700, color:sc }}>No worksheets found{wsSearch ? ` for "${wsSearch}"` : ''}</div>
              </div>
            )}
            <div style={{ padding:'12px 22px', background:D ? 'rgba(255,255,255,.02)' : '#fafbfc', borderTop:`1px solid ${cardBr}` }}>
              <span style={{ fontSize:12, color:sc, fontWeight:700 }}>Showing {filteredWs.length} of {worksheets.length} worksheets</span>
            </div>
          </div>
        </>
      )}

      {/* ═══ DELETE WORKSHEET MODAL ═══ */}
      {delWs && (
        <div style={{ position:'fixed', inset:0, zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(0,0,0,.55)', backdropFilter:'blur(6px)' }}
          onClick={e => { if (e.target === e.currentTarget) setDelWs(null); }}>
          <div style={{ background:D ? '#1a1f2e' : '#fff', borderRadius:24, padding:'28px', width:400, boxShadow:'0 30px 80px rgba(0,0,0,.3)', border:`1px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`, textAlign:'center', animation:'cardIn .3s ease' }}>
            <div style={{ fontSize:48, marginBottom:12 }}>🗑️</div>
            <p style={{ fontSize:14, color:tc, fontWeight:700, margin:'0 0 6px' }}>Delete "<strong>{delWs.title}</strong>"?</p>
            <p style={{ fontSize:12, color:sc, margin:'0 0 24px' }}>This worksheet will be permanently removed.</p>
            <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
              <button onClick={() => setDelWs(null)} style={{ padding:'10px 24px', borderRadius:12, border:`1px solid ${cardBr}`, background:'transparent', color:tc, fontSize:13, fontWeight:700, cursor:'pointer' }}>Cancel</button>
              <button onClick={() => delWsMut.mutate(delWs._id)} style={{ padding:'10px 24px', borderRadius:12, border:'none', background:'#ef4444', color:'#fff', fontSize:13, fontWeight:800, cursor:'pointer' }}>
                {delWsMut.isLoading ? 'Deleting...' : '🗑️ Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
