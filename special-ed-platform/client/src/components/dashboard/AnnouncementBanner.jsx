import React, { useState } from 'react';

export default function AnnouncementBanner({ announcements }) {
  const [dismissed, setDismissed] = useState(new Set());

  if (!announcements || announcements.length === 0) return null;

  // Only show active, non-dismissed announcements (mostly high priority, or just the latest one)
  const activeAnns = announcements.filter(a => !dismissed.has(a._id));

  if (activeAnns.length === 0) return null;

  const handleDismiss = (id) => {
    setDismissed(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  return (
    <div style={styles.container}>
      {activeAnns.map(ann => (
        <div key={ann._id} style={{
          ...styles.banner,
          background: ann.priority === 'high' 
            ? 'linear-gradient(135deg, #ef4444, #dc2626)' 
            : 'linear-gradient(135deg, #3b82f6, #2563eb)'
        }}>
          <div style={styles.icon}>{ann.priority === 'high' ? '🚨' : '📢'}</div>
          <div style={styles.content}>
            <h4 style={styles.title}>{ann.title}</h4>
            <p style={styles.message}>{ann.content}</p>
          </div>
          <button style={styles.closeBtn} onClick={() => handleDismiss(ann._id)}>✕</button>
        </div>
      ))}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  banner: {
    padding: '1rem 1.5rem',
    borderRadius: '16px',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
    animation: 'modalSlide 0.5s ease-out',
    position: 'relative',
  },
  icon: {
    fontSize: '2rem',
    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))',
  },
  content: {
    flex: 1,
  },
  title: {
    margin: '0 0 0.3rem 0',
    fontFamily: '"Fredoka One", cursive',
    fontSize: '1.3rem',
    color: '#ffffff',
    textShadow: '0 2px 4px rgba(0,0,0,0.4)',
    letterSpacing: '0.5px'
  },
  message: {
    margin: 0,
    fontFamily: '"Nunito", sans-serif',
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#ffffff',
    textShadow: '0 1px 3px rgba(0,0,0,0.4)'
  },
  closeBtn: {
    background: 'rgba(255,255,255,0.2)',
    border: 'none',
    color: '#fff',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1rem',
    fontWeight: 'bold',
    transition: 'background 0.2s',
  }
};
