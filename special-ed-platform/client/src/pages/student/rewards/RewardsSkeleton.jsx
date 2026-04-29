export default function RewardsSkeleton() {
  const pulse = { animation: 'pulse 1.5s ease-in-out infinite' };
  const block = (h, w = '100%', r = '12px', extra = {}) => ({
    height: h, width: w, borderRadius: r, background: '#ffffff0e', ...pulse, ...extra,
  });

  return (
    <div>
      <style>{`@keyframes pulse{0%,100%{opacity:.4;}50%{opacity:.8;}}`}</style>
      
      {/* Date header skeleton */}
      <div className="flex gap-4 items-center mb-6" style={pulse}>
         <div style={block('40px', '40px', '14px')} />
         <div className="flex flex-col gap-2">
            <div style={block('18px', '140px', '6px')} />
            <div style={block('12px', '90px', '6px')} />
         </div>
      </div>

      {/* level card skeleton */}
      <div className="rounded-2xl p-5 mb-4 flex gap-5 items-center" style={{ background: '#1e1b3a', borderRadius: 28 }}>
        <div style={block('64px', '64px', '16px')} />
        <div className="flex-1">
          <div style={{ ...block('22px', '50%', '8px'), marginBottom: '8px' }} />
          <div style={{ ...block('10px', '100%', '20px'), marginBottom: '6px' }} />
          <div style={block('10px', '100%', '20px')} />
        </div>
        <div style={block('80px', '80px', '16px')} />
      </div>

      {/* tabs skeleton */}
      <div className="flex gap-2 mb-4">
        {[1,2,3].map(i => <div key={i} className="flex-1" style={block('40px', '100%', '12px')} />)}
      </div>

      {/* badges skeleton */}
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} style={block('110px', '100%', '20px')} />
        ))}
      </div>
    </div>
  );
}
