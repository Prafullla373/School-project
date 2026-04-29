export const ROLE_THEME = {
  student: {
    label: 'Student',
    emoji: '🎒',
    cardBg: 'bg-sky-50',
    border: 'border-sky-400',
    text: 'text-sky-600',
    ring: 'focus:ring-sky-400',
    gradients: ['#667eea', '#764ba2', '#f093fb']
  },
  parent: {
    label: 'Parent',
    emoji: '👨‍👩‍👧',
    cardBg: 'bg-emerald-50',
    border: 'border-emerald-400',
    text: 'text-emerald-600',
    ring: 'focus:ring-emerald-400',
    gradients: ['#43e97b', '#38f9d7', '#4facfe']
  },
  teacher: {
    label: 'Teacher',
    emoji: '📚',
    cardBg: 'bg-amber-50',
    border: 'border-amber-400',
    text: 'text-amber-700',
    ring: 'focus:ring-amber-400',
    gradients: ['#fa709a', '#fee140', '#f093fb']
  },
  admin: {
    label: 'Admin',
    emoji: '🛡️',
    cardBg: 'bg-indigo-50',
    border: 'border-indigo-500',
    text: 'text-indigo-700',
    ring: 'focus:ring-indigo-500',
    gradients: ['#0f0c29', '#302b63', '#667eea']
  },
  default: {
    gradients: ['#667eea', '#f093fb', '#4facfe']
  }
};

export const ROLE_ORDER = ['student', 'parent', 'teacher', 'admin'];

