import { motion } from 'framer-motion';

export default function LevelProgressCard({ gData }) {
  const currentLevel  = gData?.currentLevel  ?? 1;
  const totalStars    = gData?.totalStars    ?? 0;
  // Use worksheets count or stars? Wait, gamification.js uses worksheets completed to level up.
  // We'll show progress based on worksheets, or we can just adapt it to stars if that's what the UI is built for.
  const completed     = gData?.worksheetsCompleted ?? 0;
  const starsForNext  = gData?.level?.maxWorksheets ?? 15;
  const currentName   = gData?.level?.name     ?? 'Beginner';
  const nextName      = gData?.nextLevelName ?? `Level ${currentLevel + 1}`;
  const nextIcon      = '🎯';
  const currentIcon   = gData?.level?.icon?.split(' ')[0] ?? '🌟';
  
  // PCT using worksheetsCompleted over maxWorksheets
  const pct           = Math.min((completed / starsForNext) * 100, 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -4, boxShadow: '0 16px 40px #a78bfa33' }}
      transition={{ delay: 0.1, duration: 0.4, type: 'spring' }}
      className="p-5 mb-4 flex items-center gap-5 cursor-default relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg,#1e1b3a,#2d2060)', border: '1px solid #a78bfa44', borderRadius: 28, transition: 'box-shadow 0.3s ease' }}
    >
      {/* Background Bouncing Shapes */}
      <motion.div animate={{ y: [0, -15, 0], rotate: [0, 15, -5, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }} className="absolute top-4 right-1/3 text-purple-400/20 text-5xl" style={{ zIndex: 0 }}>★</motion.div>
      <motion.div animate={{ y: [0, 20, 0], scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }} className="absolute bottom-4 left-1/4 w-12 h-12 rounded-full bg-pink-500/10" style={{ zIndex: 0 }}></motion.div>
      <motion.div animate={{ y: [0, -10, 0], rotate: [0, -25, 10, 0] }} transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }} className="absolute top-1/2 left-8 text-blue-400/10 text-4xl" style={{ zIndex: 0 }}>▲</motion.div>
      <motion.div animate={{ x: [0, 15, 0], y: [0, -15, 0], rotate: [0, 90, 180, 270, 360] }} transition={{ repeat: Infinity, duration: 8, ease: "linear" }} className="absolute bottom-8 right-1/4 text-amber-400/10 text-3xl" style={{ zIndex: 0 }}>◆</motion.div>

      {/* Aeroplane 1: Takeoff from Bottom-Left to Top-Right */}
      <motion.div 
        animate={{ 
          x: [-100, 800], 
          y: [50, -400],
          opacity: [0, 1, 1, 0]
        }} 
        transition={{ 
          repeat: Infinity, 
          duration: 6, 
          ease: "linear" 
        }} 
        className="absolute bottom-0 left-0 text-3xl"
        style={{ zIndex: 0, rotate: -20, filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.3))" }}
      >
        ✈️
      </motion.div>

      {/* Aeroplane 2: Takeoff from Bottom-Right to Top-Left */}
      <motion.div 
        animate={{ 
          x: [100, -800], 
          y: [50, -400],
          opacity: [0, 1, 1, 0]
        }} 
        transition={{ 
          repeat: Infinity, 
          duration: 8, 
          ease: "linear",
          delay: 3
        }} 
        className="absolute bottom-0 right-0 text-3xl"
        style={{ zIndex: 0, rotate: 20, scaleX: -1, filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.3))" }}
      >
        🛩️
      </motion.div>

      {/* current level icon */}
      <motion.div 
        animate={{ y: [-2, 2, -2] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0"
        style={{
          background: 'linear-gradient(135deg,#7c3aed,#a78bfa)',
          boxShadow: '0 0 24px #a78bfa55',
        }}>
        {currentIcon}
      </motion.div>

      {/* info */}
      <div className="flex-1 min-w-0 relative z-10" style={{ fontFamily: "Nunito, sans-serif" }}>
        <p className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-1">
          Current Level
        </p>
        <h2 className="text-xl font-black text-purple-300"
          style={{ fontFamily: "'Fredoka One', cursive", letterSpacing: 1 }}>
          {currentName} — Level {currentLevel}
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">{totalStars} total stars earned 🌟</p>

        {/* progress bar */}
        <div className="mt-3">
          <div className="flex justify-between text-xs font-bold text-gray-400 mb-1">
            <span>{completed} worksheets</span>
            <span>{starsForNext} needed for level up</span>
          </div>
          <div className="h-2.5 overflow-hidden" style={{ background: '#ffffff10', borderRadius: 99 }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1], delay: 0.3 }}
              className="h-full relative"
              style={{ background: 'linear-gradient(90deg,#7c3aed,#a78bfa,#f472b6)', borderRadius: 99 }}
            >
              <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2
                               w-3.5 h-3.5 rounded-full bg-pink-400 border-2 border-white
                               shadow-lg" style={{ boxShadow: '0 0 8px #f472b6' }} />
            </motion.div>
          </div>
        </div>
      </div>

      {/* next level preview */}
      <div className="text-center flex-shrink-0 px-4 py-3 relative z-10"
        style={{ background: '#ffffff08', border: '1px solid #ffffff10', borderRadius: 20 }}>
        <div className="text-3xl">{nextIcon}</div>
        <p className="text-xs text-gray-400 mt-1 font-bold">Next level</p>
        <p className="text-sm font-black text-amber-400">{nextName}</p>
        <p className="text-xs text-gray-400 mt-1 font-bold">
          {Math.max(starsForNext - completed, 0)} more 📝
        </p>
      </div>
    </motion.div>
  );
}
