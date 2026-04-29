import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useMarkRead, useMarkUnderstood, useReact } from '../../hooks/useFeedback';
import { useSpeech } from '../../hooks/useSpeech';

const REACTION_KEYS = [
  { key: 'thumbsUp', icon: '👍' },
  { key: 'smile',    icon: '😊' },
  { key: 'star',     icon: '⭐' },
  { key: 'heart',    icon: '❤️' },
];

export default function FeedbackCard({ feedback, index }) {
  const { speak }                   = useSpeech();
  const { mutate: markRead }        = useMarkRead();
  const { mutate: markUnderstood }  = useMarkUnderstood();
  const { mutate: react }           = useReact(feedback._id);

  useEffect(() => {
    if (!feedback.isRead) {
      const t = setTimeout(() => markRead(feedback._id), 2000);
      return () => clearTimeout(t);
    }
  }, [feedback._id, feedback.isRead, markRead]);

  const readAloud = () => speak(`Message from ${feedback.teacherName || 'your teacher'}. ${feedback.feedbackText}.`);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.015, translateY: -4 }}
      transition={{ delay: index * 0.07, duration: 0.4, type: 'spring', stiffness: 300, damping: 20 }}
      className="rounded-3xl overflow-hidden mb-6 shadow-xl relative cursor-default"
      style={{ background: 'linear-gradient(145deg, #1e1b4b, #312e81)', border: '1px solid #4338ca', transformOrigin: 'bottom center' }}
    >
      <div className="flex gap-4 items-start p-6 pb-2">
        <div className="w-14 h-14 rounded-full flex items-center justify-center text-3xl flex-shrink-0 shadow-lg overflow-hidden"
          style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
          {feedback.teacherPhoto ? (
            <img src={feedback.teacherPhoto} alt="" className="w-full h-full object-cover" />
          ) : (
            '👩‍🏫'
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xl font-black text-white m-0 tracking-wide">{feedback.teacherName || 'Teacher'}</p>
          <span className="text-sm font-bold opacity-70" style={{ color: '#c7d2fe' }}>
            {new Date(feedback.createdAt).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        <button onClick={readAloud}
          className="w-12 h-12 rounded-full flex items-center justify-center text-xl flex-shrink-0 hover:bg-white/10 transition-colors"
          style={{ background: '#ffffff11', border: '1px solid #ffffff22' }} title="Read Aloud">🔊</button>
      </div>

      <div className="p-6 pt-4">
        <div className="bg-white/5 rounded-2xl p-5 border border-white/10 relative">
          <span className="text-3xl absolute -top-4 -left-2 opacity-50 text-indigo-300">❝</span>
          <p className="text-lg leading-relaxed font-semibold text-white z-10 relative m-0" style={{ letterSpacing: '0.02em' }}>
            {feedback.feedbackText}
          </p>
          <span className="text-3xl absolute -bottom-6 -right-2 opacity-50 text-indigo-300">❞</span>
        </div>
      </div>

      <div className="flex items-center gap-3 px-6 py-4 bg-black/20 flex-wrap">
        <span className="text-xs font-black text-indigo-300 uppercase tracking-widest mr-2">React:</span>
        {REACTION_KEYS.map(({ key, icon }) => {
          const count   = feedback.reactions?.[key] ?? 0;
          const reacted = feedback.studentReacted?.includes(key);
          return (
            <button key={key} onClick={() => react(key)}
              className="rounded-full px-4 py-1.5 text-lg transition-transform hover:scale-110 active:scale-95"
              style={{
                background: reacted ? 'rgba(167, 139, 250, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                border:     `1px solid ${reacted ? 'rgba(167, 139, 250, 0.4)' : 'rgba(255, 255, 255, 0.1)'}`,
              }}>
              {icon} {count > 0 && <span className="text-sm font-bold text-white ml-1">{count}</span>}
            </button>
          );
        })}
        
        <button
          onClick={() => !feedback.isUnderstood && markUnderstood(feedback._id)}
          disabled={feedback.isUnderstood}
          className="ml-auto rounded-full px-5 py-2 text-sm font-black transition-colors"
          style={{
            background: feedback.isUnderstood ? 'rgba(52, 211, 153, 0.2)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            border:     `1px solid ${feedback.isUnderstood ? 'rgba(52, 211, 153, 0.4)' : 'transparent'}`,
            color:      feedback.isUnderstood ? '#34d399' : '#ffffff',
            cursor:     feedback.isUnderstood ? 'default' : 'pointer',
          }}>
          {feedback.isUnderstood ? '✔ Understood' : 'Got it! 👍'}
        </button>
      </div>
    </motion.div>
  );
}
