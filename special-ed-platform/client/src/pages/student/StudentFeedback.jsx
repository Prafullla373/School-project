import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useFeedbackSummary, useMyFeedback } from '../../hooks/useFeedback';
import FeedbackCard from '../../components/dashboard/FeedbackCard';
import { api } from '../../services/apiClient';
import FeedbackHeader from '../../components/dashboard/FeedbackHeader';

export default function StudentFeedback({ user }) {
  const [search,  setSearch]  = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const handleSearch = (val) => {
    setSearch(val);
    clearTimeout(window._sfTimer);
    window._sfTimer = setTimeout(() => setDebouncedSearch(val), 400);
  };

  const params = {
    search:  debouncedSearch || undefined,
  };

  const { data: summary }                            = useFeedbackSummary();
  const { data: feedbacks = [], isLoading, isError } = useMyFeedback(params);

  return (
    <div className="w-full h-full px-4 py-4">
      <FeedbackHeader
        studentName={user?.firstName || user?.name?.split(' ')[0] || 'Student'}
        studentPhoto={user?.profilePhoto}
        teacherName={summary?.teacherName ?? 'Your Teacher'}
        teacherPhoto={summary?.teacherPhoto}
        summary={summary ?? {}}
      />

      <motion.div initial={{ opacity:0,y:12 }} animate={{ opacity:1,y:0 }} transition={{ delay:.05 }}
        className="flex items-center gap-3 rounded-2xl px-4 py-3 mb-6"
        style={{ background:'#1e1b3a', border:'1px solid #ffffff15' }}>
        <span className="text-lg">🔍</span>
        <input value={search} onChange={e => handleSearch(e.target.value)}
          placeholder="Search your messages..."
          className="flex-1 bg-transparent outline-none text-base font-bold"
          style={{ color:'#f1f0ff', fontFamily:'Nunito, sans-serif' }} />
        {search && (
          <button onClick={() => { setSearch(''); setDebouncedSearch(''); }}
            style={{ color:'#6b7280', fontSize:'18px' }}>×</button>
        )}
      </motion.div>

      {isLoading && [1,2,3].map(i => (
        <div key={i} className="rounded-3xl mb-6 animate-pulse"
          style={{ height:'200px', background:'#ffffff08', animationDelay:`${i*.1}s` }} />
      ))}

      {isError && (
        <div className="text-center py-12 bg-white/5 rounded-3xl border border-white/10">
          <p className="text-4xl mb-3">😕</p>
          <p className="text-sm font-bold text-gray-400">
            Couldn't load messages. Please try again!
          </p>
        </div>
      )}

      {!isLoading && !isError && feedbacks.length === 0 && (
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} className="text-center py-16 bg-white/5 rounded-3xl border border-white/10">
          <p className="text-5xl mb-4">💬</p>
          <p className="text-base font-bold text-gray-400">
            No messages from your teacher yet.
          </p>
        </motion.div>
      )}

      <AnimatePresence mode="popLayout">
        {!isLoading && !isError && feedbacks.map((fb, i) => (
          <FeedbackCard key={fb._id} feedback={fb} index={i} />
        ))}
      </AnimatePresence>

      {feedbacks.length > 0 && !isLoading && (
        <p className="text-center text-xs pb-6 pt-4 text-gray-500 font-bold uppercase tracking-widest">
          End of messages
        </p>
      )}
    </div>
  );
}
