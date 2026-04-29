// components/layout/TeacherTopBar.jsx
// Fixed 64px navbar matching DashboardShared Navbar:
// dark mode toggle, notification bell, profile dropdown, page title
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getTeacherNotifications, markTeacherNotificationRead } from '../../services/teacherService';
import { onNewNotification } from '../../services/notificationSocket';

const C = '#6366f1';
const GRADIENT = 'linear-gradient(135deg,#6366f1,#818cf8,#a5b4fc)';

const PAGE_TITLES = {
  dashboard:'Dashboard', schedule:'Schedule', notifications:'Notifications',
  students:'Students', 'students/register':'Register Student', attendance:'Attendance',
  'students/profiles':'Student Profiles', 'assign-activities':'Assign Worksheets',
  'worksheets/upload':'Worksheets', activities:'Activity Library',
  'activities/create':'Create Activity', progress:'Performance',
  feedback:'Feedback', analytics:'Analytics', 'cognitive-map':'Cognitive Map',
  'ai-recommendations':'AI Recommendations', 'reports/generate':'Generate Reports',
  'reports/monthly':'Monthly Summary', rewards:'Rewards', parents:'Parent Messages',
  announcements:'Announcements', settings:'Settings', profile:'My Profile',
};

export default function TeacherTopBar({ sidebarOpen, darkMode, onToggleDark }) {
  const queryClient = useQueryClient();
  const [profileOpen,setProfileOpen] = useState(false);
  const [notifOpen,setNotifOpen]     = useState(false);
  const [scrolled,setScrolled]       = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const D = darkMode;

  useEffect(()=>{ const fn=()=>setScrolled(window.scrollY>10); window.addEventListener("scroll",fn); return()=>window.removeEventListener("scroll",fn); },[]);

  // Derive page key from pathname
  const pageKey = pathname.replace('/teacher/','').replace('/teacher','') || 'dashboard';
  const pageTitle = PAGE_TITLES[pageKey] || 'Dashboard';

  const handleLogout = async () => {
    try { await logout(); } catch(e) {}
    navigate('/login');
  };

  const navBg = D ? (scrolled?"rgba(10,10,20,.98)":"rgba(10,10,20,.7)") : (scrolled?"rgba(250,251,253,.98)":"rgba(250,251,253,.92)");
  const tc = D?"#fff":"#1e293b";
  const sc = D?"rgba(255,255,255,.38)":"#94a3b8";
  const cb = D?"rgba(255,255,255,.06)":"rgba(0,0,0,.04)";
  const br = D?"rgba(255,255,255,.1)":"rgba(0,0,0,.08)";

  const displayUser = { name: user?.name || 'Teacher', profilePhoto: user?.profilePhoto || '' };
  const { data: notifData, refetch: refetchNotifs } = useQuery({
    queryKey: ['teacherNotifications'],
    queryFn: getTeacherNotifications,
    enabled: !!user,
    refetchInterval: 30000,
  });
  const fetchedNotifs = notifData?.data?.notifications || notifData?.notifications || [];
  const unreadCount = fetchedNotifs.filter((n) => !n.isRead).length;
  const unreadLabel = unreadCount > 99 ? '99+' : String(unreadCount);
  const hasUnread = unreadCount > 0;
  const topNotifs = fetchedNotifs.slice(0, 5);

  useEffect(() => {
    if (!user) return undefined;
    const unsub = onNewNotification(() => {
      queryClient.invalidateQueries({ queryKey: ['teacherNotifications'], refetchType: 'active' });
      refetchNotifs();
    });
    return () => {
      unsub();
    };
  }, [user, queryClient, refetchNotifs]);

  return (
    <div style={{ position:"fixed",top:0,left:sidebarOpen?240:72,right:0,zIndex:100,height:64,background:navBg,backdropFilter:"blur(24px)",borderBottom:`1px solid ${D?"rgba(255,255,255,.07)":"#e8ecf2"}`,boxShadow:scrolled?(D?"0 4px 24px rgba(0,0,0,.1)":"0 4px 20px rgba(0,0,0,.04)"):"none",transition:"all .3s",display:"flex",alignItems:"center",padding:"0 24px",gap:16,fontFamily:"'Inter',sans-serif" }}>
      {/* Left: page title */}
      <div style={{ display:"flex",alignItems:"center",gap:12,flex:1 }}>
        <div style={{ width:34,height:34,borderRadius:"50%",background:GRADIENT,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,boxShadow:`0 4px 12px ${C}44`,flexShrink:0 }}>🏫</div>
        <div style={{ width:1,height:24,background:D?"rgba(255,255,255,.12)":"rgba(0,0,0,.1)" }}/>
        <div>
          <div style={{ fontSize:10,fontWeight:800,color:sc,letterSpacing:1 }}>CURRENT PAGE</div>
          <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:16,color:tc }}>{pageTitle}</div>
        </div>
      </div>

      {/* Right: actions */}
      <div style={{ display:"flex",alignItems:"center",gap:10 }}>
        {/* Dark mode toggle */}
        <button onClick={onToggleDark} style={{ width:46,height:26,borderRadius:99,border:"none",cursor:"pointer",background:D?C:"#e2e8f0",position:"relative",transition:"background .3s",flexShrink:0 }}>
          <div style={{ position:"absolute",top:3,left:D?"calc(100% - 22px)":3,width:20,height:20,borderRadius:"50%",background:"#fff",transition:"left .3s",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11 }}>{D?"🌙":"☀️"}</div>
        </button>

        {/* Notification bell */}
        <div style={{ position:"relative" }}>
          <button onClick={()=>{setNotifOpen(p=>!p);setProfileOpen(false);}} style={{ width:40,height:40,borderRadius:13,background:cb,border:`1px solid ${br}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,transition:"all .2s",position:"relative" }}
          onMouseEnter={e=>{e.currentTarget.style.background=C+"20";}} onMouseLeave={e=>{e.currentTarget.style.background=cb;}}>
            🔔
            {hasUnread && (
              <div style={{ position:"absolute",top:-6,right:-8,minWidth:18,height:18,padding:"0 4px",background:"#ef4444",borderRadius:999,display:"flex",alignItems:"center",justifyContent:"center",border:`2px solid ${navBg}`,boxShadow:"0 0 10px rgba(239, 68, 68, 0.5)" }}>
                <span style={{ color:"#fff",fontSize:10,fontWeight:900,lineHeight:1 }}>{unreadLabel}</span>
              </div>
            )}
          </button>
          {notifOpen && (
            <div style={{ position:"absolute",top:50,right:0,width:286,background:D?"#1a1f2e":"#fff",borderRadius:20,boxShadow:"0 20px 60px rgba(0,0,0,.2)",border:`1px solid ${D?"rgba(255,255,255,.08)":"#f1f5f9"}`,padding:"16px",zIndex:200,animation:"dropDown .2s ease" }}>
              <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:15,color:tc,marginBottom:12,display:'flex',justifyContent:'space-between',alignItems:'center' }}>
                <span>🔔 Notifications</span>
                {hasUnread && <span style={{ background:"#ef4444", color:"#fff", fontSize:10, padding:"2px 8px", borderRadius:50, fontWeight:800 }}>{unreadCount} New</span>}
              </div>
              {topNotifs.length === 0 ? (
                <div style={{ textAlign:"center", padding:"20px", color:sc, fontSize:13 }}>No notifications yet!</div>
              ) : (
                <>
                  {topNotifs.map((n, i) => (
                    <div key={i} onClick={async ()=>{ if(!n.isRead){ await markTeacherNotificationRead(n._id); refetchNotifs(); } }} style={{ display:"flex",gap:10,padding:"9px",borderRadius:13,marginBottom:7,background:D?"rgba(255,255,255,.03)":"#f8fafc",cursor:"pointer",transition:"all .15s",opacity:n.isRead?0.6:1 }}>
                      <div style={{ width:32,height:32,borderRadius:11,background:"rgba(99,102,241,.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0 }}>🔔</div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:12,fontWeight:700,color:tc }}>{n.message}</div>
                        <div style={{ fontSize:10,color:"#94a3b8" }}>{new Date(n.createdAt).toLocaleString([], { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' })}</div>
                      </div>
                    </div>
                  ))}
                  <button onClick={()=>{ navigate('/teacher/notifications'); setNotifOpen(false); }} style={{ width:"100%", padding:"10px", background:"none", border:"none", cursor:"pointer", color:C, fontWeight:800, fontSize:13, marginTop:8, fontFamily:"'Nunito',sans-serif" }}>
                    View All Notifications →
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Profile dropdown */}
        <div style={{ position:"relative" }}>
          <button onClick={()=>{setProfileOpen(p=>!p);setNotifOpen(false);}} style={{ display:"flex",alignItems:"center",gap:8,padding:"5px 12px 5px 5px",borderRadius:50,background:cb,border:`1px solid ${br}`,cursor:"pointer",transition:"all .2s" }}
          onMouseEnter={e=>e.currentTarget.style.background=C+"15"} onMouseLeave={e=>e.currentTarget.style.background=cb}>
            <div style={{ width:30,height:30,borderRadius:"50%",background:displayUser.profilePhoto?"transparent":GRADIENT,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,boxShadow:`0 2px 8px ${C}44`,overflow:"hidden" }}>
              {displayUser.profilePhoto ? <img src={displayUser.profilePhoto} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }}/> : '🦉'}
            </div>
            <div style={{ textAlign:"left" }}>
              <div style={{ fontSize:12,fontWeight:800,color:tc }}>{displayUser.name.split(" ")[0]}</div>
              <div style={{ fontSize:10,color:sc,textTransform:"capitalize" }}>teacher</div>
            </div>
            <span style={{ fontSize:10,color:sc }}>▾</span>
          </button>
          {profileOpen && (
            <div style={{ position:"absolute",top:50,right:0,width:196,background:D?"#1a1f2e":"#fff",borderRadius:18,boxShadow:"0 20px 60px rgba(0,0,0,.2)",border:`1px solid ${D?"rgba(255,255,255,.08)":"#f1f5f9"}`,padding:"10px",zIndex:200,animation:"dropDown .2s ease" }}>
              {[["👤","Profile","/teacher/profile"],["⚙️","Settings","/teacher/settings"],["🚪","Logout",null]].map(([ico,lbl,to],i)=>(
                <button key={i} onClick={lbl==="Logout"?handleLogout:()=>{navigate(to);setProfileOpen(false);}} style={{ width:"100%",display:"flex",alignItems:"center",gap:10,padding:"10px 14px",borderRadius:12,border:"none",background:"none",cursor:"pointer",fontSize:13,fontWeight:700,color:lbl==="Logout"?"#ef4444":tc,fontFamily:"'Nunito',sans-serif",transition:"all .15s",textAlign:"left" }}
                onMouseEnter={e=>e.currentTarget.style.background=lbl==="Logout"?"rgba(239,68,68,.1)":D?"rgba(255,255,255,.06)":"#f8fafc"} onMouseLeave={e=>e.currentTarget.style.background="none"}>
                  {ico} {lbl}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
