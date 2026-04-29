import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { changePassword } from '../../services/authService.js';
import toast from 'react-hot-toast';

/* ════════════════════════════════════════════════════════════════
   ⚙️ SETTINGS PAGE — Shared across all roles
   Displays profile info (Read-only) and allows password change.
════════════════════════════════════════════════════════════════ */
export default function SettingsPage({ cfg, darkMode }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  // Profile data (Read-only)
  const name = user?.name || "";
  const mobile = user?.mobile || "";
  const gender = user?.gender || "";
  const dob = user?.dob ? new Date(user.dob).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "Not set";

  // Password Form States
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [conPass, setConPass] = useState("");

  const D = darkMode;
  const C = cfg.color;
  const tc = D ? "#fff" : "#1e293b";
  const sc = D ? "rgba(255,255,255,.45)" : "#64748b";
  const cb = D ? "rgba(255,255,255,.03)" : "#fff";
  const brd = D ? "rgba(255,255,255,.08)" : "#f1f5f9";

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPass !== conPass) {
      return toast.error("New passwords don't match!");
    }
    setLoading(true);
    try {
      await changePassword(oldPass, newPass);
      setOldPass(""); setNewPass(""); setConPass("");
      toast.success('Password changed successfully! 🔐');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to change password');
    }
    setLoading(false);
  };

  const displayStyle = {
    width: "100%", padding: "12px 16px", borderRadius: 14,
    border: `1.5px solid ${D ? "rgba(255,255,255,.05)" : "#f1f5f9"}`,
    background: D ? "rgba(255,255,255,.02)" : "#f8fafc",
    color: tc, fontSize: 14, fontWeight: 700,
    fontFamily: "'Nunito',sans-serif"
  };

  const inputStyle = {
    width: "100%", padding: "12px 16px", borderRadius: 14,
    border: `1.5px solid ${D ? "rgba(255,255,255,.1)" : "#e2e8f0"}`,
    background: D ? "rgba(255,255,255,.05)" : "#f8fafc",
    color: tc, fontSize: 14, outline: "none", transition: "all .2s",
    fontFamily: "'Nunito',sans-serif"
  };

  return (
    <div style={{ animation: "cardIn .4s ease", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: 30 }}>
      
      {/* ── PROFILE SETTINGS (Read-only) ── */}
      <div style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 28, padding: "30px", boxShadow: "0 10px 40px rgba(0,0,0,.05)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 28 }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: C + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>👤</div>
          <div>
            <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 20, color: tc, margin: 0 }}>Profile Details</h3>
            <p style={{ fontSize: 12, color: sc, margin: 0 }}>Platform registration information</p>
          </div>
        </div>

        <div style={{ display: "grid", gap: 20 }}>
          <div>
            <label style={{ fontSize: 11, fontWeight: 900, color: sc, letterSpacing: 1, display: "block", marginBottom: 8 }}>FULL NAME</label>
            <div style={displayStyle}>{name}</div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 900, color: sc, letterSpacing: 1, display: "block", marginBottom: 8 }}>MOBILE NUMBER</label>
              <div style={displayStyle}>{mobile || "—"}</div>
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 900, color: sc, letterSpacing: 1, display: "block", marginBottom: 8 }}>GENDER</label>
              <div style={displayStyle}>{gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : "—"}</div>
            </div>
          </div>

          <div>
            <label style={{ fontSize: 11, fontWeight: 900, color: sc, letterSpacing: 1, display: "block", marginBottom: 8 }}>DATE OF BIRTH</label>
            <div style={displayStyle}>{dob}</div>
          </div>

          <div style={{ marginTop: 10, padding: 14, background: C + "08", borderRadius: 16, border: `1px dashed ${C}33`, textAlign: "center" }}>
            <p style={{ fontSize: 12, color: tc, fontWeight: 600, margin: 0 }}>To change your profile information, please use the Edit Profile button on your profile page. 🏫</p>
          </div>
        </div>
      </div>

      {/* ── SECURITY SETTINGS ── */}
      <div style={{ background: cb, border: `1.5px solid ${brd}`, borderRadius: 28, padding: "30px", boxShadow: "0 10px 40px rgba(0,0,0,.05)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 28 }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: "#ef444420", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🔒</div>
          <div>
            <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 20, color: tc, margin: 0 }}>Security</h3>
            <p style={{ fontSize: 12, color: sc, margin: 0 }}>Manage your password & access</p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} style={{ display: "grid", gap: 20 }}>
          <div>
            <label style={{ fontSize: 11, fontWeight: 900, color: sc, letterSpacing: 1, display: "block", marginBottom: 8 }}>CURRENT PASSWORD</label>
            <input type="password" value={oldPass} onChange={e => setOldPass(e.target.value)} required placeholder="••••••••" style={inputStyle} onFocus={e => e.target.style.borderColor = "#ef4444"} onBlur={e => e.target.style.borderColor = D ? "rgba(255,255,255,.1)" : "#e2e8f0"} />
          </div>

          <div style={{ width: "100%", height: "1px", background: brd, margin: "4px 0" }} />

          <div>
            <label style={{ fontSize: 11, fontWeight: 900, color: sc, letterSpacing: 1, display: "block", marginBottom: 8 }}>NEW PASSWORD</label>
            <input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} required placeholder="Minimum 6 characters" style={inputStyle} onFocus={e => e.target.style.borderColor = C} onBlur={e => e.target.style.borderColor = D ? "rgba(255,255,255,.1)" : "#e2e8f0"} />
          </div>

          <div>
            <label style={{ fontSize: 11, fontWeight: 900, color: sc, letterSpacing: 1, display: "block", marginBottom: 8 }}>CONFIRM NEW PASSWORD</label>
            <input type="password" value={conPass} onChange={e => setConPass(e.target.value)} required placeholder="Repeat new password" style={inputStyle} onFocus={e => e.target.style.borderColor = C} onBlur={e => e.target.style.borderColor = D ? "rgba(255,255,255,.1)" : "#e2e8f0"} />
          </div>

          <button type="submit" disabled={loading}
            style={{ width: "100%", padding: "14px", borderRadius: 16, border: "none", background: "linear-gradient(135deg,#ef4444,#dc2626)", color: "#fff", fontWeight: 900, fontSize: 15, cursor: "pointer", fontFamily: "'Fredoka One',cursive", boxShadow: "0 8px 24px rgba(239,68,68,0.3)", transition: "all .3s", marginTop: 10 }}>
            {loading ? "Updating..." : "🔐 Update Password"}
          </button>
        </form>
      </div>

    </div>
  );
}
