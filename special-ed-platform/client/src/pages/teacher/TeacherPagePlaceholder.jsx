// pages/teacher/TeacherPagePlaceholder.jsx
// Reusable placeholder for teacher pages not yet fully implemented

export default function TeacherPagePlaceholder({ icon, title, description, features = [] }) {
  return (
    <div style={{ fontFamily: "'Inter',sans-serif" }}>
      {/* Header Card */}
      <div style={{
        background: 'linear-gradient(135deg,#161622,#1a1a2e)',
        border: '1px solid #2a2a3a', borderRadius: 24, padding: '32px',
        marginBottom: 24, position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 3,
          background: 'linear-gradient(90deg,#6366f1,#8b5cf6,#06b6d4)'
        }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 18, background: '#6366f118',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, border: '1px solid #6366f125',
          }}>{icon}</div>
          <div>
            <h2 style={{
              fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 22,
              fontWeight: 700, color: '#e8e8f8', margin: '0 0 4px',
            }}>{title}</h2>
            <p style={{ fontSize: 13, color: '#6b7280', margin: 0, fontWeight: 500 }}>
              {description}
            </p>
          </div>
        </div>

        {/* Feature cards */}
        {features.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(features.length, 4)},1fr)`, gap: 12 }}>
            {features.map((f, i) => (
              <div key={i} style={{
                background: '#1e1e2e', border: '1px solid #2a2a3a',
                borderRadius: 16, padding: '16px', textAlign: 'center',
                transition: 'all .3s', cursor: 'default',
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = '#6366f140'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(99,102,241,.1)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = '#2a2a3a'; e.currentTarget.style.boxShadow = 'none'; }}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>{f.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#c8c8e8', marginBottom: 4 }}>{f.label}</div>
                <div style={{ fontSize: 10, color: '#6b7280' }}>{f.sub}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Coming soon area */}
      <div style={{
        background: '#161622', border: '1px solid #1e1e2e', borderRadius: 20,
        padding: '60px 20px', textAlign: 'center',
      }}>
        <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.6 }}>🚧</div>
        <h3 style={{
          fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 18,
          fontWeight: 700, color: '#e8e8f8', margin: '0 0 8px',
        }}>Coming Soon</h3>
        <p style={{ fontSize: 13, color: '#6b7280', margin: 0, maxWidth: 400, marginInline: 'auto' }}>
          This section is under development. The full functionality will be available shortly.
        </p>
      </div>
    </div>
  );
}
