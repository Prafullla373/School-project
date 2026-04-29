import { motion } from 'framer-motion';

const LEVELS = [
  { name: 'Beginner',       icon: '🌱' },
  { name: 'Explorer',       icon: '🌟' },
  { name: 'Thinker',        icon: '🧠' },
  { name: 'Problem Solver', icon: '🔍' },
  { name: 'Champion',       icon: '🏆' },
];

export default function LevelSteps({ currentLevel = 1 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.4 }}
      className="flex items-center mb-5 overflow-x-auto pb-1"
      style={{ scrollbarWidth: 'none', fontFamily: "Nunito, sans-serif" }}
    >
      {LEVELS.map((lvl, i) => {
        const state = i + 1 < currentLevel ? 'done'
                    : i + 1 === currentLevel ? 'current'
                    : 'locked';
        return (
          <div key={lvl.name} className="flex items-center flex-shrink-0">
            {/* connector line */}
            {i > 0 && (
              <div
                className="h-0.5 w-8 md:w-14"
                style={{
                  background: state === 'locked' && i >= currentLevel
                    ? '#ffffff12'
                    : 'linear-gradient(90deg,#7c3aed,#a78bfa)',
                }}
              />
            )}

            <div className="flex flex-col items-center">
              <motion.div
                whileHover={state !== 'locked' ? { scale: 1.15, y: -4, cursor: 'pointer' } : { scale: 1.05 }}
                animate={state === 'current' ? {
                  boxShadow: ['0 0 12px #fbbf2466', '0 0 24px #fbbf24aa', '0 0 12px #fbbf2466'],
                } : {}}
                transition={{ duration: state === 'current' ? 2 : 0.2, repeat: state === 'current' ? Infinity : 0 }}
                className="w-11 h-11 rounded-full flex items-center justify-center text-2xl border-2"
                style={{
                  background:
                    state === 'done'    ? 'linear-gradient(135deg,#7c3aed,#a78bfa)'
                  : state === 'current' ? 'linear-gradient(135deg,#f472b6,#fbbf24)'
                  : '#ffffff10',
                  borderColor:
                    state === 'done'    ? '#a78bfa'
                  : state === 'current' ? '#fbbf24'
                  : '#ffffff15',
                }}
              >
                {lvl.icon}
              </motion.div>
              <p className="text-xs font-bold mt-1.5 text-center"
                style={{
                  color: state === 'done'    ? '#a78bfa'
                       : state === 'current' ? '#fbbf24'
                       : '#6b7280',
                  minWidth: '60px',
                }}>
                {lvl.name}
              </p>
            </div>
          </div>
        );
      })}
    </motion.div>
  );
}
