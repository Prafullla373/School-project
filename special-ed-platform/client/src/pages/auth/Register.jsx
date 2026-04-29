import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';

/* ── Role Config ── */
const ROLES = [
  { id:"student", emoji:"🎒", label:"Student",  desc:"Play & Learn!",     grad:["#667eea","#764ba2","#f093fb"], border:"#a78bfa" },
  { id:"parent",  emoji:"👨‍👩‍👧", label:"Parent",   desc:"Track progress",   grad:["#064e3b","#0f766e","#0369a1"], border:"#10b981" },
  { id:"teacher", emoji:"📚", label:"Teacher",  desc:"Guide students",     grad:["#1e3a8a","#3730a3","#6b21a8"], border:"#6366f1" },
  { id:"admin",   emoji:"🛡️", label:"Admin",    desc:"Manage platform",   grad:["#0f0c29","#302b63","#667eea"], border:"#60a5fa" },
];

/* ── Animated Canvas Background (Full Screen) ── */
function AnimBG({ role }) {
  const ref = useRef(null);
  const cfg = ROLES.find(r => r.id === role) || ROLES[0];
  const colors = cfg.grad;

  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let id;
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    resize(); window.addEventListener("resize", resize);

    const orbs = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
      r: 60 + Math.random() * 150, dx: (Math.random()-.5)*.7, dy: (Math.random()-.5)*.7,
      color: colors[i % 3], alpha: .15+Math.random()*.2,
      pulse: Math.random()*Math.PI*2, ps: .01+Math.random()*.02,
    }));

    const draw = () => {
      ctx.clearRect(0,0,c.width,c.height);
      const g = ctx.createLinearGradient(0,0,c.width,c.height);
      g.addColorStop(0, colors[0]); g.addColorStop(.5, colors[1]); g.addColorStop(1, colors[2]);
      ctx.fillStyle = g; ctx.fillRect(0,0,c.width,c.height);

      orbs.forEach(o => {
        o.pulse += o.ps;
        const pr = o.r + Math.sin(o.pulse)*20;
        const rg = ctx.createRadialGradient(o.x,o.y,0,o.x,o.y,pr);
        rg.addColorStop(0, o.color+"66"); rg.addColorStop(.5, o.color+"22"); rg.addColorStop(1,"transparent");
        ctx.beginPath(); ctx.arc(o.x,o.y,pr,0,Math.PI*2); ctx.fillStyle=rg; ctx.fill();
        o.x+=o.dx; o.y+=o.dy;
        if(o.x<-o.r) o.x=c.width+o.r; if(o.x>c.width+o.r) o.x=-o.r;
        if(o.y<-o.r) o.y=c.height+o.r; if(o.y>c.height+o.r) o.y=-o.r;
      });

      // Overlay pattern to make glass look better
      ctx.fillStyle = "rgba(0,0,0,0.15)";
      ctx.fillRect(0,0,c.width,c.height);

      id = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(id); window.removeEventListener("resize",resize); };
  }, [role]);

  return <canvas ref={ref} style={{position:"fixed",top:0,left:0,width:"100%",height:"100%",zIndex:0,transition:"opacity .5s"}}/>;
}

