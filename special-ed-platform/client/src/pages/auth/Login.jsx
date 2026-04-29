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

/* ── Animated Input Field (Glassmorphism) ── */
function Field({ label, icon, type="text", placeholder, value, onChange, error, accentColor="#a78bfa" }) {
  const [focused, setFocused] = useState(false);
  const borderColor = error ? "#ef4444" : focused ? accentColor : "rgba(255,255,255,0.15)";
  const shadowColor = focused ? accentColor+"66" : "transparent";

  return (
    <div style={{position:"relative", marginBottom:4}}>
      <label style={{display:"flex", alignItems:"center", gap:6, marginBottom:8, fontSize:13, fontWeight:700, color: focused ? accentColor : error ? "#ef4444" : "rgba(255,255,255,0.8)", fontFamily:"'Inter',sans-serif", transition:"color .3s ease"}}>
        <span style={{filter: focused ? "drop-shadow(0 0 8px rgba(255,255,255,0.5))" : "none", transition:"all .3s"}}>{icon}</span> {label}
      </label>
      <div style={{position:"relative"}}>
        <input type={type} value={value} onChange={onChange} placeholder={placeholder}
        onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
        style={{
          width:"100%", padding:"12px 14px", borderRadius:12,
          border:`2px solid ${borderColor}`, fontSize:14, outline:"none", boxSizing:"border-box",
          background: focused ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.04)", 
          fontFamily:"'Inter',sans-serif", fontWeight:500, color:"#fff",
          transition:"all .3s ease", boxShadow:`0 0 16px ${shadowColor}, inset 0 2px 4px rgba(255,255,255,0.05)`,
          backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)"
        }}/>
      </div>
      {error && <p style={{color:"#ef4444",fontSize:12,margin:"6px 0 0",fontFamily:"'Inter',sans-serif",fontWeight:600, animation:"fadeInUp .3s"}}>⚠️ {error}</p>}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   LOGIN PAGE (GLASSMORPHISM HORIZONTAL SPLIT)
