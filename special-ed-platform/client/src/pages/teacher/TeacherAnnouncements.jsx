import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAnnouncements, createAnnouncement, deleteAnnouncement, getStudents } from '../../services/teacherService';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function TeacherAnnouncements() {
  const queryClient = useQueryClient();
  
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState('all');
  const [priority, setPriority] = useState('normal');
  const [selectedStudents, setSelectedStudents] = useState([]);

  // Fetch announcements
  const { data: annData, isLoading } = useQuery({ refetchInterval: 1000, 
    queryKey: ['teacherAnnouncements'],
    queryFn: getAnnouncements,
  });

  // Fetch students for targeting
  const { data: studentsData } = useQuery({ refetchInterval: 1000, 
    queryKey: ['teacherStudents'],
    queryFn: getStudents,
  });

  const createMut = useMutation({
    mutationFn: createAnnouncement,
    onSuccess: () => {
      queryClient.invalidateQueries(['teacherAnnouncements']);
      toast.success('Announcement broadcasted!');
      setComposerOpen(false);
      setTitle('');
      setContent('');
      setAudience('all');
      setPriority('normal');
      setSelectedStudents([]);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create')
  });

  const deleteMut = useMutation({
    mutationFn: deleteAnnouncement,
    onSuccess: () => {
      queryClient.invalidateQueries(['teacherAnnouncements']);
      toast.success('Announcement deleted');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error('Title and message are required');
      return;
    }
    createMut.mutate({ title, content, audience, priority, targetStudents: selectedStudents });
  };

  const handleStudentToggle = (id) => {
    setSelectedStudents(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const students = studentsData?.data?.students || [];
  const announcements = annData?.data?.announcements || [];

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto min-h-screen">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 md:p-8 rounded-3xl mb-8 relative overflow-hidden shadow-2xl"
        style={{ 
          background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.6), rgba(55, 48, 163, 0.4))',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
        
        <div className="relative z-10 mb-4 md:mb-0">
          <h1 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight flex items-center gap-3">
            Announcements <span className="text-4xl drop-shadow-lg">📢</span>
          </h1>
          <p className="text-indigo-200 font-medium text-lg">Broadcast updates instantly to your students and their parents.</p>
        </div>
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setComposerOpen(!composerOpen)}
          className="relative z-10 px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-all border border-white/20 flex items-center gap-2"
          style={{ 
            background: composerOpen ? 'linear-gradient(135deg, #ef4444, #b91c1c)' : 'linear-gradient(135deg, #6366f1, #4f46e5)' 
          }}
        >
          {composerOpen ? '✕ Cancel Draft' : '📝 New Announcement'}
        </motion.button>
      </motion.div>

      <AnimatePresence>
        {/* Composer Section */}
        {composerOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0, scale: 0.95 }}
            animate={{ opacity: 1, height: 'auto', scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.95 }}
            className="mb-10 overflow-hidden"
          >
            <div className="p-6 md:p-8 rounded-3xl shadow-2xl relative"
              style={{ 
                background: 'rgba(15, 23, 42, 0.7)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
              }}
            >
              <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative z-10">
                <input 
                  type="text" 
                  placeholder="✨ Enter a catchy title..." 
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-5 py-4 rounded-2xl text-white text-xl font-bold outline-none transition-all placeholder-indigo-300"
                  style={{ background: 'rgba(255, 255, 255, 0.05)', border: '2px solid rgba(255, 255, 255, 0.1)', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)' }}
                  onFocus={e => e.target.style.borderColor = '#818cf8'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                  maxLength={100}
                />
                
                <textarea 
                  placeholder="Type your important message here..." 
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  className="w-full px-5 py-4 rounded-2xl text-indigo-50 text-lg outline-none transition-all resize-none placeholder-indigo-300/60"
                  style={{ background: 'rgba(255, 255, 255, 0.05)', border: '2px solid rgba(255, 255, 255, 0.1)', minHeight: '150px', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)' }}
                  onFocus={e => e.target.style.borderColor = '#818cf8'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                />

                <div className="flex flex-col md:flex-row gap-5">
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-indigo-200 font-bold uppercase tracking-wider text-xs ml-1">🎯 Target Audience</label>
                    <select 
                      value={audience} 
                      onChange={e => setAudience(e.target.value)} 
                      className="px-5 py-3 rounded-xl text-white outline-none font-semibold cursor-pointer appearance-none"
                      style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                    >
                      <option value="all" className="bg-slate-800">Everyone (Students & Parents)</option>
                      <option value="students" className="bg-slate-800">Only Students</option>
                      <option value="parents" className="bg-slate-800">Only Parents</option>
                      <option value="specific" className="bg-slate-800">Specific Students</option>
                    </select>
                  </div>
                  
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-indigo-200 font-bold uppercase tracking-wider text-xs ml-1">🚨 Priority Level</label>
                    <select 
                      value={priority} 
                      onChange={e => setPriority(e.target.value)} 
                      className="px-5 py-3 rounded-xl text-white outline-none font-semibold cursor-pointer appearance-none"
                      style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                    >
                      <option value="low" className="bg-slate-800">🟢 Low (Subtle)</option>
                      <option value="normal" className="bg-slate-800">🟡 Normal</option>
                      <option value="high" className="bg-slate-800">🔴 High (Alert Banner)</option>
                    </select>
                  </div>
                </div>

                {/* Specific Students Selector */}
                <AnimatePresence>
                  {audience === 'specific' && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-black/20 p-5 rounded-2xl border border-white/5"
                    >
                      <label className="text-indigo-300 font-bold text-sm mb-3 block">Select Target Students:</label>
                      <div className="flex flex-wrap gap-2">
                        {students.map(s => {
                          const isSelected = selectedStudents.includes(s._id);
                          return (
                            <motion.div 
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              key={s._id} 
                              onClick={() => handleStudentToggle(s._id)}
                              className={`px-4 py-2 rounded-full cursor-pointer text-sm font-bold transition-all border ${isSelected ? 'border-indigo-400 text-white' : 'border-white/10 text-slate-300 hover:border-white/30 hover:bg-white/5'}`}
                              style={{
                                background: isSelected ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(255, 255, 255, 0.02)',
                                boxShadow: isSelected ? '0 4px 15px rgba(99, 102, 241, 0.4)' : 'none'
                              }}
                            >
                              {s.userId?.name || 'Unknown'} {isSelected && '✓'}
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit" 
                  disabled={createMut.isPending}
                  className="mt-4 px-8 py-4 rounded-2xl border-none text-white text-xl font-black cursor-pointer flex justify-center items-center gap-3 shadow-2xl relative overflow-hidden group"
                  style={{ background: 'linear-gradient(135deg, #4f46e5, #9333ea)' }}
                >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out"></div>
                  <span className="relative z-10">{createMut.isPending ? 'Sending...' : '🚀 Broadcast Now'}</span>
                </motion.button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* History Feed */}
      <div className="flex items-center gap-3 mb-6 px-2">
        <h2 className="text-2xl font-black text-white m-0">Recent Broadcasts</h2>
        <div className="flex-1 h-px bg-gradient-to-r from-white/20 to-transparent"></div>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center p-12">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin"></div>
        </div>
      ) : announcements.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center p-16 rounded-3xl border-2 border-dashed border-white/10"
          style={{ background: 'rgba(255, 255, 255, 0.02)' }}
        >
          <div className="text-6xl mb-4 opacity-50 drop-shadow-xl">📭</div>
          <p className="text-slate-300 text-lg font-semibold font-['Nunito'] text-center">Your broadcast history is empty.<br/>Click "New Announcement" to send your first message!</p>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-5">
          <AnimatePresence>
            {announcements.map((ann, idx) => {
              const isHighPriority = ann.priority === 'high';
              return (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, height: 0, marginBottom: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={ann._id} 
                  className="rounded-2xl p-6 relative overflow-hidden group shadow-xl"
                  style={{ 
                    background: 'rgba(15, 23, 42, 0.5)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderLeft: `4px solid ${isHighPriority ? '#ef4444' : '#8b5cf6'}`,
                  }}
                >
                  {/* Subtle Background Accent */}
                  <div className="absolute top-0 right-0 w-32 h-32 rounded-full mix-blend-screen opacity-10 blur-2xl pointer-events-none"
                    style={{ background: isHighPriority ? '#ef4444' : '#8b5cf6' }}></div>

                  <div className="flex justify-between items-start mb-3 relative z-10">
                    <h3 className="text-xl md:text-2xl font-black text-white m-0 pr-8">{ann.title}</h3>
                    <motion.button 
                      whileHover={{ scale: 1.1, backgroundColor: 'rgba(239, 68, 68, 0.2)' }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        if(window.confirm('Delete this announcement?')) deleteMut.mutate(ann._id);
                      }}
                      className="absolute top-0 right-0 w-8 h-8 flex items-center justify-center rounded-lg border-none cursor-pointer bg-white/5 text-white/50 hover:text-red-400 transition-colors"
                      title="Delete"
                    >
                      ✕
                    </motion.button>
                  </div>
                  
                  <p className="text-slate-200 text-lg leading-relaxed mb-5 font-['Nunito'] relative z-10">{ann.content}</p>
                  
                  <div className="flex flex-wrap gap-3 items-center pt-4 border-t border-white/10 relative z-10">
                    <span className="px-3 py-1.5 rounded-lg text-xs font-black tracking-wide flex items-center gap-1.5"
                      style={{ 
                        background: isHighPriority ? 'rgba(239, 68, 68, 0.15)' : 'rgba(139, 92, 246, 0.15)',
                        color: isHighPriority ? '#fca5a5' : '#c4b5fd',
                        border: `1px solid ${isHighPriority ? 'rgba(239, 68, 68, 0.3)' : 'rgba(139, 92, 246, 0.3)'}`
                      }}>
                      {isHighPriority ? '🔥 HIGH PRIORITY' : '📢 NORMAL'}
                    </span>
                    <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/5 text-slate-300 border border-white/10 flex items-center gap-1.5">
                      👥 {ann.audience === 'all' ? 'Everyone' : 
                          ann.audience === 'students' ? 'Students Only' : 
                          ann.audience === 'parents' ? 'Parents Only' : 'Specific Students'}
                    </span>
                    <span className="ml-auto text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                      🕒 {new Date(ann.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
