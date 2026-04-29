import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/apiClient';

const LEVEL_COLORS = {
  easy:     { bg: '#34d39922', color: '#34d399', label: '🟢 Easy'     },
  medium:   { bg: '#fbbf2422', color: '#fbbf24', label: '🟡 Medium'   },
  advanced: { bg: '#f8717122', color: '#f87171', label: '🔴 Advanced'  },
};

export default function WorksheetPicker({ studentId, value, onChange }) {
  const [open, setOpen] = useState(false);

  const { data: worksheets = [], isLoading } = useQuery({ refetchInterval: 1000,
    queryKey: ['worksheets-for-feedback', studentId],
    queryFn:  () => api.get('/teacher/worksheets/for-feedback', { params: { studentId } })
                       .then(r => r.data.data),
    enabled:  !!studentId,
  });

  const selected = worksheets.find(w => w._id === value);

  return (
    <div className="relative">
      <p className="text-xs font-black mb-2" style={{ color: '#8b8ab8' }}>
        📋 Attach Practice Worksheet <span style={{ color: '#4b5563' }}>(optional)</span>
      </p>

      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm text-left"
        style={{
          background:  '#ffffff08',
          border:      `1px solid ${value ? '#a78bfa66' : '#ffffff15'}`,
          color:       value ? '#a78bfa' : '#6b7280',
          fontFamily:  'Nunito, sans-serif',
        }}
      >
        <span>
          {isLoading ? 'Loading…'
            : selected ? `📄 ${selected.title}`
            : '📋 Select a worksheet (optional)'}
        </span>
        <span>{open ? '▲' : '▼'}</span>
      </button>

      {/* clear button */}
      {value && (
        <button
          type="button"
          onClick={() => { onChange(null); setOpen(false); }}
          className="absolute right-10 top-9 text-xs font-bold"
          style={{ color: '#6b7280' }}
        >✕</button>
      )}

      {/* dropdown list */}
      {open && (
        <div className="absolute z-50 w-full mt-1 rounded-xl overflow-hidden"
          style={{ background: '#1e1b3a', border: '1px solid #ffffff15',
                   maxHeight: '240px', overflowY: 'auto' }}>
          {worksheets.length === 0 ? (
            <p className="px-4 py-3 text-xs" style={{ color: '#6b7280' }}>
              No worksheets assigned to this student yet.
            </p>
          ) : (
            worksheets.map(ws => {
              const lvl = LEVEL_COLORS[ws.difficultyLevel] ?? LEVEL_COLORS.easy;
              return (
                <button
                  key={ws._id}
                  type="button"
                  onClick={() => { onChange(ws._id); setOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left transition-all"
                  style={{
                    background:  value === ws._id ? '#a78bfa22' : 'transparent',
                    borderBottom: '1px solid #ffffff08',
                    fontFamily:  'Nunito, sans-serif',
                  }}
                >
                  {ws.thumbnailUrl
                    ? <img src={ws.thumbnailUrl} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                    : <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
                        style={{ background: '#ffffff10' }}>📄</div>
                  }
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate" style={{ color: '#e2e8f0' }}>{ws.title}</p>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{ background: lvl.bg, color: lvl.color }}>{lvl.label}</span>
                  </div>
                  {value === ws._id && <span style={{ color: '#a78bfa' }}>✓</span>}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
