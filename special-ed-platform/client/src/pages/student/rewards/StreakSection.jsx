import { motion } from 'framer-motion';
import { useCountUp } from '../../../hooks/useCountUp';

function CalendarGrid({ month, year, activeDays = [], currentStreak = 0 }) {
  const today     = new Date();
  const todayDate = today.getDate();
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDay = (new Date(year, month - 1, 1).getDay() + 6) % 7;

  const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  const cells = [];
  for (let b = 0; b < firstDay; b++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div style={{ fontFamily: "Nunito, sans-serif" }}>
      <div className="grid grid-cols-7 gap-2 mb-2">
        {DAY_LABELS.map((d, i) => (
          <p key={i} className="text-center font-black"
            style={{ fontSize: '11px', color: '#94a3b8' }}>{d}</p>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {cells.map((d, i) => {
          if (!d) return <div key={`blank-${i}`} />;
          const isToday   = d === todayDate;
          const isActive  = activeDays.includes(d);
          const isFuture  = d > todayDate;

          let bg = '#ffffff08', color = '#ffffff20', border = '1px solid transparent', shadow = 'none';
          if (isToday)        { bg = 'linear-gradient(135deg,#f472b6,#fbbf24)'; color = '#fff'; shadow = '0 4px 12px rgba(244,114,182,0.4)'; }
          else if (isActive)  { bg = 'linear-gradient(135deg,#7c3aed,#a78bfa)'; color = '#fff'; shadow = '0 4px 12px rgba(124,58,237,0.3)'; }
          else if (!isFuture) { bg = '#ffffff06'; color = '#64748b'; border = '1px solid #ffffff0a'; }

          return (
            <motion.div
              key={d}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={!isFuture && !isToday && !isActive ? { background: '#ffffff12', scale: 1.1 } : { scale: 1.05 }}
              transition={{ delay: d * 0.012, type: 'spring', stiffness: 400, damping: 20 }}
              className="aspect-square rounded-xl flex items-center justify-center font-black cursor-default"
              style={{ background: bg, color, fontSize: '12px', border, boxShadow: shadow }}
            >
              {d}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default function StreakSection({ data }) {
  const currentStreak = useCountUp(data?.currentStreak ?? 0, 800, 100);
  const bestStreak    = data?.bestStreak ?? 0;
  const toRecord      = Math.max(bestStreak - (data?.currentStreak ?? 0), 0);

  return (
    <div>
      {/* streak stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 }}
          whileHover={{ scale: 1.05, y: -4, boxShadow: '0 16px 32px rgba(249,115,22,0.2)' }}
          className="rounded-2xl p-6 text-center relative overflow-hidden cursor-default"
          style={{ background: 'linear-gradient(135deg, #1e1b3a, #15132b)', border: '1px solid #f9731633', transition: 'box-shadow 0.3s ease' }}
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-amber-500 opacity-50"></div>
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="text-5xl mb-2"
          >🔥</motion.div>
          <p className="font-black" style={{
            fontFamily: "'Fredoka One', cursive", fontSize: '48px',
            color: '#f97316', lineHeight: 1, filter: 'drop-shadow(0 2px 4px rgba(249,115,22,0.4))'
          }}>
            {currentStreak}
          </p>
          <p className="text-xs mt-2 font-bold tracking-wider uppercase" style={{ color: '#fdba74', fontFamily: "Nunito, sans-serif" }}>Current Streak</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.12 }}
          whileHover={{ scale: 1.05, y: -4, boxShadow: '0 16px 32px rgba(251,191,36,0.2)' }}
          className="rounded-2xl p-6 text-center relative overflow-hidden cursor-default"
          style={{ background: 'linear-gradient(135deg, #1e1b3a, #15132b)', border: '1px solid #fbbf2433', transition: 'box-shadow 0.3s ease' }}
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 to-yellow-300 opacity-50"></div>
          <div className="text-5xl mb-2">🏆</div>
          <p className="font-black" style={{
            fontFamily: "'Fredoka One', cursive", fontSize: '48px',
            color: '#fbbf24', lineHeight: 1, filter: 'drop-shadow(0 2px 4px rgba(251,191,36,0.4))'
          }}>
            {bestStreak}
          </p>
          <p className="text-xs mt-2 font-bold tracking-wider uppercase" style={{ color: '#fde68a', fontFamily: "Nunito, sans-serif" }}>Best Streak Ever</p>
        </motion.div>
      </div>

      {/* calendar */}
      <div className="p-6 rounded-3xl" style={{ background: '#ffffff05', border: '1px solid #ffffff0a' }}>
        <p className="text-[15px] font-black mb-4 flex items-center gap-2 text-slate-200" style={{ fontFamily: "Nunito, sans-serif" }}>
          <span className="text-xl">📅</span> {data?.month ?? 'March'} {data?.year ?? new Date().getFullYear()}
        </p>
        <CalendarGrid
          month={data?.monthNumber ?? new Date().getMonth() + 1}
          year={data?.year ?? new Date().getFullYear()}
          activeDays={data?.activeDays ?? []}
          currentStreak={data?.currentStreak ?? 0}
        />
      </div>

      {/* motivational card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ scale: 1.02, x: 4, boxShadow: '0 8px 24px rgba(251,191,36,0.15)' }}
        transition={{ delay: 0.3 }}
        className="mt-5 rounded-2xl p-5 text-center flex items-center justify-center gap-4 flex-col sm:flex-row cursor-default"
        style={{ background: 'linear-gradient(90deg, #fbbf2415, #f59e0b25)', border: '1px solid #fbbf2444', transition: 'box-shadow 0.3s ease' }}
      >
        <div className="text-left">
          <p className="text-sm font-bold" style={{ color: '#fbbf24', fontFamily: "Nunito, sans-serif" }}>
            Keep going! You're on a <span className="font-black text-white px-1 text-lg">{data?.currentStreak ?? 0}</span> day streak! 🔥
          </p>
          {toRecord > 0 ? (
            <p className="text-[11px] mt-1 font-bold text-amber-200/60 uppercase tracking-wider">
              Just {toRecord} more {toRecord === 1 ? 'day' : 'days'} to beat your record!
            </p>
          ) : (
            <p className="text-[11px] mt-1 font-black text-emerald-400 uppercase tracking-wider">
              🎉 You shattered your own record!
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
