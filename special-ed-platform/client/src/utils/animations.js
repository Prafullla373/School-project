// Framer Motion animation variants for the Student Home
export const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } }
};

export const fadeInUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }
};

export const bounceIn = {
  hidden: { opacity: 0, scale: 0.6 },
  show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 400, damping: 15 } }
};

export const pulseGlow = {
  animate: {
    boxShadow: [
      '0 0 0px rgba(168,85,247,.3)',
      '0 0 20px rgba(168,85,247,.6)',
      '0 0 0px rgba(168,85,247,.3)'
    ],
    transition: { duration: 2, repeat: Infinity }
  }
};

