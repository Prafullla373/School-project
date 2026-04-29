import { useState, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { register } from '../../services/authService';
import toast from 'react-hot-toast';

const C = '#6366f1';
const GRADIENT = 'linear-gradient(135deg, #6366f1, #818cf8, #a5b4fc)';

const TABS = [
  { id: 'details', icon: '📝', label: 'Student Details', desc: 'Basic info & academics' },
  { id: 'disability', icon: '🏥', label: 'Disability Info', desc: 'Diagnosis & learning level' },
  { id: 'parent', icon: '👨‍👩‍👧', label: 'Parent Details', desc: 'Contact for linking' },
];

export default function TeacherStudentRegister() {
  const [activeTab, setActiveTab] = useState('details');
  
  const [form, setForm] = useState({
    firstName: '', lastName: '', rollNumber: '', email: '', gender: '', dob: '', 
    studentMobile: '', schoolName: '', standard: '', section: '', 
    password: '', confirmPassword: '',
    disability: '', cognitiveLevel: '',
    parentMobile: '',
  });

  const [errors, setErrors] = useState({});

  const regMut = useMutation({
    mutationFn: (data) => register(data),
    onSuccess: () => {
      toast.success('Student Registered Successfully! 🎉');
      setForm({
        firstName: '', lastName: '', rollNumber: '', email: '', gender: '', dob: '', 
        studentMobile: '', schoolName: '', standard: '', section: '', 
        password: '', confirmPassword: '', disability: '', cognitiveLevel: '', parentMobile: '',
      });
      setActiveTab('details');
      setErrors({});
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Registration failed');
    }
  });

  const calcAge = (dob) => {
    if (!dob) return '';
    const today = new Date(), birth = new Date(dob);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age > 0 ? age : '';
  };

  const handleInput = (e) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: null }));
  };

  const validate = () => {
    const e = {};
    const req = ['firstName', 'lastName', 'email', 'gender', 'dob', 'rollNumber', 'parentMobile', 'schoolName', 'standard', 'disability', 'cognitiveLevel', 'password', 'confirmPassword'];
    req.forEach(k => { if (!form[k]) e[k] = 'Required'; });
    if (form.email && !form.email.includes('@')) e.email = 'Invalid email';
    if (form.password && form.password.length < 8) e.password = 'Min 8 characters';
    if (form.password !== form.confirmPassword) { e.confirmPassword = "Passwords don't match"; toast.error('Passwords do not match'); }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fill all required fields correctly');
      // Auto-switch to tab with error
      if (errors.firstName || errors.lastName || errors.email || errors.gender || errors.dob || errors.rollNumber || errors.schoolName || errors.standard || errors.password || errors.confirmPassword) setActiveTab('details');
      else if (errors.disability || errors.cognitiveLevel) setActiveTab('disability');
      else if (errors.parentMobile) setActiveTab('parent');
      return;
    }

    const payload = { ...form, role: 'student' };
    delete payload.confirmPassword;
    regMut.mutate(payload);
  };

  const nextTab = () => {
    if (activeTab === 'details') setActiveTab('disability');
    else if (activeTab === 'disability') setActiveTab('parent');
  };

  // Styles
  const tc = '#fff', sc = 'rgba(255,255,255,.45)', cb = 'rgba(255,255,255,.04)', brd = 'rgba(255,255,255,.08)';
  
  const labelStyle = { fontSize: 11, fontWeight: 800, color: sc, letterSpacing: 1.2, display: 'block', marginBottom: 8, fontFamily: "'Inter',sans-serif" };
  const inputStyle = (err) => ({
    width: '100%', padding: '14px 18px', borderRadius: 16, 
    border: `1.5px solid ${err ? '#ef4444' : brd}`, 
    background: 'rgba(255,255,255,.02)', color: tc, fontSize: 14, outline: 'none', 
    transition: 'all .2s', fontFamily: "'Inter',sans-serif",
  });

  const renderField = (label, name, type = 'text', isRequired = false, hint = '', opts = []) => (
    <div style={{ position: 'relative' }}>
      <label style={labelStyle}>
        {label.toUpperCase()}
        {isRequired && <span style={{ color: '#ef4444', marginLeft: 4, fontSize: 13 }}>*</span>}
        {hint && <span style={{ textTransform: 'none', color: '#6366f1', fontSize: 10, marginLeft: 6 }}>({hint})</span>}
      </label>
      {type === 'select' ? (
        <select name={name} value={form[name]} onChange={handleInput} style={{...inputStyle(errors[name]), appearance: 'none', cursor: 'pointer', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='rgba(255,255,255,0.4)' viewBox='0 0 12 8'%3E%3Cpath d='M6 8L0 0h12z'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 16px center' }}>
          <option value="" disabled style={{ color: '#000' }}>Select {label}</option>
          {opts.map(o => <option key={o.value||o} value={o.value||o} style={{ color: '#000' }}>{o.label||o}</option>)}
        </select>
      ) : (
        <input type={type} name={name} value={form[name]} onChange={handleInput} placeholder={`Enter ${label}`} 
          style={inputStyle(errors[name])} onFocus={e => e.target.style.borderColor = C} onBlur={e => e.target.style.borderColor = errors[name] ? '#ef4444' : brd} 
          autoComplete={type === 'password' ? 'new-password' : type === 'email' ? 'new-email' : 'off'} />
      )}
      {errors[name] && <div style={{ color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600, fontFamily: "'Inter',sans-serif" }}>{errors[name]}</div>}
    </div>
  );

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', animation: 'fadeIn .4s ease', fontFamily: "'Inter',sans-serif" }}>
      <style>{`
        @keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
        .tab-btn:hover { background: rgba(255,255,255,.06) !important; transform: translateX(4px); }
      `}</style>

      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 32, color: tc, margin: '0 0 8px', letterSpacing: -.5 }}>Register Student</h1>
        <p style={{ color: sc, fontSize: 15, margin: 0, fontWeight: 600, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Onboard a new student into your classroom</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 32, alignItems: 'start' }}>
        {/* ════ LEFT: SIDEBAR TABS ════ */}
        <div style={{ background: cb, border: `1px solid ${brd}`, borderRadius: 24, padding: 16, display: 'flex', flexDirection: 'column', gap: 8, position: 'sticky', top: 90 }}>
          {TABS.map((t, i) => {
            const act = activeTab === t.id;
            return (
              <button key={t.id} onClick={() => setActiveTab(t.id)} className="tab-btn" type="button"
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', borderRadius: 18, border: act ? `1px solid ${C}40` : '1px solid transparent', background: act ? `${C}15` : 'transparent', textAlign: 'left', cursor: 'pointer', transition: 'all .2s' }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: act ? C : 'rgba(255,255,255,.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, boxShadow: act ? `0 8px 24px ${C}50` : 'none', transition: 'all .3s', color: act ? '#fff' : tc }}>
                  {t.icon}
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: act ? '#fff' : tc, fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: 2 }}>
                    Step {i + 1}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: act ? '#a5b4fc' : sc }}>{t.label}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* ════ RIGHT: CONTENT AREA ════ */}
        <form onSubmit={handleSubmit} autoComplete="off" style={{ background: cb, border: `1px solid ${brd}`, borderRadius: 32, padding: 40, boxShadow: '0 20px 60px rgba(0,0,0,.15)', minHeight: 520, display: 'flex', flexDirection: 'column' }}>
          
          {/* TAB 1: STUDENT DETAILS */}
          {activeTab === 'details' && (
            <div style={{ animation: 'slideIn .3s ease', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: C + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>📝</div>
                <div>
                  <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 22, fontWeight: 800, color: tc, margin: 0 }}>Student Details</h3>
                  <p style={{ fontSize: 13, color: sc, margin: '4px 0 0', fontWeight: 600 }}>Basic info, school details & account security</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                {renderField('First Name', 'firstName', 'text', true)}
                {renderField('Last Name', 'lastName', 'text', true)}
                {renderField('Roll Number', 'rollNumber', 'text', true, 'e.g. 104A')}
                {renderField('Email Address', 'email', 'email', true)}
                {renderField('Gender', 'gender', 'select', true, '', [{value: 'male', label: 'Male'}, {value: 'female', label: 'Female'}, {value: 'other', label: 'Other/Prefer not to say'}])}
                
                <div style={{ position: 'relative' }}>
                  {renderField('Date of Birth', 'dob', 'date', true, 'Auto-calc age')}
                  {form.dob && <div style={{ position: 'absolute', right: 16, top: 40, fontSize: 12, color: '#10b981', fontWeight: 800 }}>Age: {calcAge(form.dob)}</div>}
                </div>
                
                {renderField('Student Mobile', 'studentMobile', 'tel', false, 'Optional')}
                {renderField('School Name', 'schoolName', 'text', true)}
                {renderField('Class / Standard', 'standard', 'select', true, '', ["Nursery", "KG", "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"])}
                {renderField('Section', 'section', 'text', false, 'Optional')}
                {renderField('Password', 'password', 'password', true, 'Min 8 chars')}
                {renderField('Confirm Password', 'confirmPassword', 'password', true)}
              </div>
            </div>
          )}

          {/* TAB 2: DISABILITY INFO */}
          {activeTab === 'disability' && (
            <div style={{ animation: 'slideIn .3s ease', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: '#10b98120', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🏥</div>
                <div>
                  <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 22, fontWeight: 800, color: tc, margin: 0 }}>Disability Information</h3>
                  <p style={{ fontSize: 13, color: sc, margin: '4px 0 0', fontWeight: 600 }}>Diagnosis and cognitive level for tailored learning</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 24 }}>
                {renderField('Disability / Diagnosis', 'disability', 'select', true, '', ["ADHD", "Autism Spectrum Disorder", "Learning Disability", "Slow Learner", "Dyslexia", "Dyscalculia", "Other"])}
                {renderField('Cognitive / Learning Level', 'cognitiveLevel', 'select', true, 'For AI recommendations', ["Beginner", "Intermediate", "Advanced"])}
              </div>
            </div>
          )}

          {/* TAB 3: PARENT DETAILS */}
          {activeTab === 'parent' && (
            <div style={{ animation: 'slideIn .3s ease', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: '#f59e0b20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>👨‍👩‍👧</div>
                <div>
                  <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 22, fontWeight: 800, color: tc, margin: 0 }}>Parent Details</h3>
                  <p style={{ fontSize: 13, color: sc, margin: '4px 0 0', fontWeight: 600 }}>Link the student to their parent/guardian</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 24 }}>
                {renderField('Parent Mobile Number', 'parentMobile', 'tel', true, 'For parent linking')}
                
                <div style={{ marginTop: 12, padding: 20, background: 'rgba(245,158,11,.1)', borderRadius: 18, border: `1px dashed rgba(245,158,11,.3)`, display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ fontSize: 24 }}>💡</div>
                  <div style={{ fontSize: 13, color: '#fcd34d', fontWeight: 600, lineHeight: 1.5, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                    The parent can use this mobile number and the student's roll number to link their account and track their progress on the Parent Dashboard.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div style={{ borderTop: `1px solid ${brd}`, paddingTop: 24, marginTop: 32, display: 'flex', justifyContent: 'flex-end', gap: 16 }}>
            {activeTab !== 'details' && (
              <button type="button" onClick={() => setActiveTab(activeTab === 'parent' ? 'disability' : 'details')}
                style={{ padding: '14px 28px', borderRadius: 14, background: cb, border: `1px solid ${brd}`, color: sc, fontWeight: 800, fontSize: 14, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                Back
              </button>
            )}
            
            {activeTab !== 'parent' ? (
              <button type="button" onClick={nextTab}
                style={{ padding: '14px 32px', borderRadius: 14, border: 'none', background: 'rgba(255,255,255,.1)', color: '#fff', fontWeight: 800, fontSize: 14, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", backdropFilter: 'blur(10px)', transition: 'all .3s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.15)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,.1)'}>
                Continue →
              </button>
            ) : (
              <button type="submit" disabled={regMut.isPending}
                style={{ padding: '14px 36px', borderRadius: 14, border: 'none', background: GRADIENT, color: '#fff', fontWeight: 800, fontSize: 15, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", boxShadow: `0 8px 32px ${C}55`, transition: 'all .3s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                {regMut.isPending ? '⏳ Registering...' : '🎉 Register Student'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
