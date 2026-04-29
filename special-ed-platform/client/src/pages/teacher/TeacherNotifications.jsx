import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../../services/teacherService';
import { motion, AnimatePresence } from 'framer-motion';

const NOTIF_CONFIG = {
  achievement: { icon: '🌟', color: '#f59e0b', colorClass: 'text-amber-500', bgClass: 'bg-amber-500/20', borderClass: 'border-amber-500/30' },
  assignment: { icon: '📄', color: '#10b981', colorClass: 'text-emerald-500', bgClass: 'bg-emerald-500/20', borderClass: 'border-emerald-500/30' },
  mood_alert: { icon: '🚨', color: '#ef4444', colorClass: 'text-red-500', bgClass: 'bg-red-500/20', borderClass: 'border-red-500/30' },
  system: { icon: '💬', color: '#3b82f6', colorClass: 'text-blue-500', bgClass: 'bg-blue-500/20', borderClass: 'border-blue-500/30' },
  default: { icon: '🔔', color: '#8b5cf6', colorClass: 'text-purple-500', bgClass: 'bg-purple-500/20', borderClass: 'border-purple-500/30' },
};

function getTimeAgo(dateString) {
  const diff = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateString).toLocaleDateString();
}

export default function TeacherNotifications() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('All');
  
  const { data: resData, isLoading } = useQuery({
    queryKey: ['teacherNotifications'],
    queryFn: getNotifications,
    refetchInterval: 30000 // Poll every 30s
  });
  
  const notifications = resData?.data?.notifications || resData?.notifications || [];

  const markReadMut = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teacherNotifications'] })
  });

  const markAllReadMut = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teacherNotifications'] })
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filtered = notifications.filter(n => {
    if (filter === 'All') return true;
    if (filter === 'Unread') return !n.isRead;
    if (filter === 'Alerts') return n.type === 'mood_alert';
    if (filter === 'Achievements') return n.type === 'achievement';
    if (filter === 'Assignments') return n.type === 'assignment';
    return true;
  });

  const tabList = ['All', 'Unread', 'Alerts', 'Achievements', 'Assignments'];

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto min-h-screen relative">
      
      {/* Animated Ambient Background Glow */}
      <div className="absolute top-[-100px] left-[20%] w-[600px] h-[400px] blur-[80px] opacity-30 pointer-events-none rounded-full"
           style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.6) 0%, rgba(99,102,241,0.2) 70%)' }}></div>

      <div className="relative z-10">
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 md:p-8 rounded-3xl mb-8 shadow-2xl relative overflow-hidden"
          style={{ 
            background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.6), rgba(55, 48, 163, 0.4))',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          {/* Decorative glowing orbs inside header */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>

          <div className="relative z-10 mb-4 md:mb-0">
            <h2 className="text-3xl md:text-4xl font-black text-white m-0 flex items-center gap-3">
              <span>🔔 Notifications</span>
              <AnimatePresence>
                {unreadCount > 0 && (
                  <motion.span 
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="bg-red-500 text-white text-lg px-4 py-1 rounded-full font-black shadow-[0_4px_14px_rgba(239,68,68,0.4)]"
                  >
                    {unreadCount} New
                  </motion.span>
                )}
              </AnimatePresence>
            </h2>
            <p className="text-indigo-200 font-medium text-lg mt-2">Stay updated with your students' progress and alerts.</p>
          </div>

          {unreadCount > 0 && (
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => markAllReadMut.mutate()}
              disabled={markAllReadMut.isPending}
              className={`relative z-10 px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-all border border-white/20 flex items-center gap-2 ${markAllReadMut.isPending ? 'opacity-70' : 'opacity-100'}`}
              style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
            >
              {markAllReadMut.isPending ? 'Processing...' : '✅ Mark all as read'}
            </motion.button>
          )}
        </motion.div>

        {/* Filter Tabs */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          {tabList.map(tab => {
            const isActive = filter === tab;
            return (
              <motion.button
                key={tab}
                onClick={() => setFilter(tab)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                className={`px-6 py-2.5 rounded-full font-bold text-base transition-all whitespace-nowrap border ${isActive ? 'border-transparent text-white shadow-lg shadow-indigo-500/30' : 'border-white/10 text-indigo-200 hover:bg-white/10 bg-white/5'}`}
                style={{
                  background: isActive ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : undefined,
                }}
              >
                {tab}
              </motion.button>
            );
          })}
        </div>

        {/* Feed List */}
        {isLoading ? (
          <div className="flex justify-center p-12">
            <div className="w-12 h-12 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin"></div>
          </div>
        ) : filtered.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center p-16 rounded-3xl border-2 border-dashed border-white/10 shadow-inner"
            style={{ background: 'rgba(255, 255, 255, 0.02)' }}
          >
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }} className="text-6xl mb-4 opacity-70">
              🍃
            </motion.div>
            <h3 className="text-2xl font-bold text-white mb-2">You're all caught up!</h3>
            <p className="text-indigo-200 font-medium">No {filter.toLowerCase()} notifications to display right now.</p>
          </motion.div>
        ) : (
          <div className="flex flex-col gap-4">
            <AnimatePresence mode="popLayout">
              {filtered.map((notif, idx) => {
                const cfg = NOTIF_CONFIG[notif.type] || NOTIF_CONFIG.default;
                
                return (
                  <motion.div
                    key={notif._id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, height: 0, marginBottom: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`rounded-2xl p-6 relative overflow-hidden group shadow-lg flex gap-5 items-start border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${notif.isRead ? 'border-white/5 bg-white/5 opacity-80' : `border-white/10 bg-slate-900/60`}`}
                    style={{ backdropFilter: 'blur(12px)' }}
                  >
                    {/* Unread Glow Accent Line */}
                    {!notif.isRead && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 shadow-[0_0_15px]" style={{ background: cfg.color, boxShadow: `0 0 15px ${cfg.color}` }} />
                    )}

                    {/* Left Icon Block */}
                    <div className={`w-14 h-14 rounded-2xl shrink-0 flex items-center justify-center text-3xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 shadow-md ${cfg.bgClass} ${cfg.colorClass} ${cfg.borderClass} border`}>
                      {cfg.icon}
                    </div>

                    {/* Content Block */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-2 gap-4">
                        <h4 className={`m-0 text-xl font-bold truncate ${notif.isRead ? 'text-indigo-200' : 'text-white'}`}>
                          {notif.title}
                        </h4>
                        <span className={`text-sm font-black whitespace-nowrap ${notif.isRead ? 'text-indigo-300/60' : cfg.colorClass}`}>
                          {getTimeAgo(notif.createdAt)}
                        </span>
                      </div>
                      
                      <p className={`m-0 text-lg leading-relaxed ${notif.isRead ? 'text-slate-400 font-medium' : 'text-slate-200 font-semibold'}`}>
                        {notif.message}
                      </p>

                      {/* Action Buttons */}
                      {!notif.isRead && (
                        <div className="mt-4 flex gap-3">
                          <motion.button
                            onClick={() => markReadMut.mutate(notif._id)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 border transition-all ${cfg.colorClass} ${cfg.borderClass} hover:${cfg.bgClass}`}
                            style={{ background: 'rgba(255, 255, 255, 0.05)' }}
                          >
                            ✓ Mark as read
                          </motion.button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
