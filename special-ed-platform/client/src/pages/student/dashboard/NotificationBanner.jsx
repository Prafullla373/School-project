import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../../services/apiClient';

export default function NotificationBanner({ notifications, onChange, role = 'student' }) {
  const [activeNotif, setActiveNotif] = useState(null);

  const isBannerActive = (notif) => {
    if (!notif || notif.isRead || notif.isBannerDismissed) return false;
    if (!notif.bannerVisibleUntil) return false;
    return new Date(notif.bannerVisibleUntil).getTime() > Date.now();
  };

  const getRemainingBannerMs = (notif) => {
    if (!notif?.bannerVisibleUntil) return 0;
    return Math.max(0, new Date(notif.bannerVisibleUntil).getTime() - Date.now());
  };

  // Use backend timestamp window to decide active banner.
  useEffect(() => {
    if (notifications && notifications.length > 0) {
      const firstUnread = notifications.find(isBannerActive);
      if (firstUnread && (!activeNotif || activeNotif._id !== firstUnread._id)) {
        setActiveNotif(firstUnread);
      } else if (!firstUnread) {
        setActiveNotif(null);
      }
    }
  }, [notifications, activeNotif?._id]);

  useEffect(() => {
    if (!activeNotif) return;

    let synth;
    if ('speechSynthesis' in window) {
      synth = window.speechSynthesis;
      const utterance = new SpeechSynthesisUtterance(activeNotif.message);
      utterance.rate = 0.9;
    }

    const remainingMs = getRemainingBannerMs(activeNotif);
    if (remainingMs <= 0) {
      dismissLocally(activeNotif._id);
      return undefined;
    }

    // Auto dismiss based on backend-driven banner visibility window
    const timer = setTimeout(() => {
      dismissLocally(activeNotif._id);
    }, remainingMs);

    return () => {
      clearTimeout(timer);
      if (synth) synth.cancel();
    };
  }, [activeNotif]);

  const dismissLocally = async (id) => {
    try {
      await api.patch(`/${role}/notifications/${id}/dismiss-banner`);
      setActiveNotif(null);
      if (onChange) onChange(); // refetch to get updated isBannerDismissed state
    } catch (err) {
      console.error("Failed to dismiss banner", err);
    }
  };

  const getNotifStyles = (type) => {
    switch(type) {
      case 'assignment': return { bg: 'linear-gradient(135deg, #3b82f6, #60a5fa)', icon: '🎯' };
      case 'reminder': return { bg: 'linear-gradient(135deg, #f59e0b, #fbbf24)', icon: '⏰' };
      case 'achievement': return { bg: 'linear-gradient(135deg, #10b981, #34d399)', icon: '⭐' };
      case 'feedback': return { bg: 'linear-gradient(135deg, #8b5cf6, #a855f7)', icon: '📝' };
      case 'announcement': return { bg: 'linear-gradient(135deg, #f97316, #fb923c)', icon: '📢' };
      case 'parent-message': return { bg: 'linear-gradient(135deg, #0891b2, #22d3ee)', icon: '💬' };
      case 'suggestion': return { bg: 'linear-gradient(135deg, #ec4899, #f472b6)', icon: '🧠' };
      case 'retry': return { bg: 'linear-gradient(135deg, #f43f5e, #fb7185)', icon: '🔁' };
      case 'streak': return { bg: 'linear-gradient(135deg, #d946ef, #e879f9)', icon: '🔥' };
      case 'encouragement': return { bg: 'linear-gradient(135deg, #06b6d4, #22d3ee)', icon: '🎉' };
      case 'mood_alert': return { bg: 'linear-gradient(135deg, #ef4444, #f87171)', icon: '😢' };
      case 'system': default: return { bg: 'linear-gradient(135deg, #64748b, #94a3b8)', icon: '🔔' };
    }
  };

  return (
    <AnimatePresence>
      {activeNotif && (
        <motion.div
          initial={{ opacity: 0, x: -500, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 500, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 90, damping: 14 }}
          style={{
            position: 'relative',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            zIndex: 100
          }}
        >
          {/* Doremon-style character bringing the banner */}
          <motion.div
            animate={{ 
              rotate: [-4, 4, -4], 
              y: [0, -6, 0] 
            }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            style={{ 
              fontSize: 54, 
              marginRight: -18, 
              zIndex: 10, 
              position: 'relative',
              filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))'
            }}
          >
            🐱🚁
          </motion.div>

          {/* The actual Banner */}
          <div style={{
            flex: 1,
            background: getNotifStyles(activeNotif.type).bg,
            borderRadius: 20,
            padding: '16px 24px 16px 40px', /* Extra left padding for character overlap */
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
            border: '2px solid rgba(255,255,255,0.2)'
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0,
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              {getNotifStyles(activeNotif.type).icon}
            </div>
            
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 900, color: 'rgba(255,255,255,0.9)', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 4, fontFamily: "'Nunito', sans-serif" }}>
                {activeNotif.title}
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#fff', fontFamily: "'Nunito', sans-serif", lineHeight: 1.3 }}>
                {activeNotif.message}
              </div>
            </div>
            
            <button 
              onClick={() => dismissLocally(activeNotif._id)}
              style={{
                width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', border: 'none',
                color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                fontSize: 16, transition: 'all 0.2s', flexShrink: 0
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.25)'; e.currentTarget.style.transform = 'scale(1.1)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; e.currentTarget.style.transform = 'scale(1)'; }}
            >
              ✕
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
