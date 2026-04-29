import { DashboardLayout, ROLE_CFG } from '../../components/dashboard/DashboardShared.jsx';
import AdminDashboardStats from './sections/AdminDashboardStats.jsx';
import AdminDashboardDeep from './sections/AdminDashboardDeep.jsx';
import AdminUsers from './sections/AdminUsers.jsx';
import AdminContent from './sections/AdminContent.jsx';
import AdminAnnouncements from './sections/AdminAnnouncements.jsx';
import AdminTestimonials from './sections/AdminTestimonials.jsx';
import AdminAnalytics from './sections/AdminAnalytics.jsx';
import AdminSettings from './sections/AdminSettings.jsx';
import ProfilePage from '../../components/dashboard/ProfilePage.jsx';

/* ════════════════════════════════════════════════════════════════
   🛡️ ADMIN DASHBOARD — Main Router
════════════════════════════════════════════════════════════════ */
function DashAdminContent({ user, cfg, darkMode, activePage, setBannerStats, setBannerMeta }) {
  
  switch (activePage) {
    case 'home':
      return <AdminDashboardStats cfg={cfg} darkMode={darkMode} setBannerStats={setBannerStats} setBannerMeta={setBannerMeta} />;
    case 'dashboard':
      return <AdminDashboardDeep cfg={cfg} darkMode={darkMode} />;
    case 'users':
      return <AdminUsers cfg={cfg} darkMode={darkMode} />;
    case 'content':
      return <AdminContent cfg={cfg} darkMode={darkMode} />;
    case 'school':
      return <AdminSettings cfg={cfg} darkMode={darkMode} />;
    case 'announcements':
      return <AdminAnnouncements cfg={cfg} darkMode={darkMode} />;
    case 'testimonials':
      return <AdminTestimonials cfg={cfg} darkMode={darkMode} />;
    case 'analytics':
      return <AdminAnalytics cfg={cfg} darkMode={darkMode} />;
    case 'profile':
      return <ProfilePage cfg={cfg} darkMode={darkMode} />;
    default:
      return <AdminDashboardStats cfg={cfg} darkMode={darkMode} setBannerStats={setBannerStats} setBannerMeta={setBannerMeta} />;
  }
}

export default function AdminDashboard() {
  const cfg = ROLE_CFG.admin;
  return (
    <DashboardLayout cfg={cfg}>
      {(props) => <DashAdminContent {...props} />}
    </DashboardLayout>
  );
}
