import { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUsers, createUser, updateUser, deleteUser } from '../../../services/adminService';
import toast from 'react-hot-toast';

const ROLE_COLORS = { student: '#7c3aed', teacher: '#d97706', parent: '#0891b2', admin: '#2563eb' };
const ROLE_ICONS = { student: '🎒', teacher: '📚', parent: '👨‍👩‍👧', admin: '🛡️' };
const ROLES = ['student', 'teacher', 'parent', 'admin'];

/* ── Modal Backdrop ── */
function Modal({ open, onClose, children, title, darkMode }) {
  if (!open) return null;
  const D = darkMode;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.55)', backdropFilter: 'blur(6px)', animation: 'fadeIn .2s ease' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes slideUp{from{opacity:0;transform:translateY(20px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}`}</style>
      <div style={{ background: D ? '#1a1f2e' : '#fff', borderRadius: 24, padding: '28px', width: 480, maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 30px 80px rgba(0,0,0,.3)', border: `1px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`, animation: 'slideUp .3s ease' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: D ? '#fff' : '#1e293b', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{title}</h3>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 10, border: 'none', background: D ? 'rgba(255,255,255,.06)' : '#f1f5f9', cursor: 'pointer', fontSize: 16, color: D ? '#fff' : '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }}
            onMouseEnter={e => e.currentTarget.style.background = '#ef444420'}
            onMouseLeave={e => e.currentTarget.style.background = D ? 'rgba(255,255,255,.06)' : '#f1f5f9'}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ── User Form ── */
function UserForm({ user, onSubmit, onCancel, darkMode, isEdit }) {
  const D = darkMode;
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', isActive: true });
  useEffect(() => {
    if (user) setForm({ name: user.name || '', email: user.email || '', password: '', role: user.role || 'student', isActive: user.isActive !== false });
  }, [user]);

  const inputStyle = { width: '100%', padding: '11px 14px', borderRadius: 12, border: `1px solid ${D ? 'rgba(255,255,255,.1)' : '#e2e8f0'}`, background: D ? 'rgba(0,0,0,.2)' : '#f8fafc', color: D ? '#fff' : '#1e293b', fontSize: 14, outline: 'none', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', fontSize: 12, fontWeight: 700, color: D ? 'rgba(255,255,255,.6)' : '#64748b', marginBottom: 6 };

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }}>
      <div style={{ display: 'grid', gap: 14 }}>
        <div><label style={labelStyle}>Full Name *</label><input style={inputStyle} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required minLength={2} /></div>
        <div><label style={labelStyle}>Email *</label><input type="email" style={inputStyle} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
        <div><label style={labelStyle}>{isEdit ? 'New Password (leave blank to keep)' : 'Password *'}</label><input type="password" style={inputStyle} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} {...(!isEdit ? { required: true, minLength: 8 } : {})} placeholder={isEdit ? '••••••••' : ''} /></div>
        <div>
          <label style={labelStyle}>Role *</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {ROLES.map(r => (
              <button key={r} type="button" onClick={() => setForm({ ...form, role: r })}
                style={{ flex: 1, padding: '10px', borderRadius: 12, border: `1.5px solid ${form.role === r ? ROLE_COLORS[r] : D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`, background: form.role === r ? ROLE_COLORS[r] + '15' : 'transparent', color: form.role === r ? ROLE_COLORS[r] : D ? 'rgba(255,255,255,.5)' : '#64748b', fontSize: 12, fontWeight: 800, cursor: 'pointer', textTransform: 'capitalize', transition: 'all .2s' }}>
                {ROLE_ICONS[r]} {r}
              </button>
            ))}
          </div>
        </div>
        {isEdit && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <label style={{ ...labelStyle, margin: 0 }}>Active Status</label>
            <button type="button" onClick={() => setForm({ ...form, isActive: !form.isActive })}
              style={{ width: 44, height: 24, borderRadius: 99, border: 'none', cursor: 'pointer', background: form.isActive ? '#10b981' : '#94a3b8', position: 'relative', transition: 'background .3s' }}>
              <div style={{ position: 'absolute', top: 2, left: form.isActive ? 22 : 2, width: 20, height: 20, borderRadius: '50%', background: '#fff', transition: 'left .3s' }} />
            </button>
            <span style={{ fontSize: 12, fontWeight: 700, color: form.isActive ? '#10b981' : '#ef4444' }}>{form.isActive ? 'Active' : 'Inactive'}</span>
          </div>
        )}
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 22, justifyContent: 'flex-end' }}>
        <button type="button" onClick={onCancel} style={{ padding: '10px 20px', borderRadius: 12, border: `1px solid ${D ? 'rgba(255,255,255,.1)' : '#e2e8f0'}`, background: 'transparent', color: D ? '#fff' : '#64748b', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
        <button type="submit" style={{ padding: '10px 24px', borderRadius: 12, border: 'none', background: '#3b82f6', color: '#fff', fontSize: 13, fontWeight: 800, cursor: 'pointer', transition: 'all .2s' }}
          onMouseEnter={e => e.currentTarget.style.background = '#2563eb'}
          onMouseLeave={e => e.currentTarget.style.background = '#3b82f6'}>
          {isEdit ? '💾 Update User' : '➕ Create User'}
        </button>
      </div>
    </form>
  );
}

