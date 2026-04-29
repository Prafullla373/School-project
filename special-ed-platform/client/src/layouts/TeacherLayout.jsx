// layouts/TeacherLayout.jsx
// Matches DashboardLayout pattern: fixed sidebar + fixed navbar + scrollable content
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import TeacherSidebar from '../components/layout/TeacherSidebar';
import TeacherTopBar  from '../components/layout/TeacherTopBar';
import { useTheme } from '../context/ThemeContext.jsx';

const GF = `@import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Inter:wght@400;500;600;700;800;900&family=Nunito:wght@400;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=Sora:wght@400;600;700;800&display=swap');`;

export default function TeacherLayout() {
  const { darkMode: dark, toggle: toggleDark } = useTheme();
  const [sideOpen, setSideOpen] = useState(true);

  return (
    <div style={{ minHeight:"100vh",background:dark?"#0a0a12":"#f8f9fc",fontFamily:"'Inter',sans-serif",transition:"background .4s" }}>
      <style>{GF}{`
        @keyframes sidebarItem{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:translateX(0)}}
        @keyframes dropDown{from{opacity:0;transform:translateY(-8px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes cardIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        button:hover .sb-tip{opacity:1 !important; transform:translateX(0) !important;}
        @media print {
          .print-reset-layout { margin: 0 !important; padding: 0 !important; max-width: none !important; width: 100% !important; }
        }
      `}</style>
      <div className="print-hide">
        <TeacherSidebar open={sideOpen} onToggle={()=>setSideOpen(p=>!p)} />
        <TeacherTopBar  sidebarOpen={sideOpen} darkMode={dark} onToggleDark={toggleDark} />
      </div>
      <div className="print-reset-layout" style={{ marginLeft:sideOpen?240:72,paddingTop:64,transition:"margin-left .3s cubic-bezier(.4,0,.2,1)",minHeight:"100vh" }}>
        <div className="print-reset-layout" style={{ maxWidth:1200,margin:"0 auto",padding:"30px 26px" }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
