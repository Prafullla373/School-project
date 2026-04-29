import { useState, useEffect } from 'react';

/* ════════════════════════════════════════════════════════════════
   🎨 DRAG & DROP COLOURING GAME
   Simplified colouring where users click a color from a palette,
   then click a region to fill it. 
════════════════════════════════════════════════════════════════ */

const IMAGES = [
  {
    name: 'House',
    regions: [
      { id: 'roof', emoji: '🏠', d: 'M10 50 L50 10 L90 50 Z', targetColor: 'red' },
      { id: 'body', emoji: '🟦', d: 'M20 50 L80 50 L80 90 L20 90 Z', targetColor: 'blue' },
      { id: 'door', emoji: '🚪', d: 'M40 70 L60 70 L60 90 L40 90 Z', targetColor: 'brown' },
    ]
  },
  {
    name: 'Tree',
    regions: [
      { id: 'leaves', emoji: '🌳', d: 'M50 10 Q80 10 80 40 Q80 70 50 70 Q20 70 20 40 Q20 10 50 10', targetColor: 'green' },
      { id: 'trunk', emoji: '🪵', d: 'M40 70 L60 70 L60 90 L40 90 Z', targetColor: 'brown' }
    ]
  }
];

const PALETTE = [
  { name: 'red', val: '#ef4444' },
  { name: 'blue', val: '#3b82f6' },
  { name: 'green', val: '#10b981' },
  { name: 'brown', val: '#8b4513' },
  { name: 'yellow', val: '#f59e0b' },
  { name: 'purple', val: '#a855f7' }
];

export default function DragDropColouringGame({ difficulty, category, onComplete, onCorrect, darkMode, actColor }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(PALETTE[0].name);
  const [coloredRegions, setColoredRegions] = useState({});
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);

  const D = darkMode;
  const image = IMAGES[currentImageIndex];

  useEffect(() => {
    setColoredRegions({});
  }, [currentImageIndex]);

  const handleRegionClick = (region) => {
    if (coloredRegions[region.id]) return; // Already colored correctly
    
    // Evaluate colour choice
    const isCorrect = selectedColor === region.targetColor;
    
    // In casual colouring, they can color anything. 
    // If it's a test/worksheet mode, we check correctness.
    if (isCorrect) {
      setCorrectCount(c => c + 1);
      setColoredRegions(prev => ({ ...prev, [region.id]: PALETTE.find(p=>p.name === selectedColor).val }));
      onCorrect?.();
      
      // Check if all regions colored
      if (Object.keys(coloredRegions).length + 1 === image.regions.length) {
        setTimeout(() => {
          if (currentImageIndex + 1 < IMAGES.length) {
            setCurrentImageIndex(c => c + 1);
          } else {
             const totalAttempts = correctCount + 1 + wrongCount;
             onComplete?.({
               accuracy: Math.round(((correctCount + 1) / totalAttempts) * 100),
               correct: correctCount + 1,
               total: totalAttempts,
               completionRate: 100
             });
          }
        }, 1000);
      }
    } else {
      setWrongCount(w => w + 1);
      // Flash red to indicate incorrect color choice for that region
    }
  };

  return (
    <div style={{ maxWidth: 600, width: '100%', textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 20 }}>
         <div style={{
          background: D ? 'rgba(255,255,255,.06)' : '#fff',
          borderRadius: 14, padding: '8px 16px', border: `1.5px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`,
        }}>
          ✅ <span style={{ color: '#10b981', fontWeight: 800 }}>{correctCount}</span>
        </div>
        <div style={{
          background: D ? 'rgba(255,255,255,.06)' : '#fff',
          borderRadius: 14, padding: '8px 16px', border: `1.5px solid ${D ? 'rgba(255,255,255,.08)' : '#e2e8f0'}`,
        }}>
          ❌ <span style={{ color: '#ef4444', fontWeight: 800 }}>{wrongCount}</span>
        </div>
      </div>

      <div style={{
        background: D ? 'rgba(255,255,255,.05)' : '#fff',
        borderRadius: 24, padding: '32px',
        border: `2px solid ${D ? 'rgba(255,255,255,.08)' : '#f1f5f9'}`,
        marginBottom: 24
      }}>
        <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 20, color: D ? '#fff' : '#1e293b', marginBottom: 20 }}>
          Color the {image.name}!
        </h3>

        {/* SVG Canvas */}
        <div style={{
          width: 300, height: 300, margin: '0 auto 30px',
          background: D ? '#1e293b' : '#f8fafc',
          borderRadius: 16, border: `2px dashed ${D ? '#334155' : '#cbd5e1'}`,
          position: 'relative'
        }}>
          <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
            {image.regions.map(r => (
              <path
                key={r.id}
                d={r.d}
                fill={coloredRegions[r.id] || (D ? '#334155' : '#e2e8f0')}
                stroke={D ? '#475569' : '#94a3b8'}
                strokeWidth="1"
                onClick={() => handleRegionClick(r)}
                style={{ cursor: coloredRegions[r.id] ? 'default' : 'pointer', transition: 'fill .3s' }}
              />
            ))}
          </svg>
          {/* Legend/Hint overlay */}
          <div style={{ position: 'absolute', right: -60, top: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {image.regions.map(r => (
               <div key={`hint-${r.id}`} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
                  <span>{r.emoji}</span> 👉 <span style={{ width:12, height:12, borderRadius:'50%', background: PALETTE.find(p=>p.name==r.targetColor).val }}/>
               </div>
            ))}
          </div>
        </div>

        {/* Palette */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
          {PALETTE.map(c => (
            <button
              key={c.name}
              onClick={() => setSelectedColor(c.name)}
              style={{
                width: 44, height: 44, borderRadius: '50%',
                background: c.val,
                border: selectedColor === c.name ? '4px solid #fff' : '2px solid transparent',
                boxShadow: selectedColor === c.name ? `0 0 0 3px ${c.val}, 0 4px 12px ${c.val}88` : '0 2px 8px rgba(0,0,0,.1)',
                cursor: 'pointer',
                transition: 'all .2s',
                transform: selectedColor === c.name ? 'scale(1.15)' : 'none'
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
