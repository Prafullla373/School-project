// pages/teacher/TeacherSettingsPage.jsx
// Premium, tab-based settings interface for teachers
// Completely separate from student functionality
import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getTeacherProfile, changeTeacherPassword } from '../../services/teacherService';
import toast from 'react-hot-toast';

const C = '#6366f1';
const GRADIENT = 'linear-gradient(135deg, #6366f1, #818cf8, #a5b4fc)';

const TABS = [
  { id: 'profile', icon: '👤', label: 'Profile Details', desc: 'Read-only account summary' },
  { id: 'preferences', icon: '🎨', label: 'Preferences', desc: 'App behavior & appearance' },
  { id: 'security', icon: '🔒', label: 'Security', desc: 'Password & authentication' },
];

export default function TeacherSettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);

  // ── Fetch Profile (for display) ──
  const { data } = useQuery({ refetchInterval: 1000,  queryKey: ['teacherProfile'], queryFn: getTeacherProfile });
  const profile = data?.data?.profile || {};

  // ── Password Form ──
  const [pwForm, setPwForm] = useState({ old: '', new: '', confirm: '' });
  const pwMut = useMutation({
    mutationFn: () => changeTeacherPassword(pwForm.old, pwForm.new),
    onSuccess: () => { setPwForm({ old: '', new: '', confirm: '' }); toast.success('Password changed successfully! 🔐'); },
    onError: (e) => toast.error(e?.response?.data?.message || 'Password change failed'),
  });

  // ── Preferences (Local Storage) ──
  const [prefs, setPrefs] = useState({ notifications: true, sounds: true, autoSave: true, compactMode: false });
  useEffect(() => {
    const saved = localStorage.getItem('teacherPrefs');
    if (saved) setPrefs(JSON.parse(saved));
  }, []);
  const togglePref = (key) => {
    const newPrefs = { ...prefs, [key]: !prefs[key] };
    setPrefs(newPrefs);
    localStorage.setItem('teacherPrefs', JSON.stringify(newPrefs));
  };

  const handlePwSubmit = (e) => {
    e.preventDefault();
    if (!pwForm.old || !pwForm.new) return toast.error('Fill all fields');
    if (pwForm.new.length < 8) return toast.error('Password must be 8+ chars');
    if (pwForm.new !== pwForm.confirm) return toast.error("Passwords don't match");
    pwMut.mutate();
  };

  // ── Styling Helpers ──
  const D = true;
  const tc = '#fff';
  const sc = 'rgba(255,255,255,.45)';
  const cb = 'rgba(255,255,255,.04)';
  const brd = 'rgba(255,255,255,.08)';

  const inputStyle = { width: '100%', padding: '14px 18px', borderRadius: 16, border: `1.5px solid ${brd}`, background: 'rgba(255,255,255,.02)', color: tc, fontSize: 14, outline: 'none', transition: 'all .2s', fontFamily: "'Inter',sans-serif", letterSpacing: .5 };
  const readOnlyStyle = { ...inputStyle, background: 'rgba(255,255,255,.01)', color: sc, border: `1.5px dashed ${brd}`, cursor: 'not-allowed', fontFamily: "'Plus Jakarta Sans',sans-serif" };
  const labelStyle = { fontSize: 11, fontWeight: 800, color: sc, letterSpacing: 1.2, display: 'block', marginBottom: 8, fontFamily: "'Inter',sans-serif" };

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', animation: 'fadeIn .4s ease', fontFamily: "'Inter',sans-serif" }}>
      <style>{`
        @keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
        .tab-btn:hover { background: rgba(255,255,255,.06) !important; transform: translateX(4px); }
        .toggle-knob { transition: all .3s cubic-bezier(0.4, 0, 0.2, 1); }
      `}</style>

      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 32, color: tc, margin: '0 0 8px', letterSpacing: -.5 }}>Settings</h1>
        <p style={{ color: sc, fontSize: 15, margin: 0, fontWeight: 600, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Manage your preferences, security, and account configuration</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 32, alignItems: 'start' }}>
        {/* ════ LEFT: SIDEBAR TABS ════ */}
        <div style={{ background: cb, border: `1px solid ${brd}`, borderRadius: 24, padding: 16, display: 'flex', flexDirection: 'column', gap: 8, position: 'sticky', top: 90 }}>
          {TABS.map(t => {
            const act = activeTab === t.id;
            return (
              <button key={t.id} onClick={() => setActiveTab(t.id)} className="tab-btn"
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', borderRadius: 18, border: act ? `1px solid ${C}40` : '1px solid transparent', background: act ? `${C}15` : 'transparent', textAlign: 'left', cursor: 'pointer', transition: 'all .2s' }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: act ? C : 'rgba(255,255,255,.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, boxShadow: act ? `0 8px 24px ${C}50` : 'none', transition: 'all .3s' }}>
                  {t.icon}
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: act ? '#fff' : tc, fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 2 }}>{t.label}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: act ? '#a5b4fc' : sc }}>{t.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* ════ RIGHT: CONTENT AREA ════ */}
        <div style={{ background: cb, border: `1px solid ${brd}`, borderRadius: 32, padding: 40, boxShadow: '0 20px 60px rgba(0,0,0,.15)', minHeight: 480 }}>

          {/* ── TAB 1: PROFILE (Read-only mapped display) ── */}
          {activeTab === 'profile' && (
            <div style={{ animation: 'slideIn .3s ease' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: C + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>👤</div>
                <div>
                  <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 22, fontWeight: 800, color: tc, margin: 0 }}>Profile Details</h3>
                  <p style={{ fontSize: 13, color: sc, margin: '4px 0 0', fontWeight: 600 }}>Your core account information (Read-only)</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={labelStyle}>FULL NAME</label>
                  <div style={readOnlyStyle}>{profile.name || '—'}</div>
                </div>
                <div>
                  <label style={labelStyle}>EMAIL ADDRESS</label>
                  <div style={readOnlyStyle}>{profile.email || '—'}</div>
                </div>
                <div>
                  <label style={labelStyle}>MOBILE NUMBER</label>
                  <div style={readOnlyStyle}>{profile.mobile || '—'}</div>
                </div>
                <div>
                  <label style={labelStyle}>SCHOOL / ORGANIZATION</label>
                  <div style={readOnlyStyle}>{profile.schoolName || '—'}</div>
                </div>
                <div>
                  <label style={labelStyle}>EMPLOYEE ID</label>
                  <div style={readOnlyStyle}>{profile.employeeId || '—'}</div>
                </div>
              </div>

              <div style={{ marginTop: 24, padding: 20, background: 'rgba(99,102,241,.1)', borderRadius: 18, border: `1px dashed rgba(99,102,241,.3)`, display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ fontSize: 24 }}>💡</div>
                <div style={{ fontSize: 13, color: '#a5b4fc', fontWeight: 600, lineHeight: 1.5, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                  To edit your profile information, change your avatar, or update school details, please navigate to the <span style={{ color: '#fff', fontWeight: 800 }}>Profile Page</span> using the top navigation menu.
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 2: PREFERENCES (Local Storage Toggles) ── */}
          {activeTab === 'preferences' && (
            <div style={{ animation: 'slideIn .3s ease' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🎨</div>
                <div>
                  <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 22, fontWeight: 800, color: tc, margin: 0 }}>App Preferences</h3>
                  <p style={{ fontSize: 13, color: sc, margin: '4px 0 0', fontWeight: 600 }}>Customize how the dashboard looks and behaves</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { key: 'notifications', title: 'Push Notifications', desc: 'Receive alerts for student assignments and feedback', icon: '🔔', color: '#6366f1' },
                  { key: 'sounds', title: 'UI Sounds', desc: 'Play subtle sounds on success alerts and completions', icon: '🔊', color: '#f59e0b' },
                  { key: 'autoSave', title: 'Auto-save Progress', desc: 'Automatically draft feedback as you type', icon: '💾', color: '#10b981' },
                  { key: 'compactMode', title: 'Compact View', desc: 'Reduce padding in tables and lists for dense data', icon: '🗜️', color: '#a855f7' }
                ].map(p => (
                  <div key={p.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 24, borderRadius: 20, background: 'rgba(255,255,255,.02)', border: `1px solid ${brd}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 14, background: p.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{p.icon}</div>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: tc, marginBottom: 4, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{p.title}</div>
                        <div style={{ fontSize: 13, color: sc, fontWeight: 600 }}>{p.desc}</div>
                      </div>
                    </div>
                    {/* iOS-style toggle */}
                    <button onClick={() => togglePref(p.key)} style={{ width: 56, height: 32, borderRadius: 50, background: prefs[p.key] ? p.color : 'rgba(255,255,255,.1)', border: 'none', position: 'relative', cursor: 'pointer', transition: 'background .3s', padding: 0 }}>
                      <div className="toggle-knob" style={{ width: 24, height: 24, borderRadius: '50%', background: '#fff', position: 'absolute', top: 4, left: prefs[p.key] ? 28 : 4, boxShadow: '0 2px 8px rgba(0,0,0,.2)' }} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── TAB 3: SECURITY (Password Change) ── */}
          {activeTab === 'security' && (
            <div style={{ animation: 'slideIn .3s ease' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: '#ef444420', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🔒</div>
                <div>
                  <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 22, fontWeight: 800, color: tc, margin: 0 }}>Security Settings</h3>
                  <p style={{ fontSize: 13, color: sc, margin: '4px 0 0', fontWeight: 600 }}>Update your password and manage account access</p>
                </div>
              </div>

              <form onSubmit={handlePwSubmit} style={{ display: 'grid', gap: 24, maxWidth: 500 }}>
                <div>
                  <label style={labelStyle}>CURRENT PASSWORD</label>
                  <input type="password" value={pwForm.old} onChange={e => setPwForm(p => ({ ...p, old: e.target.value }))}
                    style={inputStyle} placeholder="••••••••" onFocus={e => e.target.style.borderColor = '#ef4444'} onBlur={e => e.target.style.borderColor = brd} />
                </div>
                
                <div style={{ height: 1, background: brd, margin: '8px 0' }} />

                <div>
                  <label style={labelStyle}>NEW PASSWORD</label>
                  <input type="password" value={pwForm.new} onChange={e => setPwForm(p => ({ ...p, new: e.target.value }))}
                    style={inputStyle} placeholder="Min 8 characters" onFocus={e => e.target.style.borderColor = C} onBlur={e => e.target.style.borderColor = brd} />
                </div>
                <div>
                  <label style={labelStyle}>CONFIRM NEW PASSWORD</label>
                  <input type="password" value={pwForm.confirm} onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))}
                    style={inputStyle} placeholder="Re-enter new password" onFocus={e => e.target.style.borderColor = C} onBlur={e => e.target.style.borderColor = brd} />
                </div>

                <button type="submit" disabled={pwMut.isPending}
                  style={{ width: '100%', padding: '16px', borderRadius: 18, border: 'none', background: 'linear-gradient(135deg,#ef4444,#dc2626)', color: '#fff', fontWeight: 800, fontSize: 15, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", boxShadow: '0 8px 32px rgba(239,68,68,0.3)', transition: 'all .3s', marginTop: 8 }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                  {pwMut.isPending ? '⏳ Verifying...' : '🔐 Update Password'}
                </button>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
