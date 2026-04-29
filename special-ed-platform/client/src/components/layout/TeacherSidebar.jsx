// components/layout/TeacherSidebar.jsx
// Matches the exact style of DashboardShared Sidebar:
// 240/72px, hamburger/chevron, Nunito/Fredoka One, active left border,
// SVG logout, tooltips on collapse, section headers
import { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';

const C = '#6366f1'; // teacher accent color (indigo)
const GRADIENT = 'linear-gradient(135deg,#6366f1,#818cf8,#a5b4fc)';

// ─── nav config ─────────────────────────────────────────────────
const NAV = [
  {
    section: 'Overview',
    items: [
      { to: '/teacher/dashboard',     icon: '🎯', label: 'Dashboard'          },
      { to: '/teacher/schedule',      icon: '📅', label: 'Schedule / Planner'  },
      { to: '/teacher/notifications', icon: '🔔', label: 'Notifications'      },
    ],
  },
  {
    section: 'My Classroom',
    items: [
      { to: '/teacher/students',          icon: '👩‍🎓', label: 'Students Management' },
      { to: '/teacher/students/register', icon: '➕',   label: 'Register Student'    },
      { to: '/teacher/attendance',        icon: '📋',   label: 'Attendance'           },
      { to: '/teacher/students/profiles', icon: '🗂️',  label: 'Student Profiles'     },
    ],
  },
  {
    section: 'Activities & Worksheets',
    items: [
      { to: '/teacher/assign-activities',  icon: '📤', label: 'Assign Worksheets'     },
      { to: '/teacher/worksheets/upload',  icon: '📄', label: 'Worksheets Management' },
      { to: '/teacher/activities/create',  icon: '✏️', label: 'Create Activity'        },
    ],
  },
  {
    section: 'Progress & Feedback',
    items: [
      { to: '/teacher/progress',           icon: '📊', label: 'Performance & Analytics' },
      { to: '/teacher/feedback',           icon: '💬', label: 'Feedback & Communication'},
      { to: '/teacher/analytics',          icon: '📈', label: 'Analytics'                },
      { to: '/teacher/cognitive-map',      icon: '🧠', label: 'Cognitive Map'            },
      { to: '/teacher/ai-recommendations', icon: '🤖', label: 'AI Recommendations'      },
    ],
  },
  {
    section: 'Reports',
    items: [
      { to: '/teacher/reports/generate', icon: '📑', label: 'Generate Reports' },
      { to: '/teacher/reports/monthly',  icon: '🗓️', label: 'Monthly Summary'  },
    ],
  },
  {
    section: 'Rewards & Communication',
    items: [
      { to: '/teacher/rewards',       icon: '🏆', label: 'Rewards & Progress' },
      { to: '/teacher/parents',        icon: '👨‍👩‍👧', label: 'Parent Messages' },
      { to: '/teacher/announcements',  icon: '📣', label: 'Announcements'      },
    ],
  },
];

export default function TeacherSidebar({ open, onToggle }) {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const { pathname }     = useLocation();
  const { darkMode: D } = useTheme();

  const handleLogout = async () => {
    try { await logout(); } catch(e) {}
    navigate('/login');
  };

  // Check if a nav item is active
  const isActive = (to) => {
    if (to === '/teacher/dashboard') return pathname === '/teacher/dashboard' || pathname === '/teacher';
    return pathname === to || pathname.startsWith(to + '/');
  };

  return (
    <div style={{ position:"fixed",top:0,left:0,bottom:0,zIndex:110,width:open?240:72,background:D?"rgba(8,8,18,.98)":"#fafbfd",backdropFilter:"blur(24px)",borderRight:`1px solid ${D?"rgba(255,255,255,.07)":"#e8ecf2"}`,boxShadow:open?(D?"4px 0 32px rgba(0,0,0,.15)":"4px 0 24px rgba(0,0,0,.06)"):(D?"2px 0 12px rgba(0,0,0,.08)":"2px 0 8px rgba(0,0,0,.03)"),transition:"width .3s cubic-bezier(.4,0,.2,1)",display:"flex",flexDirection:"column",overflow:"visible",fontFamily:"'Inter',sans-serif" }}>

      {/* ── Logo / Toggle Header ── */}
      <div style={{ padding:"14px 12px",borderBottom:`1px solid ${D?"rgba(255,255,255,.06)":"rgba(0,0,0,.05)"}`,flexShrink:0,height:72,display:"flex",flexDirection:"column",justifyContent:"center",overflow:"hidden" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10,justifyContent:open?"flex-start":"center" }}>
          {open ? (
            <>
              <div style={{ width:42,height:42,borderRadius:13,background:GRADIENT,display:"flex",alignItems:"center",justifyContent:"center",fontSize:21,boxShadow:`0 4px 14px ${C}44`,flexShrink:0 }}>🏫</div>
              <div style={{ flex:1,overflow:"hidden" }}><div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:15,color:D?"#fff":"#1e293b",whiteSpace:"nowrap",lineHeight:1.2 }}>City Pride School</div></div>
              <button onClick={onToggle} title="Minimize sidebar"
                style={{ width:28,height:28,borderRadius:9,border:`1px solid ${D?"rgba(255,255,255,.12)":"rgba(0,0,0,.08)"}`,background:D?"rgba(255,255,255,.06)":"rgba(0,0,0,.03)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .2s",color:D?"rgba(255,255,255,.5)":"#94a3b8",fontSize:13 }}
                onMouseEnter={e=>{e.currentTarget.style.background=C+"22";e.currentTarget.style.borderColor=C+"55";e.currentTarget.style.color=C;}}
                onMouseLeave={e=>{e.currentTarget.style.background=D?"rgba(255,255,255,.06)":"rgba(0,0,0,.03)";e.currentTarget.style.borderColor=D?"rgba(255,255,255,.12)":"rgba(0,0,0,.08)";e.currentTarget.style.color=D?"rgba(255,255,255,.5)":"#94a3b8";}}>
                <span style={{ display:"inline-block",transition:"transform .3s",transform:"rotate(0deg)",fontSize:12 }}>◀</span>
              </button>
            </>
          ) : (
            <button onClick={onToggle} title="Expand sidebar"
              style={{ width:42,height:42,borderRadius:13,background:D?"rgba(255,255,255,.06)":"rgba(0,0,0,.04)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .2s",color:D?"rgba(255,255,255,.8)":"#1e293b",border:`1px solid ${D?"rgba(255,255,255,.12)":"rgba(0,0,0,.08)"}` }}
              onMouseEnter={e=>{e.currentTarget.style.background=C+"22";e.currentTarget.style.borderColor=C+"55";e.currentTarget.style.color=C;}}
              onMouseLeave={e=>{e.currentTarget.style.background=D?"rgba(255,255,255,.06)":"rgba(0,0,0,.04)";e.currentTarget.style.borderColor=D?"rgba(255,255,255,.12)":"rgba(0,0,0,.08)";e.currentTarget.style.color=D?"rgba(255,255,255,.8)":"#1e293b";}}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            </button>
          )}
        </div>
      </div>

      {/* ── Nav Items ── */}
      <div style={{ flex:1,overflowY:"auto",padding:"12px 10px",overflowX:"hidden",scrollbarWidth:"none",msOverflowStyle:"none" }}>
        <style>{`.sidebar-nav::-webkit-scrollbar { display: none; }`}</style>
        {NAV.map(group => (
          <div key={group.section} className="sidebar-nav">
            {/* Section header — only when expanded */}
            {open && (
              <div style={{ fontSize:9,fontWeight:800,color:D?"rgba(255,255,255,.25)":"#94a3b8",letterSpacing:1.5,textTransform:"uppercase",padding:"12px 14px 4px",whiteSpace:"nowrap" }}>
                {group.section}
              </div>
            )}
            {!open && <div style={{ height:8 }} />}

            {group.items.map((item, idx) => {
              const act = isActive(item.to);
              return (
                <NavLink key={item.to} to={item.to} end={item.to==='/teacher/dashboard'} style={{ textDecoration:'none' }}>
                  <button
                    style={{ width:"100%",display:"flex",alignItems:"center",gap:12,padding:open?"11px 14px":"11px 0",justifyContent:open?"flex-start":"center",borderRadius:14,border:"none",cursor:"pointer",background:act?C+"18":"transparent",borderLeft:act?`3px solid ${C}`:"3px solid transparent",marginBottom:4,transition:"all .2s",animation:`sidebarItem .4s ease ${idx*.04}s both`,position:"relative",fontFamily:"'Nunito',sans-serif" }}
                    onMouseEnter={e=>{if(!act){e.currentTarget.style.background=C+"10";e.currentTarget.style.transform="translateX(3px)";}}}
                    onMouseLeave={e=>{if(!act){e.currentTarget.style.background="transparent";e.currentTarget.style.transform="none";}}}>
                    <span style={{ fontSize:20,flexShrink:0,filter:act?`drop-shadow(0 0 6px ${C})`:"none",transition:"filter .2s" }}>{item.icon}</span>
                    {open && <span style={{ fontSize:13,fontWeight:act?800:700,color:act?C:D?"rgba(255,255,255,.65)":"#475569",whiteSpace:"nowrap",overflow:"hidden" }}>{item.label}</span>}
                    {!open && <div className="sb-tip" style={{ position:"absolute",left:60,background:D?"#1e293b":"#334155",color:"#fff",padding:"6px 12px",borderRadius:8,fontSize:12,fontWeight:800,opacity:0,pointerEvents:"none",transition:"opacity .2s, transform .2s",transform:"translateX(-5px)",whiteSpace:"nowrap",zIndex:1000,boxShadow:"0 4px 12px rgba(0,0,0,.2)" }}>{item.label}</div>}
                    {open&&act && <div style={{ marginLeft:"auto",width:6,height:6,borderRadius:"50%",background:C,boxShadow:`0 0 8px ${C}` }}/>}
                  </button>
                </NavLink>
              );
            })}
          </div>
        ))}
      </div>

      {/* ── Bottom: Logout ── */}
      <div style={{ padding:"12px 10px",borderTop:`1px solid ${D?"rgba(255,255,255,.06)":"rgba(0,0,0,.05)"}`,flexShrink:0 }}>
        <button onClick={handleLogout} style={{ position:"relative",width:"100%",display:"flex",alignItems:"center",gap:12,padding:open?"11px 14px":"11px 0",justifyContent:open?"flex-start":"center",borderRadius:14,border:"none",cursor:"pointer",background:"rgba(239,68,68,.08)",color:"#ef4444",fontSize:13,fontWeight:800,fontFamily:"'Nunito',sans-serif",transition:"all .2s" }}
        onMouseEnter={e=>e.currentTarget.style.background="rgba(239,68,68,.18)"} onMouseLeave={e=>e.currentTarget.style.background="rgba(239,68,68,.08)"}>
          <span style={{ display:"flex",alignItems:"center",justifyContent:"center",width:24,height:24,flexShrink:0 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          </span>
          {open && "Logout"}
          {!open && <div className="sb-tip" style={{ position:"absolute",left:60,background:"#ef4444",color:"#fff",padding:"6px 12px",borderRadius:8,fontSize:12,fontWeight:800,opacity:0,pointerEvents:"none",transition:"opacity .2s, transform .2s",transform:"translateX(-5px)",whiteSpace:"nowrap",zIndex:1000,boxShadow:"0 4px 12px rgba(239,68,68,.3)" }}>Logout</div>}
        </button>
      </div>
    </div>
  );
}
