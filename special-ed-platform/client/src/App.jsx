import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import AppRoutes from './router.jsx';
import RealtimeSyncGate from './components/common/RealtimeSyncGate.jsx';

export default function App() {
  const location = useLocation();
  // Animate only on major domain changes so Layouts/Sidebars do not unmount on nested routes
  const baseKey = location.pathname.split('/')[1] || 'root';

  // Always reset scroll to top on any route change (all modules)
  useEffect(() => {
    // Defer to after paint so transitions/layouts are applied first
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    });
  }, [location.pathname, location.search, location.hash]);

  return (
    <div className="min-h-screen">
      <AnimatePresence mode="wait">
        <motion.div
          key={baseKey}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
        >
          <RealtimeSyncGate />
          <AppRoutes />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

