import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createActivity } from '../../services/teacherService';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

const ACTIVITY_TYPES = [
  'puzzle', 'memory', 'pattern', 'matching', 'sorting',
  'wordPuzzle', 'pictureReasoning', 'spatialVisual',
  'findDifference', 'colorRecognition', 'fineMotor'
];

const AGE_GROUPS = ['3-5', '6-8', '9-12', '13+'];
const DIFFICULTY_LEVELS = ['beginner', 'medium', 'advanced'];

export default function TeacherCreateActivity() {
  const { darkMode } = useTheme();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('puzzle');
  const [ageGroup, setAgeGroup] = useState(['6-8']);
  const [difficultyLevel, setDifficultyLevel] = useState('beginner');
  const [instructions, setInstructions] = useState('');
  const [estimatedTime, setEstimatedTime] = useState(120);

  const createMut = useMutation({
    mutationFn: createActivity,
    onSuccess: () => {
      toast.success('Activity created successfully!');
      setTitle('');
      setDescription('');
      setInstructions('');
      setType('puzzle');
      setAgeGroup(['6-8']);
      setDifficultyLevel('beginner');
      setEstimatedTime(120);
      queryClient.invalidateQueries(['teacherActivities']);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to create activity');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !instructions.trim() || ageGroup.length === 0) {
      toast.error('Please fill all required fields');
      return;
    }

    createMut.mutate({
      title,
      description,
      type,
      ageGroup,
      difficultyLevel,
      instructions,
      estimatedTime: parseInt(estimatedTime, 10),
      cognitiveSkills: [] // Optional
    });
  };

  const toggleAgeGroup = (age) => {
    setAgeGroup(prev => 
      prev.includes(age) ? prev.filter(a => a !== age) : [...prev, age]
    );
  };

  const D = darkMode;
  const tc = D ? '#fff' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.5)' : '#64748b';
  const bg = D ? '#1a1a2e' : '#ffffff';
  const borderCol = D ? 'rgba(255,255,255,.1)' : '#e2e8f0';
  const inputBg = D ? 'rgba(255,255,255,.05)' : '#f8fafc';

  const INPUT = {
    width: '100%',
    padding: '12px 14px',
    borderRadius: 12,
    border: `1px solid ${borderCol}`,
    background: inputBg,
    color: tc,
    fontSize: 14,
    fontFamily: "'Nunito', sans-serif",
    outline: 'none',
    boxSizing: 'border-box'
  };

  const LABEL = {
    display: 'block',
    fontSize: 12,
    fontWeight: 800,
    color: sc,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1
  };

  return (
    <div style={{ padding: '0 10px', maxWidth: 900, margin: '0 auto', fontFamily: "'Nunito', sans-serif" }}>
      {/* Header */}
      <div style={{ marginBottom: 30, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 56, height: 56, borderRadius: 18, background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, boxShadow: '0 8px 24px rgba(99,102,241,0.3)', flexShrink: 0 }}>
          ✏️
        </div>
        <div>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 28, fontWeight: 900, color: tc, margin: '0 0 4px', letterSpacing: '-0.5px' }}>
            Create Activity
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: sc, fontWeight: 600 }}>
            Design a custom interactive learning activity for your students.
          </p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: bg,
          border: `1px solid ${borderCol}`,
          borderRadius: 24,
          padding: 32,
          boxShadow: D ? 'none' : '0 10px 40px rgba(0,0,0,0.03)'
        }}
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 24 }}>
            <div>
              <label style={LABEL}>Title *</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g., Shape Matching Adventure"
                style={INPUT}
                required
              />
            </div>
            
            <div>
              <label style={LABEL}>Activity Type *</label>
              <select
                value={type}
                onChange={e => setType(e.target.value)}
                style={{ ...INPUT, cursor: 'pointer', appearance: 'none' }}
              >
                {ACTIVITY_TYPES.map(t => (
                  <option key={t} value={t} style={{ background: bg, color: tc }}>
                    {t.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            <div>
              <label style={LABEL}>Age Group *</label>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {AGE_GROUPS.map(age => {
                  const isActive = ageGroup.includes(age);
                  return (
                    <button
                      key={age}
                      type="button"
                      onClick={() => toggleAgeGroup(age)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 12,
                        border: `1.5px solid ${isActive ? '#6366f1' : borderCol}`,
                        background: isActive ? '#6366f120' : 'transparent',
                        color: isActive ? '#6366f1' : sc,
                        fontWeight: 800,
                        fontSize: 13,
                        cursor: 'pointer',
                        transition: 'all .2s'
                      }}
                    >
                      {age}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label style={LABEL}>Difficulty Level *</label>
              <div style={{ display: 'flex', gap: 10 }}>
                {DIFFICULTY_LEVELS.map(diff => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficultyLevel(diff)}
                    style={{
                      flex: 1,
                      padding: '8px',
                      borderRadius: 12,
                      border: `1.5px solid ${difficultyLevel === diff ? '#6366f1' : borderCol}`,
                      background: difficultyLevel === diff ? '#6366f120' : 'transparent',
                      color: difficultyLevel === diff ? '#6366f1' : sc,
                      fontWeight: 800,
                      fontSize: 13,
                      cursor: 'pointer',
                      textTransform: 'capitalize',
                      transition: 'all .2s'
                    }}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
             <label style={LABEL}>Estimated Time (Seconds)</label>
             <input
                type="number"
                min="10"
                max="3600"
                value={estimatedTime}
                onChange={e => setEstimatedTime(e.target.value)}
                style={INPUT}
             />
          </div>

          <div>
            <label style={LABEL}>Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Briefly describe what this activity is about..."
              rows={3}
              style={{ ...INPUT, resize: 'vertical' }}
            />
          </div>

          <div>
            <label style={LABEL}>Instructions *</label>
            <textarea
              value={instructions}
              onChange={e => setInstructions(e.target.value)}
              placeholder="Step-by-step instructions for the student..."
              rows={4}
              style={{ ...INPUT, resize: 'vertical' }}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
            <motion.button
              type="submit"
              disabled={createMut.isLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              style={{
                padding: '12px 32px',
                borderRadius: 14,
                border: 'none',
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                color: '#fff',
                fontSize: 15,
                fontWeight: 900,
                cursor: 'pointer',
                opacity: createMut.isLoading ? 0.7 : 1,
                boxShadow: '0 8px 24px rgba(99,102,241,0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              {createMut.isLoading ? '✨ Creating...' : '✨ Create Activity'}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
