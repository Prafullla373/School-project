import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { uploadProfilePhoto, updateProfile } from '../../services/authService.js';
import toast from 'react-hot-toast';

/* ════════════════════════════════════════════════════════════════
   👤 PROFILE PAGE — Shared across all roles
   Uses same fonts, colors, animations as the dashboard system
   Includes profile photo upload with preview and Profile Editing logic.
════════════════════════════════════════════════════════════════ */
export default function ProfilePage({ cfg, darkMode }) {
  const { user, refreshUser } = useAuth();
  const [hov, setHov] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [photoHov, setPhotoHov] = useState(false);
  const fileRef = useRef(null);

  // Form states for editing
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    gender: '',
    dob: ''
  });

  // Sync form data with user when entering edit mode or when user changes
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        mobile: user.mobile || '',
        gender: user.gender || '',
        dob: user.dob ? new Date(user.dob).toISOString().split('T')[0] : ''
      });
    }
  }, [user, editMode]);

  const D = darkMode;
  const C = cfg.color;
  const tc = D ? "#fff" : "#1e293b";
  const sc = D ? "rgba(255,255,255,.45)" : "#94a3b8";
  const cb = D ? "rgba(255,255,255,.04)" : "#fff";
  const brd = D ? "rgba(255,255,255,.08)" : "#f1f5f9";

  const roleMeta = {
    student: { icon: "🎒", title: "Student", bg: "#7c3aed" },
    teacher: { icon: "📚", title: "Teacher", bg: "#d97706" },
    admin:   { icon: "🛡️", title: "Administrator", bg: "#2563eb" },
    parent:  { icon: "🌱", title: "Parent / Guardian", bg: "#059669" },
  };

  const rm = roleMeta[user?.role] || roleMeta.student;
  const joinDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "Recently";
  const initials = (user?.name || "U").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  const photo = user?.profilePhoto || "";

  /* ── Handle photo upload ── */
  const handlePhotoSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result;
      setUploading(true);
      try {
        await uploadProfilePhoto(base64);
        await refreshUser();
        toast.success('Profile photo updated! 📸');
      } catch (err) {
        toast.error(err?.response?.data?.message || 'Failed to upload photo');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  /* ── Handle Profile Save ── */
  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile(formData);
      await refreshUser();
      setEditMode(false);
      toast.success('Profile updated successfully! ✨');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Profile info sections
  const personalInfo = [
    { name: "email", icon: "📧", label: "Email Address", value: user?.email || "Not set", editable: false },
    { name: "mobile", icon: "📱", label: "Mobile Number", value: user?.mobile || "Not added", editable: true },
    { name: "dob", icon: "🎂", label: "Date of Birth", value: user?.dob ? new Date(user.dob).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "Not set", editable: true, type: "date" },
    { name: "gender", icon: "⚧", label: "Gender", value: user?.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : "Not set", editable: true, type: "select" },
  ];

  const accountInfo = [
    { icon: "🆔", label: "Role", value: rm.title, color: C },
    { icon: "📅", label: "Member Since", value: joinDate },
    { icon: "🟢", label: "Account Status", value: user?.isActive !== false ? "Active" : "Inactive", color: user?.isActive !== false ? "#10b981" : "#ef4444" },
  ];

  const quickStats = (() => {
    switch (user?.role) {
      case 'student': return [
        { icon: "⭐", label: "Total Stars", value: "—", color: "#f59e0b" },
        { icon: "🏅", label: "Badges", value: "—", color: "#a855f7" },
        { icon: "📊", label: "Level", value: "—", color: "#3b82f6" },
        { icon: "🔥", label: "Streak", value: "—", color: "#ef4444" },
      ];
      // ... same for other roles ...
      default: return [
        { icon: "⭐", label: "Points", value: "—", color: "#f59e0b" },
        { icon: "🎯", label: "Active", value: "—", color: "#3b82f6" },
      ];
    }
  })();

  const cardStyle = (id) => ({
    background: hov === id ? (D ? "rgba(255,255,255,.06)" : "#fff") : cb,
    border: `1.5px solid ${hov === id ? C + "44" : brd}`,
    borderRadius: 22,
    padding: "22px",
    transition: "all .3s",
    transform: hov === id ? "translateY(-4px)" : "none",
    boxShadow: hov === id ? `0 14px 40px ${C}18` : `0 2px 12px rgba(0,0,0,.04)`,
    cursor: "default",
  });

  return (
    <div style={{ animation: "profileIn .5s ease" }}>
      <style>{`
        @keyframes profileIn{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        @keyframes avatarPop{from{opacity:0;transform:scale(.6) rotate(-10deg)}to{opacity:1;transform:scale(1) rotate(0)}}
        @keyframes photoSpin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
      `}</style>

      <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhotoSelect} />

      <div style={{ position: "relative", borderRadius: 28, overflow: "hidden", marginBottom: 28 }}>
        <div style={{ height: 170, background: cfg.gradient, position: "relative" }}>
          {cfg.floaters.slice(0, 8).map((e, i) => (
            <div key={i} style={{ position: "absolute", fontSize: 18 + (i % 3) * 8, left: `${8 + i * 11}%`, top: `${10 + (i % 3) * 30}%`, opacity: .15, pointerEvents: "none", animation: `floatB ${4 + i * .4}s ease-in-out ${i * .2}s infinite` }}>{e}</div>
          ))}
        </div>
        <div style={{ background: cb, borderRadius: "0 0 28px 28px", padding: "0 28px 24px", position: "relative", border: `1px solid ${brd}`, borderTop: "none" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 18, marginTop: -48 }}>
            <div
              onClick={() => fileRef.current?.click()}
              onMouseEnter={() => setPhotoHov(true)}
              onMouseLeave={() => setPhotoHov(false)}
              style={{
                width: 96, height: 96, borderRadius: 26, background: photo ? "transparent" : cfg.gradient,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 38, fontFamily: "'Fredoka One',cursive", color: "#fff",
                border: `4px solid ${D ? "#0a0015" : "#fff"}`, boxShadow: `0 8px 32px ${C}55`,
                flexShrink: 0, animation: "avatarPop .5s cubic-bezier(.34,1.56,.64,1) .2s both",
                position: "relative", cursor: "pointer", overflow: "hidden", transition: "all .3s",
                transform: photoHov ? "scale(1.05)" : "none"
              }}>
              {photo ? <img src={photo} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : initials}
              <div style={{ position: "absolute", inset: 0, background: photoHov ? "rgba(0,0,0,.55)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", transition: "all .3s", borderRadius: 22 }}>
                {photoHov && !uploading && (
                  <><span style={{ fontSize: 22 }}>📷</span><span style={{ fontSize: 8, fontWeight: 900, color: "#fff", marginTop: 2 }}>{photo ? "CHANGE" : "UPLOAD"}</span></>
                )}
                {uploading && <div style={{ width: 24, height: 24, border: "3px solid rgba(255,255,255,.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "photoSpin .8s linear infinite" }} />}
              </div>
            </div>
            <div style={{ flex: 1, paddingBottom: 10 }}>
              {editMode ? (
                <input name="name" value={formData.name} onChange={handleInputChange} 
                  style={{ fontFamily: "'Fredoka One',cursive", fontSize: 26, color: tc, background: "transparent", border: "none", borderBottom: `2px solid ${C}`, outline: "none", width: "100%", marginBottom: 8 }} />
              ) : (
                <h1 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 26, color: tc, margin: "0 0 4px", lineHeight: 1.2 }}>{user?.name || "User"}</h1>
              )}
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ fontSize: 11, background: C + "1a", color: C, borderRadius: 50, padding: "4px 12px", fontWeight: 800 }}>{rm.icon} {rm.title}</span>
                <span style={{ fontSize: 11, background: D ? "rgba(255,255,255,.06)" : "#f8fafc", color: sc, borderRadius: 50, padding: "4px 12px", fontWeight: 700 }}>📅 Joined {joinDate}</span>
              </div>
            </div>
            <button
              onClick={() => setEditMode(p => !p)}
              style={{ padding: "10px 20px", borderRadius: 14, border: `1.5px solid ${editMode ? "#ef4444" + "66" : C + "44"}`, background: editMode ? "rgba(239,68,68,.1)" : C + "12", color: editMode ? "#ef4444" : C, fontWeight: 800, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
              {editMode ? "✕ Cancel" : "✏️ Edit Profile"}
            </button>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        <div onMouseEnter={() => setHov("personal")} onMouseLeave={() => setHov(null)} style={cardStyle("personal")}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: C + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>👤</div>
            <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 17, color: tc, margin: 0 }}>Personal Information</h3>
          </div>
          {personalInfo.map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: i < personalInfo.length - 1 ? `1px solid ${brd}` : "none" }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: D ? "rgba(255,255,255,.04)" : "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{item.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 10, fontWeight: 800, color: sc, letterSpacing: .8 }}>{item.label.toUpperCase()}</div>
                {editMode && item.editable ? (
                  item.type === "select" ? (
                    <select name={item.name} value={formData[item.name]} onChange={handleInputChange}
                      style={{ width: "100%", padding: "6px", borderRadius: 8, border: `1px solid ${C}44`, background: D ? "rgba(255,255,255,.05)" : "#fff", color: tc, fontSize: 13, fontWeight: 700 }}>
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  ) : (
                    <input name={item.name} type={item.type || "text"} value={formData[item.name]} onChange={handleInputChange}
                      style={{ width: "100%", padding: "6px", borderRadius: 8, border: `1px solid ${C}44`, background: D ? "rgba(255,255,255,.05)" : "#fff", color: tc, fontSize: 13, fontWeight: 700 }} />
                  )
                ) : (
                  <div style={{ fontSize: 14, fontWeight: 700, color: item.value === "Not set" || item.value === "Not added" ? sc : tc }}>{item.value}</div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div onMouseEnter={() => setHov("account")} onMouseLeave={() => setHov(null)} style={cardStyle("account")}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: C + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>⚙️</div>
            <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 17, color: tc, margin: 0 }}>Account Details</h3>
          </div>
          {accountInfo.map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: i < accountInfo.length - 1 ? `1px solid ${brd}` : "none" }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: D ? "rgba(255,255,255,.04)" : "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{item.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 10, fontWeight: 800, color: sc, letterSpacing: .8 }}>{item.label.toUpperCase()}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: item.color || tc }}>{item.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {editMode && (
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 20 }}>
          <button onClick={() => setEditMode(false)} style={{ padding: "12px 28px", borderRadius: 14, background: cb, color: sc, fontWeight: 800 }}>Cancel</button>
          <button onClick={handleSaveProfile} disabled={saving}
            style={{ padding: "12px 32px", borderRadius: 14, background: cfg.gradient, color: "#fff", fontWeight: 900, boxShadow: `0 8px 32px ${C}55` }}>
            {saving ? "Saving..." : "💾 Save Changes"}
          </button>
        </div>
      )}
    </div>
  );
}
