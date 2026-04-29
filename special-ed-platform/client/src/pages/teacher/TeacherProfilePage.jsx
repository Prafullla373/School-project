// pages/teacher/TeacherProfilePage.jsx
// Premium profile UI (matching DashboardShared ProfilePage template)
// + Teacher-specific backend API (completely separate from student profile)
import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getTeacherProfile,
  updateTeacherProfile,
  updateTeacherPhoto,
  changeTeacherPassword,
} from '../../services/teacherService';
import { useAuth } from '../../context/AuthContext.jsx';
import toast from 'react-hot-toast';

const C = '#6366f1';
const GRADIENT = 'linear-gradient(135deg,#6366f1,#818cf8,#a5b4fc)';
const FLOATERS = ['📚','✏️','🎓','🏫','📊','🧠','⭐','🎯','📋','🏆','💡','📈'];

export default function TeacherProfilePage() {
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();
  const fileRef = useRef(null);

  const [hov, setHov] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [photoHov, setPhotoHov] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ old: '', new: '', confirm: '' });

  // ── Fetch profile ──
  const { data, isLoading } = useQuery({ refetchInterval: 1000, 
    queryKey: ['teacherProfile'],
    queryFn: getTeacherProfile,
  });
  const profile = data?.data?.profile || {};

  // ── Form State ──
  const [form, setForm] = useState({
    name: '', mobile: '', gender: '', dob: '', employeeId: '', schoolName: '',
  });

  useEffect(() => {
    if (profile._id) {
      setForm({
        name: profile.name || '',
        mobile: profile.mobile || '',
        gender: profile.gender || '',
        dob: profile.dob ? profile.dob.slice(0, 10) : '',
        employeeId: profile.employeeId || '',
        schoolName: profile.schoolName || '',
      });
    }
  }, [profile._id, profile.name, profile.mobile, profile.gender, profile.dob, profile.employeeId, profile.schoolName, editMode]);

  // ── Dark mode aliases ──
  const D = true;
  const tc = "#fff";
  const sc = "rgba(255,255,255,.45)";
  const cb = "rgba(255,255,255,.04)";
  const brd = "rgba(255,255,255,.08)";

  const joinDate = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Recently';
  const initials = (profile.name || 'T').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const photo = profile.profilePhoto || '';

  // ── Mutations ──
  const updateMut = useMutation({
    mutationFn: (d) => updateTeacherProfile(d),
    onSuccess: () => {
      queryClient.invalidateQueries(['teacherProfile']);
      refreshUser();
      setEditMode(false);
      toast.success('Profile updated successfully! ✨');
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Update failed'),
  });

  const photoMut = useMutation({
    mutationFn: (b64) => updateTeacherPhoto(b64),
    onSuccess: () => {
      queryClient.invalidateQueries(['teacherProfile']);
      refreshUser();
      toast.success('Profile photo updated! 📸');
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Photo upload failed'),
  });

  const pwMut = useMutation({
    mutationFn: () => changeTeacherPassword(pwForm.old, pwForm.new),
    onSuccess: () => { setPwForm({ old: '', new: '', confirm: '' }); setPwOpen(false); toast.success('Password changed! 🔐'); },
    onError: (e) => toast.error(e?.response?.data?.message || 'Password change failed'),
  });

  // ── Handlers ──
  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return; }
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be under 2MB'); return; }
    const reader = new FileReader();
    reader.onload = () => photoMut.mutate(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const updates = {};
    if (form.name !== profile.name) updates.name = form.name;
    if (form.mobile !== (profile.mobile || '')) updates.mobile = form.mobile;
    if (form.gender !== (profile.gender || '')) updates.gender = form.gender;
    if (form.dob !== (profile.dob ? profile.dob.slice(0, 10) : '')) updates.dob = form.dob || null;
    if (form.employeeId !== (profile.employeeId || '')) updates.employeeId = form.employeeId;
    if (form.schoolName !== (profile.schoolName || '')) updates.schoolName = form.schoolName;
    if (Object.keys(updates).length === 0) { setEditMode(false); return; }
    updateMut.mutate(updates);
  };

  const handlePwSave = () => {
    if (!pwForm.old || !pwForm.new) { toast.error('Fill both fields'); return; }
    if (pwForm.new.length < 8) { toast.error('Min 8 characters'); return; }
    if (pwForm.new !== pwForm.confirm) { toast.error("Passwords don't match"); return; }
    pwMut.mutate();
  };

  const handleInput = (e) => { const { name, value } = e.target; setForm(p => ({ ...p, [name]: value })); };

  // ── Info rows ──
  const personalInfo = [
    { name: 'email', icon: '📧', label: 'Email Address', value: profile.email || 'Not set', editable: false },
    { name: 'mobile', icon: '📱', label: 'Mobile Number', value: profile.mobile || 'Not added', editable: true },
    { name: 'dob', icon: '🎂', label: 'Date of Birth', value: profile.dob ? new Date(profile.dob).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Not set', editable: true, type: 'date' },
    { name: 'gender', icon: '⚧', label: 'Gender', value: profile.gender ? profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1) : 'Not set', editable: true, type: 'select' },
  ];

  const schoolInfo = [
    { name: 'employeeId', icon: '🆔', label: 'Employee ID', value: profile.employeeId || 'Not set', editable: true },
    { name: 'schoolName', icon: '🏫', label: 'School Name', value: profile.schoolName || 'Not set', editable: true },
  ];

  const accountInfo = [
    { icon: '📚', label: 'Role', value: 'Teacher', color: C },
    { icon: '📅', label: 'Member Since', value: joinDate },
    { icon: '👩‍🎓', label: 'Total Students', value: String(profile.studentCount || 0), color: '#10b981' },
    { icon: '🟢', label: 'Account Status', value: 'Active', color: '#10b981' },
  ];

  const quickStats = [
    { icon: '👩‍🎓', label: 'Students', value: profile.studentCount || 0, color: '#6366f1' },
    { icon: '📊', label: 'Role', value: 'Teacher', color: '#f59e0b' },
    { icon: '🏫', label: 'School', value: profile.schoolName || '—', color: '#10b981' },
    { icon: '🆔', label: 'Employee', value: profile.employeeId || '—', color: '#a855f7' },
  ];

  const cardStyle = (id) => ({
    background: hov === id ? 'rgba(255,255,255,.06)' : cb,
    border: `1.5px solid ${hov === id ? C + '44' : brd}`,
    borderRadius: 22,
    padding: '22px',
    transition: 'all .3s',
    transform: hov === id ? 'translateY(-4px)' : 'none',
    boxShadow: hov === id ? `0 14px 40px ${C}18` : '0 2px 12px rgba(0,0,0,.04)',
    cursor: 'default',
  });

  const editInputStyle = {
    width: '100%', padding: '6px', borderRadius: 8,
    border: `1px solid ${C}44`, background: 'rgba(255,255,255,.05)',
    color: tc, fontSize: 13, fontWeight: 700, fontFamily: "'Inter',sans-serif", outline: 'none',
  };

  if (isLoading) return (
    <div style={{ textAlign: 'center', padding: 80, color: '#818cf8' }}>
      <div style={{ fontSize: 48, marginBottom: 16, animation: 'avatarPop .5s ease both' }}>👤</div>Loading profile...
    </div>
  );

  // ── Render info row ──
  const renderRow = (item, i, arr) => (
    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: i < arr.length - 1 ? `1px solid ${brd}` : 'none' }}>
      <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(255,255,255,.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{item.icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 10, fontWeight: 800, color: sc, letterSpacing: .8 }}>{item.label.toUpperCase()}</div>
        {editMode && item.editable ? (
          item.type === 'select' ? (
            <select name={item.name} value={form[item.name]} onChange={handleInput} style={editInputStyle}>
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          ) : (
            <input name={item.name} type={item.type || 'text'} value={form[item.name]} onChange={handleInput} style={editInputStyle} />
          )
        ) : (
          <div style={{ fontSize: 14, fontWeight: 700, color: item.value === 'Not set' || item.value === 'Not added' ? sc : (item.color || tc) }}>{item.value}</div>
        )}
      </div>
    </div>
  );

  return (
    <div style={{ animation: 'profileIn .5s ease' }}>
      <style>{`
        @keyframes profileIn{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        @keyframes avatarPop{from{opacity:0;transform:scale(.6) rotate(-10deg)}to{opacity:1;transform:scale(1) rotate(0)}}
        @keyframes photoSpin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
        @keyframes floatB{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
        @keyframes pwSlide{from{opacity:0;max-height:0}to{opacity:1;max-height:400px}}
      `}</style>

      <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoSelect} />

      {/* ════ PREMIUM HERO HEADER ════ */}
      <div style={{ position: 'relative', borderRadius: 28, overflow: 'hidden', marginBottom: 28, background: cb, border: `1px solid ${brd}` }}>
        {/* Gradient banner with mesh overlay */}
        <div style={{ height: 200, background: GRADIENT, position: 'relative', overflow: 'hidden' }}>
          {/* Mesh pattern */}
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,.12) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,.08) 0%, transparent 40%), radial-gradient(circle at 50% 80%, rgba(0,0,0,.1) 0%, transparent 50%)' }} />
          {/* Floating emojis */}
          {FLOATERS.map((e, i) => (
            <div key={i} style={{ position: 'absolute', fontSize: 16 + (i % 3) * 10, left: `${5 + i * 7.5}%`, top: `${8 + (i % 4) * 22}%`, opacity: .12, pointerEvents: 'none', animation: `floatB ${4 + i * .5}s ease-in-out ${i * .15}s infinite` }}>{e}</div>
          ))}
          {/* Decorative glow orbs */}
          <div style={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,.06)', top: -60, right: -30, filter: 'blur(40px)' }} />
          <div style={{ position: 'absolute', width: 120, height: 120, borderRadius: '50%', background: 'rgba(99,102,241,.2)', bottom: -40, left: '30%', filter: 'blur(50px)' }} />
          {/* Edit button — top right */}
          <button
            onClick={() => setEditMode(p => !p)}
            style={{ position: 'absolute', top: 16, right: 16, padding: '9px 18px', borderRadius: 50, border: '1.5px solid rgba(255,255,255,.25)', background: editMode ? 'rgba(239,68,68,.3)' : 'rgba(255,255,255,.12)', backdropFilter: 'blur(12px)', color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontFamily: "'Nunito',sans-serif", transition: 'all .25s', zIndex: 5 }}
            onMouseEnter={e => { e.currentTarget.style.background = editMode ? 'rgba(239,68,68,.45)' : 'rgba(255,255,255,.22)'; e.currentTarget.style.transform = 'scale(1.04)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = editMode ? 'rgba(239,68,68,.3)' : 'rgba(255,255,255,.12)'; e.currentTarget.style.transform = 'scale(1)'; }}>
            {editMode ? '✕ Cancel' : '✏️ Edit Profile'}
          </button>
        </div>

        {/* Bottom card area */}
        <div style={{ padding: '0 32px 28px', position: 'relative' }}>
          <div style={{ display: 'flex', gap: 24, marginTop: -52 }}>
            {/* Avatar with glowing ring */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div style={{ width: 110, height: 110, borderRadius: 28, padding: 3, background: `linear-gradient(135deg, ${C}, #a5b4fc, ${C})`, boxShadow: `0 12px 40px ${C}50`, animation: 'avatarPop .5s cubic-bezier(.34,1.56,.64,1) .2s both' }}>
                <div
                  onClick={() => fileRef.current?.click()}
                  onMouseEnter={() => setPhotoHov(true)} onMouseLeave={() => setPhotoHov(false)}
                  style={{
                    width: '100%', height: '100%', borderRadius: 25, background: photo ? '#0a0a12' : GRADIENT,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 42, fontFamily: "'Plus Jakarta Sans',sans-serif", color: '#fff',
                    cursor: 'pointer', overflow: 'hidden', transition: 'all .3s', position: 'relative',
                  }}>
                  {photo ? <img src={photo} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                  <div style={{ position: 'absolute', inset: 0, background: photoHov ? 'rgba(0,0,0,.55)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', transition: 'all .3s', borderRadius: 25 }}>
                    {photoHov && !photoMut.isPending && (
                      <><span style={{ fontSize: 24 }}>📷</span><span style={{ fontSize: 9, fontWeight: 900, color: '#fff', marginTop: 3, letterSpacing: 1 }}>{photo ? 'CHANGE' : 'UPLOAD'}</span></>
                    )}
                    {photoMut.isPending && <div style={{ width: 28, height: 28, border: '3px solid rgba(255,255,255,.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'photoSpin .8s linear infinite' }} />}
                  </div>
                </div>
              </div>
              {/* Online status dot */}
              <div style={{ position: 'absolute', bottom: 4, right: 4, width: 18, height: 18, borderRadius: '50%', background: '#10b981', border: '3px solid #0a0a12', boxShadow: '0 0 12px rgba(16,185,129,.5)' }} />
            </div>

            {/* Name, role, info */}
            <div style={{ flex: 1, paddingTop: 56 }}>
              {editMode ? (
                <input name="name" value={form.name} onChange={handleInput}
                  style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 28, color: tc, background: 'transparent', border: 'none', borderBottom: `2px dashed ${C}88`, outline: 'none', width: '100%', marginBottom: 10, paddingBottom: 4 }} />
              ) : (
                <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 28, color: tc, margin: '0 0 8px', lineHeight: 1.2, letterSpacing: -.3 }}>{profile.name || 'Teacher'}</h1>
              )}
              {/* Info pills */}
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
                <span style={{ fontSize: 11, background: C + '20', color: '#a5b4fc', borderRadius: 50, padding: '5px 14px', fontWeight: 800, border: `1px solid ${C}30`, backdropFilter: 'blur(8px)' }}>📚 Teacher</span>
                <span style={{ fontSize: 11, background: 'rgba(255,255,255,.05)', color: sc, borderRadius: 50, padding: '5px 14px', fontWeight: 700, border: '1px solid rgba(255,255,255,.08)' }}>📧 {profile.email || '—'}</span>
                {profile.schoolName && <span style={{ fontSize: 11, background: '#10b98115', color: '#6ee7b7', borderRadius: 50, padding: '5px 14px', fontWeight: 700, border: '1px solid #10b98125' }}>🏫 {profile.schoolName}</span>}
                {profile.employeeId && <span style={{ fontSize: 11, background: '#a855f715', color: '#c4b5fd', borderRadius: 50, padding: '5px 14px', fontWeight: 700, border: '1px solid #a855f725' }}>🆔 {profile.employeeId}</span>}
                <span style={{ fontSize: 11, background: 'rgba(255,255,255,.05)', color: sc, borderRadius: 50, padding: '5px 14px', fontWeight: 700, border: '1px solid rgba(255,255,255,.08)' }}>📅 Joined {joinDate}</span>
              </div>
              {/* Inline mini-stats */}
              <div style={{ display: 'flex', gap: 20 }}>
                {[
                  { icon: '👩‍🎓', val: profile.studentCount || 0, label: 'Students', color: C },
                  { icon: '🟢', val: 'Active', label: 'Status', color: '#10b981' },
                  { icon: '📅', val: joinDate.split(' ').slice(1).join(' '), label: 'Member', color: '#f59e0b' },
                ].map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: s.color + '14', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
                      {s.icon}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: tc, lineHeight: 1.2 }}>{s.val}</div>
                      <div style={{ fontSize: 9, fontWeight: 700, color: sc, letterSpacing: .8 }}>{s.label.toUpperCase()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ════ QUICK STATS BAR ════ */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
        {quickStats.map((s, i) => (
          <div key={i} style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 18, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12, transition: 'all .3s', animation: `profileIn .4s ease ${i * .08}s both` }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = s.color + '44'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = brd; }}>
            <div style={{ width: 40, height: 40, borderRadius: 13, background: s.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: tc }}>{s.value}</div>
              <div style={{ fontSize: 10, fontWeight: 700, color: sc, letterSpacing: .5 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ════ TWO-COLUMN GRID ════ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Personal Info */}
        <div onMouseEnter={() => setHov('personal')} onMouseLeave={() => setHov(null)} style={cardStyle('personal')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: C + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>👤</div>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 17, color: tc, margin: 0 }}>Personal Information</h3>
          </div>
          {personalInfo.map((item, i) => renderRow(item, i, personalInfo))}
        </div>

        {/* Account Details */}
        <div onMouseEnter={() => setHov('account')} onMouseLeave={() => setHov(null)} style={cardStyle('account')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: C + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>⚙️</div>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 17, color: tc, margin: 0 }}>Account Details</h3>
          </div>
          {accountInfo.map((item, i) => renderRow(item, i, accountInfo))}
        </div>
      </div>

      {/* ════ SCHOOL INFO + SECURITY ROW ════ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* School Info */}
        <div onMouseEnter={() => setHov('school')} onMouseLeave={() => setHov(null)} style={cardStyle('school')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: '#10b981' + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🏫</div>
            <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 17, color: tc, margin: 0 }}>School Information</h3>
          </div>
          {schoolInfo.map((item, i) => renderRow(item, i, schoolInfo))}
        </div>

        {/* Security / Change Password */}
        <div onMouseEnter={() => setHov('security')} onMouseLeave={() => setHov(null)} style={cardStyle('security')}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: pwOpen ? 18 : 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 12, background: '#ef4444' + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🔒</div>
              <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 17, color: tc, margin: 0 }}>Security</h3>
            </div>
            <button onClick={() => setPwOpen(p => !p)}
              style={{ padding: '8px 16px', borderRadius: 12, background: '#ef444412', border: '1px solid #ef444430', color: '#f87171', fontWeight: 800, fontSize: 12, cursor: 'pointer', fontFamily: "'Nunito',sans-serif", transition: 'all .2s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#ef444422'} onMouseLeave={e => e.currentTarget.style.background = '#ef444412'}>
              {pwOpen ? '✕ Cancel' : '🔑 Change Password'}
            </button>
          </div>
          {pwOpen && (
            <div style={{ animation: 'profileIn .3s ease', display: 'grid', gap: 12 }}>
              {[
                { key: 'old', label: 'CURRENT PASSWORD', placeholder: '••••••••' },
                { key: 'new', label: 'NEW PASSWORD', placeholder: 'Min 8 characters' },
                { key: 'confirm', label: 'CONFIRM NEW PASSWORD', placeholder: 'Re-enter new password' },
              ].map(f => (
                <div key={f.key}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: sc, letterSpacing: .8, marginBottom: 4 }}>{f.label}</div>
                  <input type="password" value={pwForm[f.key]}
                    onChange={e => setPwForm(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    style={{ ...editInputStyle, padding: '10px 12px', borderRadius: 12, border: '1px solid #2a2a3a', background: 'rgba(255,255,255,.03)' }} />
                </div>
              ))}
              <button onClick={handlePwSave} disabled={pwMut.isPending}
                style={{ width: '100%', padding: 12, borderRadius: 14, border: 'none', background: 'linear-gradient(135deg,#ef4444,#f87171)', color: '#fff', fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: "'Nunito',sans-serif", boxShadow: '0 6px 20px rgba(239,68,68,.3)', transition: 'all .3s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                {pwMut.isPending ? '⏳ Changing...' : '🔐 Update Password'}
              </button>
            </div>
          )}
          {!pwOpen && (
            <div style={{ padding: '14px 0 0', color: sc, fontSize: 12, fontWeight: 600 }}>
              Your password was last changed: <span style={{ color: '#10b981', fontWeight: 800 }}>Unknown</span>
            </div>
          )}
        </div>
      </div>

      {/* ════ SAVE BAR (edit mode) ════ */}
      {editMode && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 8, animation: 'profileIn .3s ease' }}>
          <button onClick={() => setEditMode(false)}
            style={{ padding: '12px 28px', borderRadius: 14, background: cb, border: `1px solid ${brd}`, color: sc, fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: "'Nunito',sans-serif" }}>
            Cancel
          </button>
          <button onClick={handleSave} disabled={updateMut.isPending}
            style={{ padding: '12px 32px', borderRadius: 14, border: 'none', background: GRADIENT, color: '#fff', fontWeight: 900, fontSize: 14, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", boxShadow: `0 8px 32px ${C}55`, transition: 'all .3s' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
            {updateMut.isPending ? '⏳ Saving...' : '💾 Save Changes'}
          </button>
        </div>
      )}
    </div>
  );
}
