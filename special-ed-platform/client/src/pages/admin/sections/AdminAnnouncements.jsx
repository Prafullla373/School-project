import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAnnouncements, createAnnouncement, deleteAnnouncement } from '../../../services/adminService';
import toast from 'react-hot-toast';

const PRIORITY_CFG = { high: { color: '#ef4444', ico: '🔴', bg: '#ef444412' }, normal: { color: '#3b82f6', ico: '🔵', bg: '#3b82f612' }, low: { color: '#10b981', ico: '🟢', bg: '#10b98112' } };
const AUDIENCE_LABELS = { all: '🌐 Everyone', students: '🎒 Students', parents: '👨‍👩‍👧 Parents', specific: '🎯 Specific' };

export default function AdminAnnouncements({ cfg, darkMode }) {
  const D = darkMode;
  const tc = D ? '#fff' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.5)' : '#64748b';
  const cardBg = D ? 'rgba(255,255,255,.035)' : '#fff';
  const cardBr = D ? 'rgba(255,255,255,.07)' : '#e2e8f0';
  const qc = useQueryClient();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', audience: 'all', priority: 'normal' });
  const [delTarget, setDelTarget] = useState(null);
  const [hovRow, setHovRow] = useState(null);

  const { data: annRes, isLoading } = useQuery({ refetchInterval: 1000,  queryKey: ['adminAnnouncements'], queryFn: getAnnouncements });
  const announcements = annRes?.data?.announcements || [];

  const createMut = useMutation({
    mutationFn: createAnnouncement,
    onSuccess: () => { toast.success('Announcement published!'); qc.invalidateQueries(['adminAnnouncements']); setShowForm(false); setForm({ title: '', content: '', audience: 'all', priority: 'normal' }); },
    onError: e => toast.error(e.response?.data?.message || 'Failed')
  });

  const delMut = useMutation({
    mutationFn: deleteAnnouncement,
    onSuccess: () => { toast.success('Announcement deleted'); qc.invalidateQueries(['adminAnnouncements']); setDelTarget(null); },
    onError: e => toast.error(e.response?.data?.message || 'Failed')
  });

  const inputStyle = { width: '100%', padding: '11px 14px', borderRadius: 12, border: `1px solid ${D ? 'rgba(255,255,255,.1)' : '#e2e8f0'}`, background: D ? 'rgba(0,0,0,.2)' : '#f8fafc', color: tc, fontSize: 14, outline: 'none', boxSizing: 'border-box' };

  if (isLoading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80, gap: 12 }}>
      <div style={{ width: 28, height: 28, border: `3px solid ${cfg.color}33`, borderTopColor: cfg.color, borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
      <span style={{ color: sc, fontWeight: 700 }}>Loading announcements...</span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ animation: 'cardIn .4s ease' }}>
      {/* ═══ HEADER ═══ */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>📢 School Announcements</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: sc }}>Publish messages visible to all platform users</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: '12px 22px', borderRadius: 14, border: 'none', background: showForm ? '#ef4444' : cfg.color, color: '#fff', fontSize: 14, fontWeight: 800, cursor: 'pointer', transition: 'all .2s', display: 'flex', alignItems: 'center', gap: 8 }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
          {showForm ? '✕ Cancel' : '➕ New Announcement'}
        </button>
      </div>

      {/* ═══ CREATE FORM ═══ */}
      {showForm && (
        <div style={{ background: cardBg, border: `1.5px solid ${cfg.color}33`, borderRadius: 20, padding: '24px', marginBottom: 24, animation: 'cardIn .3s ease' }}>
          <form onSubmit={e => { e.preventDefault(); createMut.mutate(form); }}>
            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: sc, marginBottom: 6 }}>Title *</label>
                <input style={inputStyle} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required placeholder="e.g. Holiday Notice" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: sc, marginBottom: 6 }}>Message *</label>
                <textarea style={{ ...inputStyle, minHeight: 100, resize: 'vertical', fontFamily: "'Nunito',sans-serif" }} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} required placeholder="Write your announcement..." />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: sc, marginBottom: 6 }}>Audience</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {['all', 'students', 'parents'].map(a => (
                      <button key={a} type="button" onClick={() => setForm({ ...form, audience: a })}
                        style={{ flex: 1, padding: '8px', borderRadius: 10, border: `1.5px solid ${form.audience === a ? cfg.color : cardBr}`, background: form.audience === a ? cfg.color + '15' : 'transparent', color: form.audience === a ? cfg.color : sc, fontSize: 11, fontWeight: 800, cursor: 'pointer', transition: 'all .2s', textTransform: 'capitalize' }}>
                        {a === 'all' ? '🌐 All' : a === 'students' ? '🎒 Students' : '👨‍👩‍👧 Parents'}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: sc, marginBottom: 6 }}>Priority</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {['low', 'normal', 'high'].map(p => {
                      const pc = PRIORITY_CFG[p];
                      return (
                        <button key={p} type="button" onClick={() => setForm({ ...form, priority: p })}
                          style={{ flex: 1, padding: '8px', borderRadius: 10, border: `1.5px solid ${form.priority === p ? pc.color : cardBr}`, background: form.priority === p ? pc.bg : 'transparent', color: form.priority === p ? pc.color : sc, fontSize: 11, fontWeight: 800, cursor: 'pointer', transition: 'all .2s', textTransform: 'capitalize' }}>
                          {pc.ico} {p}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right', marginTop: 18 }}>
              <button type="submit" disabled={createMut.isLoading} style={{ padding: '11px 28px', borderRadius: 12, border: 'none', background: cfg.color, color: '#fff', fontSize: 14, fontWeight: 800, cursor: 'pointer', transition: 'all .2s' }}>
                {createMut.isLoading ? 'Publishing...' : '📢 Publish Announcement'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ═══ ANNOUNCEMENTS LIST ═══ */}
      {announcements.length > 0 ? announcements.map((a, i) => {
        const pc = PRIORITY_CFG[a.priority] || PRIORITY_CFG.normal;
        const isHov = hovRow === a._id;
        return (
          <div key={a._id} onMouseEnter={() => setHovRow(a._id)} onMouseLeave={() => setHovRow(null)}
            style={{
              background: cardBg, border: `1.5px solid ${isHov ? pc.color + '44' : cardBr}`,
              borderRadius: 20, padding: '20px 22px', marginBottom: 12, position: 'relative', overflow: 'hidden',
              transition: 'all .3s', transform: isHov ? 'translateY(-2px)' : 'none',
              boxShadow: isHov ? `0 12px 30px ${pc.color}12` : 'none',
              animation: `cardIn .3s ease ${i * 40}ms both`,
            }}>
            <div style={{ position: 'absolute', top: 0, left: 0, width: 4, height: '100%', background: pc.color, opacity: .7 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                  <h4 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{a.title}</h4>
                  <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 6, background: pc.bg, color: pc.color, textTransform: 'capitalize' }}>{pc.ico} {a.priority}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 6, background: D ? 'rgba(255,255,255,.06)' : '#f1f5f9', color: sc }}>{AUDIENCE_LABELS[a.audience] || '🌐 All'}</span>
                </div>
                <p style={{ margin: '0 0 8px', fontSize: 13, color: sc, lineHeight: 1.5 }}>{a.content}</p>
                <div style={{ fontSize: 11, color: D ? 'rgba(255,255,255,.3)' : '#94a3b8' }}>
                  By {a.teacherId?.name || 'Admin'} · {new Date(a.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <button onClick={() => setDelTarget(a)} title="Delete" style={{ width: 34, height: 34, borderRadius: 10, border: `1px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`, background: 'transparent', cursor: 'pointer', fontSize: 14, color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, opacity: isHov ? 1 : 0.3, transition: 'all .2s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#ef444415'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>🗑️</button>
            </div>
          </div>
        );
      }) : (
        <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, padding: '50px', textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 10 }}>📢</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: tc }}>No Announcements Yet</div>
          <div style={{ fontSize: 13, color: sc, marginTop: 4 }}>Click "New Announcement" to publish your first message</div>
        </div>
      )}

      {/* ═══ DELETE MODAL ═══ */}
      {delTarget && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.55)', backdropFilter: 'blur(6px)' }}
          onClick={e => { if (e.target === e.currentTarget) setDelTarget(null); }}>
          <div style={{ background: D ? '#1a1f2e' : '#fff', borderRadius: 24, padding: '28px', width: 400, boxShadow: '0 30px 80px rgba(0,0,0,.3)', border: `1px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`, textAlign: 'center', animation: 'cardIn .3s ease' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🗑️</div>
            <p style={{ fontSize: 14, color: tc, fontWeight: 700, margin: '0 0 6px' }}>Delete "<strong>{delTarget.title}</strong>"?</p>
            <p style={{ fontSize: 12, color: sc, margin: '0 0 24px' }}>This announcement will be permanently removed.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button onClick={() => setDelTarget(null)} style={{ padding: '10px 24px', borderRadius: 12, border: `1px solid ${cardBr}`, background: 'transparent', color: tc, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
              <button onClick={() => delMut.mutate(delTarget._id)} style={{ padding: '10px 24px', borderRadius: 12, border: 'none', background: '#ef4444', color: '#fff', fontSize: 13, fontWeight: 800, cursor: 'pointer' }}>
                {delMut.isLoading ? 'Deleting...' : '🗑️ Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
