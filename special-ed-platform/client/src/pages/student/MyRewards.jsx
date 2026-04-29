import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { getGamification, getMyProgress, getMyBadges, getStreakCalendar } from '../../services/studentService';
import LevelProgressCard from './rewards/LevelProgressCard';
import LevelSteps from './rewards/LevelSteps';
import BadgesGrid from './rewards/BadgesGrid';
import StarsHistory from './rewards/StarsHistory';
import StreakSection from './rewards/StreakSection';
import RewardsSkeleton from './rewards/RewardsSkeleton';

const TABS = [
  { id: 'badges', label: '🏅 My Badges' },
  { id: 'stars',  label: '⭐ Stars' },
  { id: 'streak', label: '🔥 Streak' },
];

const tabVariants = {
  hidden:  { opacity: 0, scale: 0.98, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.4, type: 'spring' } },
  exit:    { opacity: 0, scale: 0.98, y: -10, transition: { duration: 0.2 } },
};

export default function MyRewards({ user, cfg, darkMode }) {
  const [activeTab, setActiveTab] = useState('badges');
  const [greets, setGreets] = useState({ text: 'Good Morning!', icon: '☀️' });
  const [dateStr, setDateStr] = useState('');
  const [dayStr, setDayStr] = useState('');

  useEffect(() => {
    const d = new Date();
    const h = d.getHours();
    if (h < 12) setGreets({ text: 'Good Morning', icon: '☀️' });
    else if (h < 18) setGreets({ text: 'Good Afternoon', icon: '🌤️' });
    else setGreets({ text: 'Good Evening', icon: '🌙' });
    setDateStr(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
    setDayStr(d.toLocaleDateString('en-US', { weekday: 'long' }));
  }, []);

  const { data: gamificationRes, isLoading: gL } = useQuery({ queryKey: ['gamification'], queryFn: getGamification, refetchInterval: 30000, staleTime: 10000 });
  const { data: progressRes, isLoading: pL } = useQuery({ queryKey: ['myProgress'], queryFn: getMyProgress, refetchInterval: 30000, staleTime: 10000 });
  const { data: badgesRes, isLoading: bL } = useQuery({ queryKey: ['myBadges'], queryFn: getMyBadges, refetchInterval: 30000, staleTime: 10000 });
  const { data: streakRes, isLoading: sL } = useQuery({ queryKey: ['streakCalendar'], queryFn: getStreakCalendar, refetchInterval: 30000, staleTime: 10000 });

  const gData = gamificationRes?.data || {};
  const history = progressRes?.data?.progress || [];
  const badges = badgesRes?.data?.badges || [];
  const streak = streakRes?.data || {};

  // Add month details to streak explicitly if required by component
  if (streak && !streak.month) {
    const d = new Date();
    const MONTH_NAMES = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    streak.month = MONTH_NAMES[d.getMonth() + 1];
    streak.year = d.getFullYear();
    streak.monthNumber = d.getMonth() + 1;
  }

  // adapt progress to starsHistory format (it expects color, icon, activityName)
  const starsHistory = history.map(h => ({
    _id: h._id,
    activityName: h.activityId?.title || h.worksheetId?.title || 'Activity',
    icon: h.cognitiveSkillPracticed === 'Memory' ? '🧠' : '🎮',
    color: '#a78bfa',
    starsEarned: h.starsEarned || 0,
    sessionDate: h.sessionDate
  }));

  const isLoading = gL || pL || bL || sL;
  if (isLoading) return <div className="max-w-4xl mx-auto px-4 py-4"><RewardsSkeleton /></div>;

  return (
    <div className="max-w-4xl mx-auto" style={{ fontFamily: "Nunito, sans-serif" }}>

      {/* Date & Greeting Bar exactly like WelcomeBanner */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        style={{ display:"flex", alignItems:"center", justifyContent:"center", marginBottom:28, flexWrap:"wrap", gap:14 }}
      >
        <motion.div whileHover={{ scale: 1.05, y: -2 }} style={{ display:"flex", alignItems:"center", gap:12, cursor: 'default' }}>
          <div style={{ width:44, height:44, borderRadius:16, background:cfg.color+"22", border:`1px solid ${cfg.color}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>📅</div>
          <div>
            <div style={{ fontFamily:"'Fredoka One',cursive", fontSize:20, color:darkMode?"#fff":"#1e293b", lineHeight:1 }}>{dayStr}</div>
            <div style={{ fontSize:13, fontWeight:700, color:darkMode?"rgba(255,255,255,.45)":"#94a3b8", marginTop:2 }}>{dateStr}</div>
          </div>
        </motion.div>
        <motion.div whileHover={{ scale: 1.05, y: -2 }} style={{ cursor: 'default', display:"inline-flex", alignItems:"center", gap:8, background:darkMode?"rgba(255,255,255,.07)":"rgba(0,0,0,.04)", border:`1px solid ${darkMode?"rgba(255,255,255,.1)":"rgba(0,0,0,.07)"}`, borderRadius:50, padding:"8px 18px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
          <span style={{ fontSize:18 }}>{greets.icon}</span>
          <span style={{ fontSize:14, fontWeight:800, color:darkMode?"rgba(255,255,255,.7)":"#475569", letterSpacing:.5, textTransform: "uppercase" }}>{greets.text}, {user?.name?.split(' ')[0]}!</span>
        </motion.div>
      </motion.div>

      {/* Level progress card */}
      <LevelProgressCard gData={gData} />

      {/* Level roadmap steps */}
      <LevelSteps currentLevel={gData?.currentLevel ?? 1} />

      {/* Tabs */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="flex gap-2 mb-6 rounded-3xl p-2" 
        style={{ background: darkMode ? '#ffffff08' : '#f1f5f9', border: `1px solid ${darkMode ? '#ffffff10' : '#e2e8f0'}` }}
      >
        {TABS.map(tab => (
          <motion.button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            whileHover={{ scale: activeTab === tab.id ? 1.02 : 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-1 py-3 text-sm font-black rounded-2xl transition-colors duration-300 relative overflow-hidden"
            style={{
              background: activeTab === tab.id ? 'linear-gradient(135deg,#7c3aed,#a78bfa)' : 'transparent',
              color: activeTab === tab.id ? '#fff' : (darkMode ? '#94a3b8' : '#64748b'),
              boxShadow: activeTab === tab.id ? '0 8px 24px #7c3aed44' : 'none',
              letterSpacing: 0.5
            }}
          >
            {tab.label}
          </motion.button>
        ))}
      </motion.div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        {activeTab === 'badges' && (
          <motion.div key="badges" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
            <BadgesGrid badges={badges} />
          </motion.div>
        )}
        {activeTab === 'stars' && (
          <motion.div key="stars" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
            <StarsHistory history={starsHistory} />
          </motion.div>
        )}
        {activeTab === 'streak' && (
          <motion.div key="streak" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
            <StreakSection data={streak} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
