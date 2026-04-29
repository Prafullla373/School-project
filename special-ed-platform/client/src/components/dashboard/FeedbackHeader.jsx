import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FeedbackHeader({
  studentName  = 'Student',
  studentPhoto = null,
  teacherName  = 'Your Teacher',
  teacherPhoto = null,
  summary      = {},
}) {
  const [showAlert, setShowAlert] = useState(true);
  const { unread = 0 } = summary;

  const formatDate = () =>
    new Date().toLocaleDateString('en-IN', {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
    });

  return (
    <div className="relative overflow-hidden rounded-3xl mb-5"
      style={{ background: 'linear-gradient(135deg,#0f0c29,#1a1040,#0d1b2a)' }}>

      {/* Background Shapes */}
      <motion.div animate={{ y: [0, -15, 0], rotate: [0, 15, -5, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }} className="absolute top-4 right-1/3 text-purple-400/20 text-5xl" style={{ zIndex: 0 }}>★</motion.div>
      <motion.div animate={{ y: [0, 20, 0], scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }} className="absolute bottom-4 left-1/4 w-12 h-12 rounded-full bg-pink-500/10" style={{ zIndex: 0 }}></motion.div>
      <motion.div animate={{ y: [0, -10, 0], rotate: [0, -25, 10, 0] }} transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }} className="absolute top-1/2 left-8 text-blue-400/10 text-4xl" style={{ zIndex: 0 }}>▲</motion.div>

      {/* bg orbs */}
      {[
        { w: 300, h: 300, c: '#7c3aed', op: .16, t: -90, l: -70, d: 0 },
        { w: 200, h: 200, c: '#f472b6', op: .13, t: -20, r: -50, d: 2 },
        { w: 160, h: 160, c: '#60a5fa', op: .10, b: -50, l: '40%', d: 4 },
      ].map((o, i) => (
        <div key={i} className="absolute rounded-full pointer-events-none"
          style={{
            width: o.w, height: o.h, background: o.c, opacity: o.op,
            filter: 'blur(70px)',
            top: o.t, left: o.l, right: o.r, bottom: o.b,
            animation: `orbF 8s ${o.d}s ease-in-out infinite alternate`,
          }} />
      ))}

      <style>{`
        @keyframes orbF { 0%{transform:translate(0,0);}   100%{transform:translate(16px,12px);}  }
        @keyframes opulse{
          0%,100%{box-shadow:0 0 0 0 #34d39966;}
          50%    {box-shadow:0 0 0 4px #34d39900;}
        }
      `}</style>

      <div className="relative z-10 px-4 pt-6 pb-5">

        {/* ── TOP ROW: student name + date ── */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {/* student avatar */}
            <motion.div
              initial={{ scale: .5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: .1, type: 'spring', stiffness: 280, damping: 18 }}
              className="w-11 h-11 rounded-full flex items-center justify-center
                         text-xl flex-shrink-0 overflow-hidden"
              style={{
                background: 'linear-gradient(135deg,#7c3aed,#f472b6)',
                boxShadow: '0 0 0 2px #ffffff18',
              }}
            >
              {studentPhoto
                ? <img src={studentPhoto} alt="" className="w-full h-full object-cover" />
                : '👦'}
            </motion.div>

            <div>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-black tracking-widest uppercase"
                style={{ fontSize: '10px', color: '#a78bfa', marginBottom: '2px' }}
              >
                💬 My Messages
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: .05 }}
                className="font-black leading-tight"
                style={{
                  fontFamily: "'Baloo 2',sans-serif", fontSize: '20px',
                  background: 'linear-gradient(135deg,#fff 20%,#c4b5fd 80%)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}
              >
                {studentName}
              </motion.h1>
            </div>
          </div>

          {/* date */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: .1 }}
            className="rounded-full px-3 py-1.5 text-xs font-bold flex-shrink-0"
            style={{ background: '#ffffff0d', border: '1px solid #ffffff15', color: '#8b8ab8' }}
          >
            📅 {formatDate()}
          </motion.div>
        </div>

        {/* ── BANNER CARD ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: .12 }}
          className="rounded-3xl p-5 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg,#1e1b3a,#2d1f5e,#1a2f50)',
            border: '1px solid #ffffff12',
          }}
        >
          {/* teacher info */}
          <div className="flex items-center gap-3 rounded-2xl p-3 mb-3"
            style={{ background: '#ffffff08', border: '1px solid #ffffff0e' }}
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0 overflow-hidden"
              style={{
                background: 'linear-gradient(135deg,#2563eb,#7c3aed)',
                boxShadow: '0 0 10px #7c3aed33',
              }}>
              {teacherPhoto ? <img src={teacherPhoto} alt="" className="w-full h-full object-cover" /> : '👩‍🏫'}
            </div>
            <div className="flex-1">
              <p className="text-sm font-black text-white">{teacherName}</p>
              <p className="text-xs mt-0.5 flex items-center gap-1.5"
                style={{ color: '#8b8ab8' }}>
                <span className="w-1.5 h-1.5 rounded-full inline-block"
                  style={{
                    background: '#34d399', boxShadow: '0 0 5px #34d399',
                    animation: 'opulse 2s ease infinite'
                  }} />
                Class Teacher
              </p>
            </div>
          </div>

          <div className="rounded-2xl p-4"
            style={{
              background: '#ffffff09', border: '1px solid #ffffff0e',
              borderRadius: '14px',
            }}
          >
            <p className="text-sm leading-relaxed" style={{ color: '#e2e8f0' }}>
              Check below for new messages from your teacher! Read them carefully and don't forget to let your teacher know you got it! 🌟
            </p>
          </div>

          {/* unread alert */}
          <AnimatePresence>
            {showAlert && unread > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: .96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: .96 }}
                transition={{ delay: .75 }}
                className="flex items-center gap-2 rounded-2xl px-3 py-2.5 mt-3"
                style={{
                  background: 'linear-gradient(90deg,#3b82f615,#7c3aed15)',
                  border: '1px solid #3b82f630',
                }}
              >
                <span className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: '#3b82f6', animation: 'opulse 1.5s ease infinite' }} />
                <p className="text-xs font-black flex-1" style={{ color: '#93c5fd' }}>
                  You have {unread} unread message{unread !== 1 ? 's' : ''}!
                </p>
                <button
                  onClick={() => setShowAlert(false)}
                  style={{
                    color: '#6b7280', background: 'none', border: 'none',
                    cursor: 'pointer', fontSize: '16px', lineHeight: 1
                  }}
                >×</button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