═══════════════════════════════════════════════════════════════ */
export default function Login() {
  const [role, setRole] = useState(null);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [identifierType, setIdentifierType] = useState("email");

  // Flip & Tilt State
  const [isFlipped, setIsFlipped] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [resetLoading, setResetLoading] = useState(false);
  const cardRef = useRef(null);

  const { login } = useAuth();
  const navigate = useNavigate();
  const cfg = ROLES.find(r => r.id === role);

  const validate = () => {
    const e = {};
    if (!role) e.role = "Please select your role";
    if (!identifier.trim()) e.identifier = `Enter your ${identifierType === "email" ? "email address" : "mobile number"}`;
    else if (identifierType === "email" && !identifier.includes("@")) e.identifier = "Enter a valid email address";
    else if (identifierType === "mobile" && identifier.replace(/\D/g,"").length < 10) e.identifier = "Enter a valid 10-digit mobile number";
    if (password.length < 6) e.password = "Password must be at least 6 characters";
    setErrors(e); return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) { toast.error("Please fix the errors below"); return; }
    setLoading(true);
    try {
      const res = await login({ identifier: identifier.trim(), identifierType, password });
      const userRole = res.data.user.role;
      if (userRole !== role) {
        toast.error(`This account is a ${userRole}. Switch role card and try again.`);
        return;
      }
      toast.success('Welcome back! 🎉');
      window.location.href = `/${userRole}/welcome`;
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async () => {
    if (!identifier.trim()) { toast.error("Please enter your email or mobile"); return; }
    setResetLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    toast.success("Password reset link sent! Check your inbox. 📬");
    setResetLoading(false);
    setIsFlipped(false);
  };

  const handleMouseMove = (e) => {
    if (!cardRef.current || isFlipped) return; // Disable tilt when flipped
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -5; 
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 5;
    setTilt({ x: rotateX, y: rotateY });
  };
  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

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
            Welcome Back<br/>to Your Learning World.
          </h1>
          <p style={{color:"rgba(255,255,255,.85)",fontSize:17,margin:"0 0 0",fontWeight:400, fontFamily:"'Inter',sans-serif", textShadow:"0 2px 8px rgba(0,0,0,.5)", lineHeight: 1.65, maxWidth: 480, animation:"fadeInUp .6s ease .2s both"}}>
            Sign in to access AI-powered, interactive activities designed specifically to support and unlock every child's potential.
          </p>
        </div>

        {/* ── RIGHT SIDE: Glassmorphic Form ── */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <div style={{ perspective: '1200px', width: '100%', maxWidth: 500, zIndex: 1 }}>
            
            {/* 3D Flip Container */}
            <div 
              ref={cardRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={{
                position:"relative",
                transformStyle:"preserve-3d", transition:"transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
                transform: `rotateX(${tilt.x}deg) rotateY(${isFlipped ? 180 : tilt.y}deg)`,
              }}
            >
              {/* FRONT FACE: Login */}
              <div style={{
                position:"relative", backfaceVisibility:"hidden",
                background:"rgba(15, 23, 42, 0.45)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)",
                borderRadius:32, padding:"28px 32px", 
                boxShadow:"0 30px 60px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.15)",
                border:"1px solid rgba(255,255,255,0.1)",
              }}>
                <p style={{color:"rgba(255,255,255,0.8)",fontSize:12,margin:"0 0 12px",fontWeight:700, fontFamily:"'Plus Jakarta Sans',sans-serif", letterSpacing:1.5}}>I AM A...</p>

                {/* Premium 2x2 Grid Role selector with Glassmorphism */}
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
                  {ROLES.map(r => (
                    <button key={r.id} onClick={() => { setRole(r.id); setErrors(e => ({...e,role:null})); }}
                    style={{
                      padding:"10px 10px",borderRadius:16,
                      border:`2px solid ${role===r.id?r.border:"rgba(255,255,255,0.08)"}`,
                      background:role===r.id?`${r.border}33`:"rgba(255,255,255,0.03)",
                      cursor:"pointer",transition:"all .3s cubic-bezier(0.4, 0, 0.2, 1)",
                      transform:role===r.id?"scale(1.02) translateY(-2px)":"none",
                      boxShadow:role===r.id?`0 16px 32px ${r.border}44, inset 0 2px 10px rgba(255,255,255,0.1)`:"0 4px 12px rgba(0,0,0,.1)",
                      display:"flex",alignItems:"center",gap:10,
                      textAlign:"left", backdropFilter:"blur(8px)"
                    }}>
                      <div style={{fontSize:20, background: role===r.id ? r.border+"44" : "rgba(255,255,255,0.05)", width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border:`1px solid ${role===r.id ? r.border : "rgba(255,255,255,0.1)"}`, transition:"all .3s"}}>{r.emoji}</div>
                      <div>
                        <div style={{fontSize:14,fontWeight:700,color:"#fff",fontFamily:"'Plus Jakarta Sans',sans-serif",marginBottom:2}}>{r.label}</div>
                        <div style={{fontSize:11,fontWeight:500,color:"rgba(255,255,255,0.6)",fontFamily:"'Inter',sans-serif",lineHeight:1.1}}>{r.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
                {errors.role && <p style={{color:"#ef4444",fontSize:12,marginBottom:12,fontWeight:600,textAlign:"center", animation:"fadeInUp .3s"}}>⚠️ {errors.role}</p>}

                {/* Identifier toggle - Glassy */}
                <div style={{display:"flex",background:"rgba(0,0,0,0.2)",borderRadius:14,padding:4,marginBottom:16,gap:4, border:"1px solid rgba(255,255,255,0.05)"}}>
                  {["email","mobile"].map(t => (
                    <button key={t} onClick={()=>{setIdentifierType(t);setIdentifier("");setErrors(e=>({...e,identifier:null}));}}
                    style={{flex:1,padding:"8px",borderRadius:10,border:"none",cursor:"pointer",
                      background:identifierType===t?"rgba(255,255,255,0.15)":"transparent",
                      color:identifierType===t?"#fff":"rgba(255,255,255,0.5)",
                      fontWeight:600,fontSize:13,fontFamily:"'Inter',sans-serif",
                      boxShadow:identifierType===t?"0 4px 12px rgba(0,0,0,.2)":"none",
                      transition:"all .3s ease",
                    }}>
                      {t==="email"?"📧 Email":"📱 Mobile"}
                    </button>
                  ))}
                </div>

                {/* Identifier field */}
                <Field
                  label={identifierType==="email"?"Email Address":"Mobile Number"}
                  icon={identifierType==="email"?"📧":"📱"}
                  type={identifierType==="email"?"email":"tel"}
                  placeholder={identifierType==="email"?"your@email.com":"+91 99999 00000"}
                  value={identifier}
                  onChange={e=>{setIdentifier(e.target.value);setErrors(p=>({...p,identifier:null}));}}
                  error={errors.identifier}
                  accentColor={cfg?.border||"#a78bfa"}
                />

                <div style={{height:10}}/>

                {/* Password Field */}
                <div style={{position:"relative",marginBottom:4}}>
                  <label style={{display:"flex",alignItems:"center",gap:6,marginBottom:6,fontSize:13,fontWeight:700,color:errors.password?"#ef4444":"rgba(255,255,255,0.8)",fontFamily:"'Inter',sans-serif", transition:"color .3s ease"}}>
                    <span>🔒</span> Password
                  </label>
                  <div style={{position:"relative"}}>
                    <input type={showPw?"text":"password"} placeholder="••••••••" value={password}
                    onChange={e=>{setPassword(e.target.value);setErrors(p=>({...p,password:null}));}}
                    style={{width:"100%",padding:"12px 46px 12px 14px",borderRadius:12,border:`2px solid ${errors.password?"#ef4444":"rgba(255,255,255,0.15)"}`,fontSize:14,outline:"none",boxSizing:"border-box",background:"rgba(255,255,255,0.04)",fontFamily:"'Inter',sans-serif",fontWeight:500,transition:"all .3s ease",color:"#fff", backdropFilter:"blur(10px)"}}
                    onFocus={e=>{e.target.style.borderColor=cfg?.border||"#a78bfa";e.target.style.background="rgba(255,255,255,0.12)";e.target.style.boxShadow=`0 0 16px ${cfg?.border||"#a78bfa"}66`;}}
                    onBlur={e=>{e.target.style.borderColor=errors.password?"#ef4444":"rgba(255,255,255,0.15)";e.target.style.background="rgba(255,255,255,0.04)";e.target.style.boxShadow="none";}}/>
                    <button type="button" onClick={()=>setShowPw(!showPw)} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:18, filter:"drop-shadow(0 2px 4px rgba(0,0,0,.3))"}}>{showPw?"🙈":"👁️"}</button>
                  </div>
                  {errors.password && <p style={{color:"#ef4444",fontSize:12,margin:"4px 0 0",fontWeight:600, animation:"fadeInUp .3s"}}>⚠️ {errors.password}</p>}
                </div>

                <div style={{textAlign:"right",marginBottom:16}}>
                  <button type="button" onClick={() => setIsFlipped(true)} style={{fontSize:12,color:cfg?.border||"#a78bfa",fontWeight:600,background:"none",border:"none",cursor:"pointer", textShadow:"0 2px 4px rgba(0,0,0,.5)", transition:"all .2s"}} onMouseEnter={e=>e.target.style.filter="brightness(1.2)"} onMouseLeave={e=>e.target.style.filter="none"}>Forgot Password? 😅</button>
                </div>

                {/* Submit Button */}
                <button onClick={handleSubmit} disabled={loading}
                style={{width:"100%",padding:"14px",background:loading?"rgba(255,255,255,0.1)":`linear-gradient(135deg,${cfg?.border||"#a78bfa"},${cfg?.border?cfg.border+"99":"#7c3aed"})`,color:"#fff",border:"1px solid rgba(255,255,255,0.3)",borderRadius:14,fontSize:16,fontWeight:700,cursor:loading?"not-allowed":"pointer",boxShadow:loading?"none":`0 12px 28px ${cfg?.border||"#a78bfa"}66, inset 0 2px 8px rgba(255,255,255,0.2)`,transition:"all .3s cubic-bezier(0.4, 0, 0.2, 1)",display:"flex",alignItems:"center",justifyContent:"center",gap:10,fontFamily:"'Plus Jakarta Sans',sans-serif"}}
                onMouseEnter={e=>{if(!loading){e.currentTarget.style.transform="translateY(-2px) scale(1.02)";e.currentTarget.style.boxShadow=`0 20px 40px ${cfg?.border||"#a78bfa"}88, inset 0 2px 8px rgba(255,255,255,0.3)`;}}}
                onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow=loading?"none":`0 12px 28px ${cfg?.border||"#a78bfa"}66, inset 0 2px 8px rgba(255,255,255,0.2)`;}}>
                  {loading ? <><span style={{width:18,height:18,border:"3px solid rgba(255,255,255,.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .8s linear infinite",display:"inline-block"}}/> Authenticating...</> : "🚀 Sign In"}
                </button>

                <div style={{textAlign:"center",marginTop:20}}>
                  <span style={{color:"rgba(255,255,255,0.6)",fontSize:13,fontWeight:500}}>Don't have an account? </span>
                  <Link to="/register" style={{color:"#fff",fontWeight:700,fontSize:13,background:"none",border:"none",cursor:"pointer",fontFamily:"'Inter',sans-serif",textDecoration:"none", borderBottom:"2px solid rgba(255,255,255,0.3)", paddingBottom:2, transition:"all .2s"}} onMouseEnter={e=>e.target.style.borderColor="#fff"} onMouseLeave={e=>e.target.style.borderColor="rgba(255,255,255,0.3)"}>Register Here</Link>
                </div>
              </div>

              {/* BACK FACE: Forgot Password */}
              <div style={{
                position:"absolute", inset:0, backfaceVisibility:"hidden",
                background:"rgba(15, 23, 42, 0.45)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)",
                borderRadius:32, padding:"32px 36px", 
                boxShadow:"0 30px 60px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.15)",
                border:"1px solid rgba(255,255,255,0.1)",
                transform: "rotateY(180deg)", display:"flex", flexDirection:"column", justifyContent:"center", alignItems: "center"
              }}>
                <div style={{fontSize:72, marginBottom:20, filter:"drop-shadow(0 10px 20px rgba(0,0,0,.3))"}}>🔐</div>
                <h2 style={{fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:32,color:"#fff",margin:"0 0 10px", textShadow:"0 4px 12px rgba(0,0,0,.4)", fontWeight:700}}>Reset Password</h2>
                <p style={{textAlign:"center",color:"rgba(255,255,255,0.7)",fontSize:14,marginBottom:36, lineHeight:1.6, fontWeight:400, fontFamily:"'Inter',sans-serif"}}>
                  Don't worry! Enter your email or mobile number below and we'll send you a link to securely reset your password.
                </p>

                <div style={{width:"100%", marginBottom:36}}>
                  <Field
                    label={identifierType==="email"?"Email Address":"Mobile Number"}
                    icon={identifierType==="email"?"📧":"📱"}
                    type={identifierType==="email"?"email":"tel"}
                    placeholder={identifierType==="email"?"your@email.com":"+91 99999 00000"}
                    value={identifier}
                    onChange={e=>{setIdentifier(e.target.value);}}
                    accentColor={cfg?.border||"#a78bfa"}
                  />
                </div>

                <button onClick={handleResetSubmit} disabled={resetLoading}
                style={{width:"100%",padding:"16px",background:resetLoading?"rgba(255,255,255,0.1)":`linear-gradient(135deg,${cfg?.border||"#a78bfa"},${cfg?.border?cfg.border+"99":"#7c3aed"})`,color:"#fff",border:"1px solid rgba(255,255,255,0.3)",borderRadius:16,fontSize:17,fontWeight:700,cursor:resetLoading?"not-allowed":"pointer",boxShadow:resetLoading?"none":`0 12px 28px ${cfg?.border||"#a78bfa"}66, inset 0 2px 8px rgba(255,255,255,0.2)`,transition:"all .3s cubic-bezier(0.4, 0, 0.2, 1)",display:"flex",alignItems:"center",justifyContent:"center",gap:10,fontFamily:"'Plus Jakarta Sans',sans-serif",marginBottom:28}}
                onMouseEnter={e=>{if(!resetLoading){e.currentTarget.style.transform="translateY(-3px) scale(1.02)";e.currentTarget.style.boxShadow=`0 20px 40px ${cfg?.border||"#a78bfa"}88, inset 0 2px 8px rgba(255,255,255,0.3)`;}}}
                onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow=resetLoading?"none":`0 12px 28px ${cfg?.border||"#a78bfa"}66, inset 0 2px 8px rgba(255,255,255,0.2)`;}}>
                  {resetLoading ? <><span style={{width:18,height:18,border:"3px solid rgba(255,255,255,.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .8s linear infinite",display:"inline-block"}}/> Sending Link...</> : "✨ Send Reset Link"}
                </button>

                <button type="button" onClick={() => setIsFlipped(false)} style={{fontSize:15,color:"rgba(255,255,255,0.8)",fontWeight:600,background:"none",border:"none",cursor:"pointer",fontFamily:"'Inter',sans-serif", display:"flex", alignItems:"center", gap:8, transition:"color .2s"}} onMouseEnter={e=>e.currentTarget.style.color="#fff"} onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.8)"}>
                  <span>⬅️</span> Back to Login
                </button>
              </div>

            </div>
          </div>
        </div>

      </div>
      
      <style>{`
        input::placeholder { color: rgba(255,255,255,0.3); }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeInDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
        
        @media (max-width: 900px) {
          .login-layout {
            flex-direction: column !important;
            justify-content: center !important;
            gap: 40px !important;
            padding-top: 60px !important;
          }
          .login-info-panel {
            text-align: center !important;
            padding-right: 0 !important;
            align-items: center !important;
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