/* ── Animated Custom Dropdown (Premium) ── */
function CustomSelect({ options, value, onChange, label, baseStyle, setFocused, accentColor }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false); setFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setFocused]);

  const selectedOption = options.find(o => (o.value || o) === value);
  const displayLabel = selectedOption ? (selectedOption.label || selectedOption.value || selectedOption) : `Select ${label}`;

  return (
    <div ref={ref} style={{ position: "relative", width: "100%" }}>
      <div
        onClick={() => { setOpen(!open); setFocused(true); }}
        style={{
          ...baseStyle,
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: value ? "#fff" : "rgba(255,255,255,0.3)"
        }}
      >
        <span>{displayLabel}</span>
        <span style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)", fontSize: 12, opacity: 0.6 }}>▼</span>
      </div>

      {/* Animated Dropdown Menu */}
      <div style={{
        position: "absolute", top: "100%", left: 0, right: 0,
        marginTop: 8, zIndex: 50,
        background: "rgba(20, 25, 40, 0.85)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
        borderRadius: 16, border: "1px solid rgba(255,255,255,0.15)",
        boxShadow: "0 10px 40px rgba(0,0,0,0.5), inset 0 2px 8px rgba(255,255,255,0.05)",
        opacity: open ? 1 : 0, visibility: open ? "visible" : "hidden",
        transform: open ? "translateY(0) scale(1)" : "translateY(-10px) scale(0.98)",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        maxHeight: 220, overflowY: "auto",
        display: "flex", flexDirection: "column", padding: 6,
        transformOrigin: "top center"
      }} className="glass-scroll">
        <div
          onClick={() => { onChange({ target: { value: "" } }); setOpen(false); setFocused(false); }}
          style={{
            padding: "12px 14px", borderRadius: 10, cursor: "pointer",
            color: "rgba(255,255,255,0.5)", fontSize: 14, fontFamily: "'Inter', sans-serif",
            transition: "background 0.2s",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
        >
          Select {label}
        </div>
        {options.map((o, idx) => {
          const val = o.value || o;
          const isSelected = value === val;
          return (
            <div
              key={val}
              onClick={() => { onChange({ target: { value: val } }); setOpen(false); setFocused(false); }}
              style={{
                padding: "12px 14px", borderRadius: 10, cursor: "pointer",
                color: isSelected ? accentColor : "#fff",
                fontWeight: isSelected ? 700 : 500,
                fontSize: 14, fontFamily: "'Inter', sans-serif",
                background: isSelected ? `${accentColor}22` : "transparent",
                border: isSelected ? `1px solid ${accentColor}55` : "1px solid transparent",
                transition: "all 0.2s",
                animation: open ? `fadeInUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) ${idx * 0.04}s both` : "none"
              }}
              onMouseEnter={e => { if (!isSelected) { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.transform = "translateX(4px)"; } }}
              onMouseLeave={e => { if (!isSelected) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.transform = "none"; } }}
            >
              {o.label || o}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Animated Input Field (Glassmorphism) ── */
function Field({ label, icon, type="text", placeholder, value, onChange, error, options, span, accentColor="#a78bfa", hint }) {
  const [focused, setFocused] = useState(false);
  const borderColor = error ? "#ef4444" : focused ? accentColor : "rgba(255,255,255,0.15)";
  const shadowColor = focused ? accentColor+"66" : "transparent";

  const base = {
    width:"100%", padding:"12px 14px", borderRadius:12,
    border:`2px solid ${borderColor}`, fontSize:14, outline:"none", boxSizing:"border-box",
    background: focused ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.04)", 
    fontFamily:"'Inter',sans-serif", fontWeight:500, color:"#fff",
    transition:"all .3s ease", boxShadow:`0 0 16px ${shadowColor}, inset 0 2px 4px rgba(255,255,255,0.05)`,
    backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)"
  };

  return (
    <div style={{gridColumn:span?"1 / -1":"auto", position:"relative", marginBottom:4}}>
      <label style={{display:"flex", alignItems:"center", gap:6, marginBottom:8, fontSize:13, fontWeight:700, color: focused ? accentColor : error ? "#ef4444" : "rgba(255,255,255,0.8)", fontFamily:"'Inter',sans-serif", transition:"color .3s ease"}}>
        <span style={{filter: focused ? "drop-shadow(0 0 8px rgba(255,255,255,0.5))" : "none", transition:"all .3s"}}>{icon}</span> {label}
        {hint && <span style={{fontSize:10,color:"rgba(255,255,255,0.5)",fontWeight:500,marginLeft:4}}>({hint})</span>}
      </label>
      <div style={{position:"relative"}}>
        {options ? (
          <CustomSelect 
            options={options} value={value} onChange={onChange} label={label}
            baseStyle={base} setFocused={setFocused} accentColor={accentColor}
          />
        ) : type === "textarea" ? (
          <textarea value={value} onChange={onChange} placeholder={placeholder} rows={3}
          onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
          style={{...base, resize:"none", lineHeight:1.5}}/>
        ) : (
          <input type={type} value={value} onChange={onChange} placeholder={placeholder}
          onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
          style={base}/>
        )}
      </div>
      {error && <p style={{color:"#ef4444",fontSize:12,margin:"6px 0 0",fontFamily:"'Inter',sans-serif",fontWeight:600, animation:"fadeInUp .3s"}}>⚠️ {error}</p>}
    </div>
  );
}

/* ── Step Progress Bar ── */
function StepBar({ current, total, color }) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:24,justifyContent:"center"}}>
      {Array.from({length:total}).map((_,i) => (
        <div key={i} style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{
            width:32,height:32,borderRadius:"50%",
            background:i<current?color:i===current?"rgba(255,255,255,0.1)":"rgba(255,255,255,0.05)",
            border:`2px solid ${i<=current?color:"rgba(255,255,255,0.2)"}`,
            display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:13,fontWeight:700,fontFamily:"'Inter',sans-serif",
            color:i<current?"#fff":i===current?color:"rgba(255,255,255,.5)",
            boxShadow:i===current?`0 0 16px ${color}66`:"none",
            transition:"all .3s ease",
          }}>
            {i<current ? "✓" : i+1}
          </div>
          {i<total-1 && <div style={{width:32,height:2,borderRadius:99,background:i<current?color:"rgba(255,255,255,.15)",transition:"background .3s"}}/>}
        </div>
      ))}
    </div>
  );
}