export default function AdminUsers({ cfg, darkMode }) {
  const D = darkMode;
  const tc = D ? '#fff' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.5)' : '#64748b';
  const cardBg = D ? 'rgba(255,255,255,.035)' : '#fff';
  const cardBr = D ? 'rgba(255,255,255,.07)' : '#e2e8f0';
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [hovRow, setHovRow] = useState(null);

  const { data: usersRes, isLoading } = useQuery({ refetchInterval: 1000,  queryKey: ['adminUsers'], queryFn: () => getUsers() });
  const allUsers = usersRes?.data?.users || [];

  const filtered = useMemo(() => {
    let list = allUsers;
    if (roleFilter !== 'all') list = list.filter(u => u.role === roleFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    return list;
  }, [allUsers, roleFilter, search]);

  // Role counts
  const counts = useMemo(() => {
    const c = { all: allUsers.length, student: 0, teacher: 0, parent: 0, admin: 0 };
    allUsers.forEach(u => { if (c[u.role] !== undefined) c[u.role]++; });
    return c;
  }, [allUsers]);

  const createMut = useMutation({
    mutationFn: createUser,
    onSuccess: () => { toast.success('User created!'); queryClient.invalidateQueries(['adminUsers']); setCreateOpen(false); },
    onError: e => toast.error(e.response?.data?.message || 'Create failed')
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => updateUser(id, data),
    onSuccess: () => { toast.success('User updated!'); queryClient.invalidateQueries(['adminUsers']); setEditUser(null); },
    onError: e => toast.error(e.response?.data?.message || 'Update failed')
  });

  const deleteMut = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => { toast.success('User deleted'); queryClient.invalidateQueries(['adminUsers']); setDeleteTarget(null); },
    onError: e => toast.error(e.response?.data?.message || 'Delete failed')
  });

  if (isLoading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80, gap: 12 }}>
      <div style={{ width: 28, height: 28, border: `3px solid ${cfg.color}33`, borderTopColor: cfg.color, borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
      <span style={{ color: sc, fontWeight: 700 }}>Loading users...</span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ animation: 'cardIn .4s ease' }}>
      {/* ═══ ROLE FILTER TABS ═══ */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        {['all', ...ROLES].map(r => {
          const active = roleFilter === r;
          const col = r === 'all' ? cfg.color : ROLE_COLORS[r];
          return (
            <button key={r} onClick={() => setRoleFilter(r)}
              style={{
                padding: '9px 18px', borderRadius: 14, border: `1.5px solid ${active ? col : cardBr}`,
                background: active ? col + '15' : 'transparent', color: active ? col : sc,
                fontSize: 13, fontWeight: 800, cursor: 'pointer', transition: 'all .25s',
                textTransform: 'capitalize', display: 'flex', alignItems: 'center', gap: 6,
              }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.borderColor = col + '55'; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.borderColor = cardBr; }}>
              {r !== 'all' && <span>{ROLE_ICONS[r]}</span>}
              {r === 'all' ? '👥 All' : r}
              <span style={{ background: active ? col + '25' : D ? 'rgba(255,255,255,.06)' : '#f1f5f9', padding: '1px 7px', borderRadius: 8, fontSize: 11 }}>{counts[r]}</span>
            </button>
          );
        })}
      </div>

      {/* ═══ SEARCH + ADD USER ═══ */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16, pointerEvents: 'none' }}>🔍</span>
          <input placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', padding: '12px 14px 12px 42px', borderRadius: 14, border: `1.5px solid ${cardBr}`, background: cardBg, color: tc, fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'border-color .2s' }}
            onFocus={e => e.currentTarget.style.borderColor = cfg.color + '66'}
            onBlur={e => e.currentTarget.style.borderColor = cardBr} />
        </div>
        <button onClick={() => setCreateOpen(true)}
          style={{ padding: '12px 22px', borderRadius: 14, border: 'none', background: cfg.color, color: '#fff', fontSize: 14, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all .2s', whiteSpace: 'nowrap' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
          ➕ Add User
        </button>
      </div>

      {/* ═══ USERS TABLE ═══ */}
      <div style={{ background: cardBg, border: `1.5px solid ${cardBr}`, borderRadius: 20, overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '2.5fr 2fr 1fr 1fr 1.2fr', padding: '14px 22px', background: D ? 'rgba(255,255,255,.03)' : '#f8fafc', borderBottom: `1px solid ${cardBr}` }}>
          {['User', 'Email', 'Role', 'Status', 'Actions'].map(h => (
            <div key={h} style={{ fontSize: 11, fontWeight: 800, color: sc, letterSpacing: .5, textTransform: 'uppercase' }}>{h}</div>
          ))}
        </div>

        {/* Rows */}
        {filtered.length > 0 ? filtered.map((u, i) => {
          const rc = ROLE_COLORS[u.role] || '#64748b';
          const isHov = hovRow === u._id;
          return (
            <div key={u._id} onMouseEnter={() => setHovRow(u._id)} onMouseLeave={() => setHovRow(null)}
              style={{
                display: 'grid', gridTemplateColumns: '2.5fr 2fr 1fr 1fr 1.2fr', padding: '12px 22px',
                alignItems: 'center', borderBottom: `1px solid ${D ? 'rgba(255,255,255,.04)' : '#f8fafc'}`,
                background: isHov ? (D ? 'rgba(255,255,255,.03)' : '#f8fafc') : 'transparent',
                transition: 'background .2s', animation: `cardIn .3s ease ${Math.min(i, 10) * 30}ms both`,
              }}>
              {/* Name + Avatar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: rc + '18', color: rc, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 14, flexShrink: 0, overflow: 'hidden' }}>
                  {u.profilePhoto ? <img src={u.profilePhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : u.name?.[0] || '?'}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: tc, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.name}</div>
                  <div style={{ fontSize: 10, color: sc }}>Joined {new Date(u.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
              {/* Email */}
              <div style={{ fontSize: 12, color: sc, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.email}</div>
              {/* Role */}
              <div><span style={{ fontSize: 11, fontWeight: 800, padding: '3px 10px', borderRadius: 8, background: rc + '15', color: rc, textTransform: 'capitalize' }}>{ROLE_ICONS[u.role]} {u.role}</span></div>
              {/* Status */}
              <div><span style={{ fontSize: 11, fontWeight: 800, padding: '3px 10px', borderRadius: 8, background: u.isActive !== false ? '#10b98115' : '#ef444415', color: u.isActive !== false ? '#10b981' : '#ef4444' }}>{u.isActive !== false ? '● Active' : '○ Inactive'}</span></div>
              {/* Actions */}
              <div style={{ display: 'flex', gap: 6, opacity: isHov ? 1 : 0.4, transition: 'opacity .2s' }}>
                <button onClick={() => setEditUser(u)} title="Edit" style={{ width: 32, height: 32, borderRadius: 10, border: `1px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`, background: 'transparent', cursor: 'pointer', fontSize: 14, color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#3b82f615'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>✏️</button>
                <button onClick={() => setDeleteTarget(u)} title="Delete" style={{ width: 32, height: 32, borderRadius: 10, border: `1px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`, background: 'transparent', cursor: 'pointer', fontSize: 14, color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#ef444415'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>🗑️</button>
              </div>
            </div>
          );
        }) : (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>🔍</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: sc }}>No users found{search ? ` for "${search}"` : ''}</div>
          </div>
        )}

        {/* Footer */}
        <div style={{ padding: '12px 22px', background: D ? 'rgba(255,255,255,.02)' : '#fafbfc', borderTop: `1px solid ${cardBr}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: sc, fontWeight: 700 }}>Showing {filtered.length} of {allUsers.length} users</span>
          <div style={{ display: 'flex', gap: 12 }}>
            {ROLES.map(r => (
              <span key={r} style={{ fontSize: 11, fontWeight: 700, color: ROLE_COLORS[r], display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: ROLE_COLORS[r] }} />{counts[r]} {r}s
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ MODALS ═══ */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="➕ Create New User" darkMode={D}>
        <UserForm darkMode={D} isEdit={false} onCancel={() => setCreateOpen(false)}
          onSubmit={data => createMut.mutate(data)} />
      </Modal>

      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="✏️ Edit User" darkMode={D}>
        <UserForm user={editUser} darkMode={D} isEdit={true} onCancel={() => setEditUser(null)}
          onSubmit={data => {
            const payload = { ...data };
            if (!payload.password) delete payload.password;
            updateMut.mutate({ id: editUser._id, data: payload });
          }} />
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="⚠️ Confirm Delete" darkMode={D}>
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🗑️</div>
          <p style={{ fontSize: 14, color: tc, fontWeight: 700, margin: '0 0 6px' }}>Delete <strong>{deleteTarget?.name}</strong>?</p>
          <p style={{ fontSize: 12, color: sc, margin: '0 0 24px' }}>This action cannot be undone. The user will be permanently removed.</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button onClick={() => setDeleteTarget(null)} style={{ padding: '10px 24px', borderRadius: 12, border: `1px solid ${cardBr}`, background: 'transparent', color: tc, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
            <button onClick={() => deleteMut.mutate(deleteTarget._id)} style={{ padding: '10px 24px', borderRadius: 12, border: 'none', background: '#ef4444', color: '#fff', fontSize: 13, fontWeight: 800, cursor: 'pointer', transition: 'all .2s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#dc2626'}
              onMouseLeave={e => e.currentTarget.style.background = '#ef4444'}>
              {deleteMut.isLoading ? 'Deleting...' : '🗑️ Delete User'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
