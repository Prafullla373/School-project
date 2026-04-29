import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSchoolSettings, updateSchoolSettings, uploadSchoolLogo } from '../../../services/adminService';
import { useSchoolSettings } from '../../../context/SchoolSettingsContext';
import toast from 'react-hot-toast';

export default function AdminSettings({ cfg, darkMode }) {
  const queryClient = useQueryClient();
  const globalSchool = useSchoolSettings();
  
  const [formData, setFormData] = useState({
    schoolName: '', tagline: '', themeColor: '#2563eb', academicYear: '',
    contactEmail: '', contactPhone: '', address: '', website: ''
  });

  const { data: settingsRes, isLoading } = useQuery({ refetchInterval: 1000, 
    queryKey: ['adminSchoolSettings'],
    queryFn: getSchoolSettings,
  });

  useEffect(() => {
    if (settingsRes?.data?.settings) {
      const s = settingsRes.data.settings;
      setFormData({
        schoolName: s.schoolName || '',
        tagline: s.tagline || '',
        themeColor: s.themeColor || '#2563eb',
        academicYear: s.academicYear || '',
        contactEmail: s.contactEmail || '',
        contactPhone: s.contactPhone || '',
        address: s.address || '',
        website: s.website || ''
      });
    }
  }, [settingsRes]);

  const updateMut = useMutation({
    mutationFn: updateSchoolSettings,
    onSuccess: () => {
      toast.success('School settings updated!');
      queryClient.invalidateQueries(['adminSchoolSettings']);
      globalSchool.refresh(); // Update global context immediately
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Update failed')
  });

  const logoMut = useMutation({
    mutationFn: uploadSchoolLogo,
    onSuccess: () => {
      toast.success('Logo uploaded!');
      queryClient.invalidateQueries(['adminSchoolSettings']);
      globalSchool.refresh();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Logo upload failed')
  });

  const handleSave = (e) => {
    e.preventDefault();
    updateMut.mutate(formData);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast.error('Logo must be under 2MB');
    
    const reader = new FileReader();
    reader.onload = (ev) => logoMut.mutate(ev.target.result);
    reader.readAsDataURL(file);
  };

  if (isLoading) return <div style={{ textAlign: "center", padding: "40px" }}>Loading settings...</div>;

  const inputStyle = {
    width: "100%", padding: "12px 16px", borderRadius: 12,
    border: `1px solid ${darkMode ? "rgba(255,255,255,.1)" : "#e2e8f0"}`,
    background: darkMode ? "rgba(0,0,0,.2)" : "#f8fafc",
    color: darkMode ? "#fff" : "#1e293b",
    fontSize: 14, outline: "none", marginBottom: 16
  };

  const labelStyle = { display: "block", fontSize: 12, fontWeight: 700, color: darkMode ? "rgba(255,255,255,.6)" : "#64748b", marginBottom: 6 };

  return (
    <div style={{ animation: "cardIn .4s ease", maxWidth: 800, margin: "0 auto" }}>
      
      {/* Logo Section */}
      <div style={{ background: darkMode ? "rgba(255,255,255,.04)" : "#fff", border: `1px solid ${darkMode ? "rgba(255,255,255,.08)" : "#e2e8f0"}`, borderRadius: 20, padding: "24px", marginBottom: 24, display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ width: 100, height: 100, borderRadius: "50%", background: cfg.gradient, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, flexShrink: 0, overflow: 'hidden' }}>
          {settingsRes?.data?.settings?.schoolLogo ? <img src={settingsRes.data.settings.schoolLogo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🏫'}
        </div>
        <div>
          <h3 style={{ margin: "0 0 8px", color: darkMode ? "#fff" : "#1e293b" }}>School Logo</h3>
          <p style={{ fontSize: 13, color: darkMode ? "rgba(255,255,255,.5)" : "#64748b", margin: "0 0 16px" }}>Upload a square image (PNG/JPG, max 2MB).</p>
          <label style={{ cursor: "pointer", background: cfg.color, color: "#fff", padding: "10px 20px", borderRadius: 10, fontSize: 13, fontWeight: 700 }}>
            {logoMut.isLoading ? 'Uploading...' : 'Upload New Logo'}
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleLogoUpload} disabled={logoMut.isLoading} />
          </label>
        </div>
      </div>

      {/* Details Form */}
      <div style={{ background: darkMode ? "rgba(255,255,255,.04)" : "#fff", border: `1px solid ${darkMode ? "rgba(255,255,255,.08)" : "#e2e8f0"}`, borderRadius: 20, padding: "24px" }}>
        <form onSubmit={handleSave}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px" }}>
            <div>
              <label style={labelStyle}>School Name</label>
              <input style={inputStyle} value={formData.schoolName} onChange={e => setFormData({...formData, schoolName: e.target.value})} required />
            </div>
            <div>
              <label style={labelStyle}>Academic Year</label>
              <input style={inputStyle} value={formData.academicYear} onChange={e => setFormData({...formData, academicYear: e.target.value})} placeholder="e.g. 2025-2026" required />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Tagline / Moto</label>
              <input style={inputStyle} value={formData.tagline} onChange={e => setFormData({...formData, tagline: e.target.value})} />
            </div>
            <div>
              <label style={labelStyle}>Contact Email</label>
              <input type="email" style={inputStyle} value={formData.contactEmail} onChange={e => setFormData({...formData, contactEmail: e.target.value})} />
            </div>
            <div>
              <label style={labelStyle}>Contact Phone</label>
              <input style={inputStyle} value={formData.contactPhone} onChange={e => setFormData({...formData, contactPhone: e.target.value})} />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Address</label>
              <input style={inputStyle} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
            </div>
            <div>
              <label style={labelStyle}>Theme Color</label>
              <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
                <input type="color" value={formData.themeColor} onChange={e => setFormData({...formData, themeColor: e.target.value})} style={{ width: 50, height: 40, padding: 0, border: "none", borderRadius: 8, cursor: "pointer" }} />
                <span style={{ fontSize: 13, color: darkMode ? "rgba(255,255,255,.6)" : "#64748b" }}>This accent color applies globally.</span>
              </div>
            </div>
          </div>
          <div style={{ textAlign: "right", marginTop: 10, paddingTop: 20, borderTop: `1px solid ${darkMode ? "rgba(255,255,255,.05)" : "#f1f5f9"}` }}>
            <button type="submit" disabled={updateMut.isLoading} style={{ background: cfg.color, color: "#fff", border: "none", padding: "12px 28px", borderRadius: 12, fontSize: 14, fontWeight: 800, cursor: "pointer", transition: "all .2s" }}>
              {updateMut.isLoading ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}