/* ── DOB → Age Calculator ── */
function calcAge(dob) {
  if (!dob) return "";
  const today = new Date(), birth = new Date(dob);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age > 0 ? age : "";
}

/* ═══════════════════════════════════════════════════════════════
   REGISTRATION PAGE (GLASSMORPHISM HORIZONTAL SPLIT)
═══════════════════════════════════════════════════════════════ */
export default function Register() {
  const [step, setStep]     = useState(0);
  const [role, setRole]     = useState(null);
  const [form, setForm]     = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [formPage, setFormPage] = useState(0); // Pagination state for form fields

  const { register } = useAuth();
  const navigate = useNavigate();
  const cfg = ROLES.find(r => r.id === role);

  const f = (key, val) => {
    setForm(p => {
      const next = {...p, [key]:val};
      if (key === "dob") next.age = calcAge(val);
      return next;
    });
    setErrors(p => ({...p, [key]:null}));
  };

  /* ── Field definitions per role ── */
  const fieldDefs = {
    student: [
      { key:"firstName",     label:"First Name",            icon:"👤", type:"text",     placeholder:"Aarav",              col:1 },
      { key:"lastName",      label:"Last Name",             icon:"👤", type:"text",     placeholder:"Singh",              col:1 },
      { key:"dob",           label:"Date of Birth",         icon:"🎂", type:"date",     placeholder:"",                   col:1, hint:"Age auto-calculated" },
      { key:"ageDisplay",    label:"Age (Auto-Calculated)", icon:"🔢", type:"readonly",  col:1 },
      { key:"gender",        label:"Gender",                icon:"⚧️", type:"select",   options:[{value:"male",label:"Male"},{value:"female",label:"Female"},{value:"other",label:"Other/Prefer not to say"}], col:1 },
      { key:"email",         label:"Email Address",         icon:"📧", type:"email",    placeholder:"student@email.com",  col:1 },
      
      // Page 2
      { key:"schoolName",    label:"School Name",           icon:"🏫", type:"text",     placeholder:"City Pride School",  col:1 },
      { key:"rollNumber",    label:"Roll Number",           icon:"🏷️", type:"text",     placeholder:"e.g. 12 or 104A",    col:1 },
      { key:"standard",      label:"Class / Standard",      icon:"📚", type:"text",     placeholder:"Class 5",            col:1 },
      { key:"section",       label:"Section",               icon:"🔤", type:"text",     placeholder:"A",                  col:1, hint:"optional" },
      { key:"studentMobile", label:"Student Mobile",        icon:"📱", type:"tel",      placeholder:"+91 99999 00000",    col:1, hint:"optional" },
      { key:"parentMobile",  label:"Parent Mobile",         icon:"📞", type:"tel",      placeholder:"+91 88888 00000",    col:1, hint:"used to link parent" },
      
      // Page 3
      { key:"disability",    label:"Disability / Diagnosis",icon:"🩺", type:"select",   options:["ADHD","Autism Spectrum Disorder","Learning Disability","Slow Learner","Dyslexia","Dyscalculia","Other"],   col:1 },
      { key:"cognitiveLevel",label:"Cognitive / Learning Level", icon:"🧠", type:"select", options:["Beginner","Intermediate","Advanced"], col:1, hint:"for activity recommendations" },
      { key:"password",      label:"Password",              icon:"🔒", type:"password", placeholder:"Min 8 chars",        col:1 },
      { key:"confirmPassword",label:"Confirm Password",     icon:"🔒", type:"password", placeholder:"Repeat password",    col:1 },
    ],
    parent: [
      { key:"fullName",      label:"Parent Full Name",      icon:"👤", type:"text",     placeholder:"Sunita Singh",       col:1 },
      { key:"email",         label:"Email Address",         icon:"📧", type:"email",    placeholder:"parent@email.com",   col:1 },
      { key:"mobile",        label:"Mobile Number",         icon:"📱", type:"tel",      placeholder:"+91 99999 00000",    col:1 },
      { key:"relation",      label:"Relation with Student", icon:"👨‍👩‍👧", type:"select",  options:["Father","Mother","Guardian","Other"], col:1 },
      
      // Page 2
      { key:"studentRollNo", label:"Student Roll Number",   icon:"🏷️", type:"text",     placeholder:"e.g. 12 or 104A",    col:1, hint:"use either Roll No or Mobile" },
      { key:"studentMobile", label:"Student Mobile Number", icon:"📞", type:"tel",      placeholder:"+91 77777 00000",    col:1, hint:"or use this to link" },
      { key:"password",      label:"Password",              icon:"🔒", type:"password", placeholder:"Min 8 chars",        col:1 },
      { key:"confirmPassword",label:"Confirm Password",     icon:"🔒", type:"password", placeholder:"Repeat password",    col:1 },
    ],
    teacher: [
      { key:"fullName",      label:"Full Name",             icon:"👤", type:"text",     placeholder:"Ms. Priya Sharma",   col:1 },
      { key:"email",         label:"Email Address",         icon:"📧", type:"email",    placeholder:"teacher@school.com", col:1 },
      { key:"employeeId",    label:"Employee / Teacher ID", icon:"🏷️", type:"text",     placeholder:"TCH-2024-001",       col:1 },
      { key:"mobile",        label:"Mobile Number",         icon:"📱", type:"tel",      placeholder:"+91 99999 00000",    col:1 },
      { key:"gender",        label:"Gender",                icon:"⚧️", type:"select",   options:[{value:"male",label:"Male"},{value:"female",label:"Female"},{value:"other",label:"Other/Prefer not to say"}], col:1, hint:"optional" },
      { key:"schoolName",    label:"School Name",           icon:"🏫", type:"text",     placeholder:"City Pride School",  col:1 },
      
      // Page 2
      { key:"password",      label:"Password",              icon:"🔒", type:"password", placeholder:"Min 8 chars",        col:1 },
      { key:"confirmPassword",label:"Confirm Password",     icon:"🔒", type:"password", placeholder:"Repeat password",    col:1 },
    ],
    admin: [
      { key:"fullName",      label:"Full Name",             icon:"👤", type:"text",     placeholder:"Dr. Rajesh Kumar",   col:1 },
      { key:"email",         label:"Email Address",         icon:"📧", type:"email",    placeholder:"admin@school.com",   col:1 },
      { key:"adminId",       label:"Admin ID",              icon:"🏷️", type:"text",     placeholder:"ADM-2024-001",       col:1 },
      { key:"mobile",        label:"Mobile Number",         icon:"📱", type:"tel",      placeholder:"+91 99999 00000",    col:1 },
      { key:"roleType",      label:"Role Type",             icon:"🛡️", type:"select",   options:[{value:"admin",label:"Admin"},{value:"superadmin",label:"Super Admin"}], col:1 },
      { key:"designation",   label:"Designation",           icon:"💼", type:"text",     placeholder:"Principal",          col:1 },
      
      // Page 2
      { key:"schoolName",    label:"School Name",           icon:"🏫", type:"text",     placeholder:"City Pride School",  col:1 },
      { key:"password",      label:"Password",              icon:"🔒", type:"password", placeholder:"Min 8 chars",        col:1 },
      { key:"confirmPassword",label:"Confirm Password",     icon:"🔒", type:"password", placeholder:"Repeat password",    col:1 },
    ],
  };

  const validatePage = (fieldsToValidate) => {
    const e = {};
    const required = {
      student:["firstName","lastName","email","gender","dob","rollNumber","parentMobile","schoolName","standard","disability","cognitiveLevel","password","confirmPassword"],
      parent: ["fullName","email","mobile","relation","password","confirmPassword"],
      teacher:["fullName","email","employeeId","mobile","schoolName","password","confirmPassword"],
      admin:  ["fullName","email","mobile","adminId","roleType","password","confirmPassword"],
    };
    let isValid = true;
    
    fieldsToValidate.forEach(fd => {
      // Ignore readonly/UI-only fields
      if (fd.key === "ageDisplay" || fd.type === "divider" || fd.type === "space") return;

      if ((required[role]||[]).includes(fd.key) && !form[fd.key]) {
        e[fd.key] = "This field is required";
        isValid = false;
      }
      if (fd.key === "email" && form.email && !form.email.includes("@")) { 
        e.email = "Enter a valid email"; 
        isValid = false; 
      }
      if (fd.key === "password" && form.password) {
        const passwordRule = /^(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRule.test(form.password)) {
          e.password = "Password must be 8+ chars, include 1 uppercase and 1 number"; 
          isValid = false;
        }
      }
      if (fd.key === "confirmPassword" && form.password !== form.confirmPassword) { 
        e.confirmPassword = "Passwords don't match"; 
        isValid = false; 
      }
      if (role === "parent" && fd.key === "studentRollNo" && !form.studentRollNo && !form.studentMobile) { 
        e.studentRollNo = "Provide Roll Number OR Mobile"; 
        isValid = false; 
      }
    });

    if (!isValid) {
      setErrors(p => ({...p, ...e}));
      toast.error("Please fix the errors before continuing.");
    }
    return isValid;
  };

  const handleNextPage = (currentDefs) => {
    if (validatePage(currentDefs)) {
      setFormPage(p => p + 1);
    }
  };

  const handleSubmit = async (currentDefs) => {
    if (!validatePage(currentDefs)) return;
    setLoading(true);
    try {
      const payload = { ...form, role };
      delete payload.confirmPassword;
      delete payload.age;
      delete payload.ageDisplay;
      delete payload._space;
      delete payload._divider;

      await register(payload);
      toast.success('Account created! 🎉');
      setStep(2);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', position: 'relative', fontFamily: "'Inter',sans-serif", overflow: 'hidden' }}>
      
      <AnimBG role={role||"student"} />

      {/* Main Content Wrapper - Info on LEFT, Form on RIGHT */}
      <div className="login-layout" style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', gap: '60px' }}>
        
        {/* ── LEFT SIDE: Information / Branding ── */}
        <div className="login-info-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingRight: '20px' }}>
          <div style={{ display:"inline-block", background:"rgba(255,255,255,.15)", backdropFilter:"blur(10px)", padding:"12px 24px", borderRadius:50, marginBottom:28, border:"1px solid rgba(255,255,255,.2)", alignSelf: "flex-start", animation:"fadeInDown .5s ease" }} className="school-badge">
            <span style={{ fontSize:20, marginRight:8 }}>🏫</span>
            <span style={{ fontSize:14, fontWeight:800, letterSpacing:2, color:"#fff", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>CITY PRIDE SCHOOL</span>
          </div>
          <h1 style={{fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:"clamp(38px, 4.5vw, 64px)",color:"#fff",margin:"0 0 20px", textShadow:"0 8px 32px rgba(0,0,0,.4)", fontWeight:800, lineHeight: 1.15, animation:"fadeInUp .6s ease .1s both"}}>
            {step === 0 ? <>Join Our<br/>Community.</> : step === 1 ? <>Complete Your<br/>Profile.</> : <>Welcome<br/>Aboard! 🎉</>}
          </h1>
          <p style={{color:"rgba(255,255,255,.85)",fontSize:17,margin:"0 0 0",fontWeight:400, fontFamily:"'Inter',sans-serif", textShadow:"0 2px 8px rgba(0,0,0,.5)", lineHeight: 1.65, maxWidth: 480, animation:"fadeInUp .6s ease .2s both"}}>
            {step === 0 ? "Create an account to access AI-powered, interactive activities designed specifically to support and unlock every child's potential." : 
             step === 1 ? "Just a few more details to get your personalized learning space set up securely." :
             "Your account has been created successfully. You can now sign in to start exploring!"}
          </p>
        </div>

        {/* ── RIGHT SIDE: Glassmorphic Content ── */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <div style={{ perspective: '1200px', width: '100%', maxWidth: step === 1 ? 580 : 500, zIndex: 1, transition:"max-width 0.3s ease" }}>
            
            {/* Front Face Panel */}
            <div style={{
              position:"relative",
              background:"rgba(15, 23, 42, 0.45)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)",
              borderRadius:32, padding:"32px 36px", 
              boxShadow:"0 30px 60px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.15)",
              border:"1px solid rgba(255,255,255,0.1)",
              maxHeight:"80vh"
            }}>
              
              {step === 0 && (
                <div style={{animation:"fadeInUp .5s ease"}}>
                  <p style={{color:"rgba(255,255,255,0.8)",fontSize:12,margin:"0 0 16px",fontWeight:700, fontFamily:"'Plus Jakarta Sans',sans-serif", letterSpacing:1.5}}>I AM REGISTERING AS A...</p>

                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
                    {ROLES.map(r => (
                      <button key={r.id} onClick={() => { setRole(r.id); setFormPage(0); }}
                      style={{
                        padding:"14px 10px",borderRadius:16,
                        border:`2px solid ${role===r.id?r.border:"rgba(255,255,255,0.08)"}`,
                        background:role===r.id?`${r.border}33`:"rgba(255,255,255,0.03)",
                        cursor:"pointer",transition:"all .3s cubic-bezier(0.4, 0, 0.2, 1)",
                        transform:role===r.id?"scale(1.02) translateY(-2px)":"none",
                        boxShadow:role===r.id?`0 16px 32px ${r.border}44, inset 0 2px 10px rgba(255,255,255,0.1)`:"0 4px 12px rgba(0,0,0,.1)",
                        display:"flex",flexDirection:"column",alignItems:"center",gap:8,
                        textAlign:"center", backdropFilter:"blur(8px)"
                      }}>
                        <div style={{fontSize:24, background: role===r.id ? r.border+"44" : "rgba(255,255,255,0.05)", width: 44, height: 44, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", border:`1px solid ${role===r.id ? r.border : "rgba(255,255,255,0.1)"}`, transition:"all .3s"}}>{r.emoji}</div>
                        <div>
                          <div style={{fontSize:14,fontWeight:700,color:"#fff",fontFamily:"'Plus Jakarta Sans',sans-serif",marginBottom:4}}>{r.label}</div>
                          <div style={{fontSize:11,fontWeight:500,color:"rgba(255,255,255,0.6)",fontFamily:"'Inter',sans-serif",lineHeight:1.2}}>{r.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>

                  {role && (
                    <button onClick={()=>setStep(1)} style={{width:"100%",padding:"14px",background:`linear-gradient(135deg,${cfg.border},${cfg.border}99)`,color:"#fff",border:"1px solid rgba(255,255,255,0.3)",borderRadius:14,fontSize:16,fontWeight:700,cursor:"pointer",boxShadow:`0 12px 28px ${cfg.border}66, inset 0 2px 8px rgba(255,255,255,0.2)`,animation:"fadeInUp .4s ease",fontFamily:"'Plus Jakarta Sans',sans-serif",transition:"all .3s"}}
                    onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px) scale(1.02)";e.currentTarget.style.boxShadow=`0 20px 40px ${cfg.border}88, inset 0 2px 8px rgba(255,255,255,0.3)`;}}
                    onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow=`0 12px 28px ${cfg.border}66, inset 0 2px 8px rgba(255,255,255,0.2)`;}}>
                      Continue as {cfg.label} →
                    </button>
                  )}

                  <div style={{textAlign:"center",marginTop:20}}>
                    <span style={{color:"rgba(255,255,255,0.6)",fontSize:13,fontWeight:500}}>Already have an account? </span>
                    <Link to="/login" style={{color:"#fff",fontWeight:700,fontSize:13,background:"none",border:"none",cursor:"pointer",fontFamily:"'Inter',sans-serif",textDecoration:"none", borderBottom:"2px solid rgba(255,255,255,0.3)", paddingBottom:2, transition:"all .2s"}} onMouseEnter={e=>e.target.style.borderColor="#fff"} onMouseLeave={e=>e.target.style.borderColor="rgba(255,255,255,0.3)"}>Sign In</Link>
                  </div>
                </div>
              )}

              {step === 1 && (() => {
                const allDefs = fieldDefs[role]||[];
                const CHUNK_SIZE = 6;
                const totalPages = Math.ceil(allDefs.length / CHUNK_SIZE);
                const currentDefs = allDefs.slice(formPage * CHUNK_SIZE, (formPage + 1) * CHUNK_SIZE);

                return (
                  <div style={{animation:"fadeInUp .5s ease"}}>
                    <StepBar current={1 + formPage} total={1 + totalPages} color={cfg?.border||"#a78bfa"}/>

                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 12px",marginBottom:20, minHeight: 280}}>
                      {currentDefs.map((fd) => {
                        if (fd.key==="ageDisplay") return (
                          <div key="ageDisplay" style={{ marginBottom:4 }}>
                            <label style={{display:"block",marginBottom:8,fontSize:13,fontWeight:700,color:"rgba(255,255,255,0.8)",fontFamily:"'Inter',sans-serif"}}>🔢 Age (Auto-Calculated)</label>
                            <div style={{padding:"12px 14px",borderRadius:12,border:"2px solid rgba(255,255,255,0.15)",background:"rgba(255,255,255,0.04)",fontSize:14,fontWeight:600,color:"#fff",fontFamily:"'Inter',sans-serif",minHeight:46, display:"flex", alignItems:"center"}}>
                              {form.age ? `${form.age} years old 🎂` : <span style={{color:"rgba(255,255,255,0.3)",fontWeight:500}}>Enter DOB above...</span>}
                            </div>
                          </div>
                        );

                        return (
                          <div key={fd.key} style={{gridColumn:fd.col==="full"?"1/-1":"auto"}}>
                            <Field
                              label={fd.label} icon={fd.icon} type={fd.type}
                              placeholder={fd.placeholder} hint={fd.hint}
                              options={fd.options}
                              value={form[fd.key]||""}
                              onChange={e=>f(fd.key,e.target.value)}
                              error={errors[fd.key]}
                              accentColor={cfg?.border||"#a78bfa"}
                            />
                          </div>
                        );
                      })}
                    </div>

                    {/* Action buttons */}
                    <div style={{display:"flex",gap:10,marginTop:12}}>
                      {formPage === 0 ? (
                        <button onClick={()=>{setStep(0); setFormPage(0);}} style={{flex:1,padding:"14px",background:"rgba(255,255,255,0.05)",color:"#fff",border:"1px solid rgba(255,255,255,0.2)",borderRadius:14,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"'Inter',sans-serif",transition:"all .2s"}}
                        onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.1)";}}
                        onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.05)";}}>
                          ⬅️ Change Role
                        </button>
                      ) : (
                        <button onClick={()=>setFormPage(p=>p-1)} style={{flex:1,padding:"14px",background:"rgba(255,255,255,0.05)",color:"#fff",border:"1px solid rgba(255,255,255,0.2)",borderRadius:14,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"'Inter',sans-serif",transition:"all .2s"}}
                        onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.1)";}}
                        onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.05)";}}>
                          ⬅️ Previous
                        </button>
                      )}

                      {formPage < totalPages - 1 ? (
                        <button onClick={(e) => { e.preventDefault(); handleNextPage(currentDefs); }}
                        style={{flex:2,padding:"14px",background:`linear-gradient(135deg,${cfg?.border||"#a78bfa"},${cfg?.border?cfg.border+"99":"#7c3aed"})`,color:"#fff",border:"1px solid rgba(255,255,255,0.3)",borderRadius:14,fontSize:16,fontWeight:700,cursor:"pointer",boxShadow:`0 12px 28px ${cfg?.border||"#a78bfa"}66, inset 0 2px 8px rgba(255,255,255,0.2)`,transition:"all .3s",display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontFamily:"'Plus Jakarta Sans',sans-serif"}}
                        onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px) scale(1.02)";}}
                        onMouseLeave={e=>{e.currentTarget.style.transform="none";}}>
                          Next Step ➡️
                        </button>
                      ) : (
                        <button onClick={() => handleSubmit(currentDefs)} disabled={loading}
                        style={{flex:2,padding:"14px",background:loading?"rgba(255,255,255,0.1)":`linear-gradient(135deg,${cfg?.border||"#a78bfa"},${cfg?.border?cfg.border+"99":"#7c3aed"})`,color:"#fff",border:"1px solid rgba(255,255,255,0.3)",borderRadius:14,fontSize:16,fontWeight:700,cursor:loading?"not-allowed":"pointer",boxShadow:loading?"none":`0 12px 28px ${cfg?.border||"#a78bfa"}66, inset 0 2px 8px rgba(255,255,255,0.2)`,transition:"all .3s",display:"flex",alignItems:"center",justifyContent:"center",gap:8,fontFamily:"'Plus Jakarta Sans',sans-serif"}}
                        onMouseEnter={e=>{if(!loading)e.currentTarget.style.transform="translateY(-2px) scale(1.02)";}}
                        onMouseLeave={e=>{e.currentTarget.style.transform="none";}}>
                          {loading?<><span style={{width:18,height:18,border:"3px solid rgba(255,255,255,.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .8s linear infinite",display:"inline-block"}}/> Registering...</>:"🎉 Create Account"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              {step === 2 && (
                <div style={{animation:"fadeInUp .5s ease", textAlign:"center", padding:"20px 0"}}>
                  <div style={{fontSize:72, marginBottom:16, animation:"bounceIn 1s ease"}}>✨</div>
                  <h2 style={{fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:28,color:"#fff",margin:"0 0 10px", fontWeight:700}}>Account Created!</h2>
                  <p style={{color:"rgba(255,255,255,0.7)",fontSize:15,margin:"0 0 24px",fontFamily:"'Inter',sans-serif"}}>Your {cfg?.label} account has been successfully set up.</p>
                  
                  <div style={{display:"inline-block",background:"rgba(255,255,255,0.1)",border:`1px solid ${cfg?.border}`,borderRadius:12,padding:"10px 20px",marginBottom:30,fontSize:14,fontWeight:600,color:"#fff", backdropFilter:"blur(10px)"}}>
                    {cfg?.emoji} {form.firstName||form.fullName||"User"} · {cfg?.label}
                  </div>
                  
                  <Link to="/login" style={{display:"block",padding:"16px",background:`linear-gradient(135deg,${cfg?.border},${cfg?.border}99)`,color:"#fff",border:"1px solid rgba(255,255,255,0.3)",borderRadius:16,fontSize:16,fontWeight:700,cursor:"pointer",boxShadow:`0 12px 28px ${cfg?.border}66, inset 0 2px 8px rgba(255,255,255,0.2)`,fontFamily:"'Plus Jakarta Sans',sans-serif",textDecoration:"none", transition:"all .3s"}}
                  onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px) scale(1.02)";}}
                  onMouseLeave={e=>{e.currentTarget.style.transform="none";}}>
                    🚀 Sign In Now
                  </Link>
                </div>
              )}

            </div>
          </div>
        </div>

      </div>
      
      <style>{`
        input::placeholder, textarea::placeholder { color: rgba(255,255,255,0.3); }

        @keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeInDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bounceIn { 0% { transform: scale(0.8); opacity: 0; } 60% { transform: scale(1.05); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        
        @media (max-width: 900px) {
          .login-layout {
            flex-direction: column !important;
            justify-content: flex-start !important;
            gap: 20px !important;
            padding-top: 40px !important;
            padding-bottom: 40px !important;
          }
          .login-info-panel {
            text-align: center !important;
            padding-right: 0 !important;
            align-items: center !important;
            flex: none !important;
          }
          .school-badge {
            align-self: center !important;
          }
          .login-info-panel p {
            margin: 0 auto !important;
          }
        }
      `}</style>
    </div>
  );
}
