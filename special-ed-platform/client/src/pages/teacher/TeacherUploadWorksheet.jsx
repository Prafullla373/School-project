import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getWorksheets, uploadWorksheet, deleteWorksheet, updateWorksheet, getStudents, createAssignment, generateAiWorksheet } from '../../services/teacherService';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { name: 'Colouring Section', icon: '🎨', color: '#ec4899' },
  { name: 'Cognitive Skills (Matching & Sorting)', icon: '🧠', color: '#6366f1' },
  { name: 'Counting & Find the Odd One', icon: '🔢', color: '#3b82f6' },
  { name: 'Writing & Tracing', icon: '✏️', color: '#f59e0b' },
  { name: 'Vocabulary & Word Building', icon: '📖', color: '#10b981' },
  { name: 'Numbers & Maths', icon: '➕', color: '#ef4444' },
  { name: 'Time & Clock Reading', icon: '⏰', color: '#8b5cf6' },
  { name: 'Shapes & Geometry', icon: '🔺', color: '#f97316' },
  { name: 'Sensory, Motor & Dot-to-Dot', icon: '✋', color: '#06b6d4' },
  { name: 'General Knowledge & Life Skills', icon: '🌍', color: '#84cc16' },
  { name: 'Social & Emotional Learning (SEL)', icon: '😊', color: '#d946ef' },
  { name: 'Science & Nature', icon: '🔬', color: '#14b8a6' },
  { name: 'Thinking & Reasoning', icon: '💡', color: '#eab308' },
  { name: 'Phonics & Reading (Dyslexia-Friendly)', icon: '📢', color: '#e11d48' },
  { name: 'Movement & Mindfulness (ADHD Focus)', icon: '🧘', color: '#7c3aed' },
];

const CUSTOM_COLORS = ['#0ea5e9','#a855f7','#f43f5e','#22d3ee','#fb923c','#4ade80','#c084fc','#fbbf24','#34d399','#f87171'];

const AGE_GROUPS = ['3-5', '6-8', '9-12', '13+'];
const DIFFICULTY = ['beginner', 'medium', 'advanced'];
const FILE_TYPES = ['image', 'pdf', 'interactive'];
const DIFF_COLORS = { beginner: '#10b981', medium: '#f59e0b', advanced: '#ef4444' };
const CARD = { background: '#161622', border: '1px solid #1e1e2e', borderRadius: 24, padding: '1.5rem', transition: 'all 0.3s ease' };

export default function TeacherUploadWorksheet() {
  const queryClient = useQueryClient();
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [showUploader, setShowUploader] = useState(false);
  const [previewWs, setPreviewWs] = useState(null);
  const [filterDifficulty, setFilterDifficulty] = useState('all');

  // Custom dropdown state
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const [isOtherCategory, setIsOtherCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState('');
  const catDropdownRef = useRef(null);

  const [ageDropdownOpen, setAgeDropdownOpen] = useState(false);
  const [isOtherAgeGroup, setIsOtherAgeGroup] = useState(false);
  const [customAgeGroup, setCustomAgeGroup] = useState('');
  const ageDropdownRef = useRef(null);

  const [diffDropdownOpen, setDiffDropdownOpen] = useState(false);
  const [isOtherDifficulty, setIsOtherDifficulty] = useState(false);
  const [customDifficulty, setCustomDifficulty] = useState('');
  const diffDropdownRef = useRef(null);

  const [fileDropdownOpen, setFileDropdownOpen] = useState(false);
  const [isOtherFileType, setIsOtherFileType] = useState(false);
  const [customFileType, setCustomFileType] = useState('');
  const fileDropdownRef = useRef(null);

  const [editingWs, setEditingWs] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', category: '', ageGroup: '3-5', difficultyLevel: 'beginner' });

  // Edit dropdown states
  const [editCatOpen, setEditCatOpen] = useState(false);
  const [editOtherCat, setEditOtherCat] = useState(false);
  const [editCustomCat, setEditCustomCat] = useState('');
  const editCatRef = useRef(null);

  const [editAgeOpen, setEditAgeOpen] = useState(false);
  const [editOtherAge, setEditOtherAge] = useState(false);
  const [editCustomAge, setEditCustomAge] = useState('');
  const editAgeRef = useRef(null);

  const [editDiffOpen, setEditDiffOpen] = useState(false);
  const [editOtherDiff, setEditOtherDiff] = useState(false);
  const [editCustomDiff, setEditCustomDiff] = useState('');
  const editDiffRef = useRef(null);



  // Assign Student state
  const [showAssignView, setShowAssignView] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState([]);

  // Upload form state
  const [upTitle, setUpTitle] = useState('');
  const [upDesc, setUpDesc] = useState('');
  const [upCategory, setUpCategory] = useState(CATEGORIES[0].name);
  const [upAge, setUpAge] = useState('3-5');
  const [upDifficulty, setUpDifficulty] = useState('beginner');
  const [upFileType, setUpFileType] = useState('image');
  const [upFile, setUpFile] = useState(null);

  // AI Panel State
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiPreview, setAiPreview] = useState(null);
  const [aiSaving, setAiSaving] = useState(false);

  // Queries
  const { data: res, isLoading: wsLoading } = useQuery({ refetchInterval: 1000,  queryKey: ['teacherWorksheets'], queryFn: getWorksheets, staleTime: 30000 });
  const { data: stdRes } = useQuery({ refetchInterval: 1000,  queryKey: ['teacherStudents'], queryFn: getStudents, staleTime: 60000 });
  
  const worksheets = res?.data?.worksheets || [];
  const students = stdRes?.data?.students || stdRes?.students || [];

  // Mutations
  const uploadMut = useMutation({
    mutationFn: uploadWorksheet,
    onSuccess: () => {
      queryClient.invalidateQueries(['teacherWorksheets']);
      toast.success('📄 Worksheet uploaded successfully!');
      setShowUploader(false);
      setUpTitle(''); setUpDesc(''); setUpFile(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Upload failed'),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => updateWorksheet(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['teacherWorksheets']);
      toast.success('Worksheet updated successfully!');
      setEditingWs(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Update failed'),
  });

  const deleteMut = useMutation({
    mutationFn: deleteWorksheet,
    onSuccess: () => {
      queryClient.invalidateQueries(['teacherWorksheets']);
      toast.success('Worksheet deleted');
      setPreviewWs(null); // close if open
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Delete failed'),
  });

  const assignMut = useMutation({
    mutationFn: createAssignment,
    onSuccess: () => {
      toast.success('Worksheet assigned successfully!');
      setShowAssignView(false);
      setSelectedStudents([]);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Assignment failed')
  });

  const handleUpload = (e) => {
    e.preventDefault();
    if (upFileType === 'interactive') return; // AI submit handled separately
    if (!upTitle.trim() || !upFile) { toast.error('Title and file are required'); return; }
    const fd = new FormData();
    fd.append('title', upTitle);
    fd.append('description', upDesc);
    fd.append('category', upCategory);
    fd.append('ageGroup', upAge);
    fd.append('difficultyLevel', upDifficulty);
    fd.append('fileType', upFileType);
    fd.append('file', upFile);
    uploadMut.mutate(fd);
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) { toast.error('Please describe the worksheet you want to create'); return; }
    setAiGenerating(true);
    setAiPreview(null);
    try {
      const res = await generateAiWorksheet({
        prompt: aiPrompt,
        title: upTitle,
        category: upCategory,
        ageGroup: upAge,
        difficultyLevel: upDifficulty,
      });
      if (res.success) {
        setAiPreview(res);
        queryClient.invalidateQueries(['teacherWorksheets']);
        toast.success('✨ AI Worksheet generated & saved!');
        setShowUploader(false);
        setUpTitle(''); setAiPrompt(''); setAiPreview(null);
      } else {
        toast.error(res.message || 'Generation failed');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to connect to AI');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleAssign = () => {
    if (selectedStudents.length === 0) return toast.error('Please select at least one student');
    assignMut.mutate({ studentIds: selectedStudents, activityIds: [previewWs._id], priority: 'high', notes: 'Complete this worksheet.' });
  };

  const toggleStudent = (id) => {
    setSelectedStudents(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  // Filtered lists
  const filtered = useMemo(() => {
    let arr = [...worksheets];
    if (activeCategory !== 'all') arr = arr.filter(w => w.category === activeCategory);
    if (filterDifficulty !== 'all') arr = arr.filter(w => w.difficultyLevel === filterDifficulty);
    if (search.trim()) arr = arr.filter(w => w.title.toLowerCase().includes(search.toLowerCase()));
    return arr;
  }, [worksheets, activeCategory, filterDifficulty, search]);

  const catCounts = useMemo(() => {
    const map = {};
    worksheets.forEach(w => { map[w.category] = (map[w.category] || 0) + 1; });
    return map;
  }, [worksheets]);

  // Dynamically discover custom categories from DB worksheets
  const customDbCategories = useMemo(() => {
    const known = new Set(CATEGORIES.map(c => c.name));
    const customs = [];
    worksheets.forEach(w => {
      if (w.category && !known.has(w.category) && !customs.find(c => c.name === w.category)) {
        const ci = customs.length % CUSTOM_COLORS.length;
        customs.push({ name: w.category, icon: '📁', color: CUSTOM_COLORS[ci] });
      }
    });
    return customs;
  }, [worksheets]);

  const allCategories = useMemo(() => [...CATEGORIES, ...customDbCategories], [customDbCategories]);

  const getCatInfo = (name) => allCategories.find(c => c.name === name) || { icon: '📁', color: '#6b7280' };

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => { 
      if (catDropdownRef.current && !catDropdownRef.current.contains(e.target)) setCatDropdownOpen(false); 
      if (ageDropdownRef.current && !ageDropdownRef.current.contains(e.target)) setAgeDropdownOpen(false);
      if (diffDropdownRef.current && !diffDropdownRef.current.contains(e.target)) setDiffDropdownOpen(false);
      if (fileDropdownRef.current && !fileDropdownRef.current.contains(e.target)) setFileDropdownOpen(false);
      if (editCatRef.current && !editCatRef.current.contains(e.target)) setEditCatOpen(false);
      if (editAgeRef.current && !editAgeRef.current.contains(e.target)) setEditAgeOpen(false);
      if (editDiffRef.current && !editDiffRef.current.contains(e.target)) setEditDiffOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const INPUT = { width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.04)', color: '#e8e8f8', fontSize: 14, fontWeight: 700, fontFamily: "'Nunito'", outline: 'none', transition: 'border 0.2s' };
  const LABEL = { fontSize: 12, fontWeight: 900, color: '#6b7280', letterSpacing: 0.5, marginBottom: 4, display: 'block' };

  if (wsLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '8rem 2rem' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: 'linear' }} style={{ fontSize: '3.5rem', display: 'inline-block' }}>📄</motion.div>
        <h3 style={{ fontFamily: '"Plus Jakarta Sans"', color: '#e8e8f8', marginTop: '1rem', fontSize: 20 }}>Loading Worksheets...</h3>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", position: 'relative' }}>
      <div style={{ position: 'absolute', top: -60, left: '25%', width: 500, height: 350, background: 'radial-gradient(circle, rgba(236,72,153,0.05) 0%, transparent 70%)', filter: 'blur(50px)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 52, height: 52, borderRadius: 18, background: '#ec489918', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>📄</div>
            <div>
              <h2 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 28, fontWeight: 800, color: '#e8e8f8', margin: 0 }}>Worksheets Management</h2>
              <p style={{ fontSize: 14, color: '#6b7280', margin: 0, fontWeight: 600 }}>{worksheets.length} worksheets across {allCategories.length} categories</p>
            </div>
          </div>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => setShowUploader(!showUploader)}
            style={{ padding: '12px 24px', borderRadius: 14, border: 'none', background: 'linear-gradient(135deg, #ec4899, #d946ef)', color: '#fff', fontSize: 14, fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 6px 20px rgba(236,72,153,0.3)' }}>
            {showUploader ? '✕ Close' : '➕ Upload Worksheet'}
          </motion.button>
        </div>

        {/* ═══ UPLOAD FORM ═══ */}
        <AnimatePresence>
          {showUploader && (
            <motion.div initial={{ height: 0, opacity: 0, overflow: 'hidden' }} animate={{ height: 'auto', opacity: 1, transitionEnd: { overflow: 'visible' } }} exit={{ height: 0, opacity: 0, overflow: 'hidden' }}
              style={{ marginBottom: 24 }}>
              <form onSubmit={handleUpload} style={{ ...CARD, border: '2px solid #ec489930', position: 'relative' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'linear-gradient(90deg, #ec4899, #d946ef, #8b5cf6)', borderTopLeftRadius: 24, borderTopRightRadius: 24 }} />
                <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 18, fontWeight: 800, color: '#e8e8f8', margin: '0 0 20px' }}>📤 Upload New Worksheet</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                  <div>
                    <label style={LABEL}>Title *</label>
                    <input value={upTitle} onChange={e => setUpTitle(e.target.value)} placeholder="e.g. Alphabet Tracing Sheet" style={INPUT} required />
                  </div>
                  <div style={{ position: 'relative' }} ref={catDropdownRef}>
                    <label style={LABEL}>Category *</label>
                    {/* Premium Custom Dropdown */}
                    <div onClick={() => setCatDropdownOpen(!catDropdownOpen)} style={{ ...INPUT, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: catDropdownOpen ? '#ec4899' : 'rgba(255,255,255,.1)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>{isOtherCategory ? '✨' : getCatInfo(upCategory).icon}</span>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 190 }}>{isOtherCategory ? customCategoryName || 'New Category...' : upCategory}</span>
                      </span>
                      <motion.span animate={{ rotate: catDropdownOpen ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ fontSize: 10, color: '#6b7280' }}>▼</motion.span>
                    </div>
                    <AnimatePresence>
                      {catDropdownOpen && (
                        <motion.div initial={{ opacity: 0, y: -8, scaleY: 0.95 }} animate={{ opacity: 1, y: 0, scaleY: 1 }} exit={{ opacity: 0, y: -8, scaleY: 0.95 }} transition={{ duration: 0.18, ease: 'easeOut' }}
                          style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, background: '#1a1a2e', border: '1px solid #2d2d44', borderRadius: 16, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', zIndex: 999, maxHeight: 340, overflowY: 'auto', padding: 6, transformOrigin: 'top' }}>
                          {allCategories.map((c, idx) => (
                            <motion.div key={c.name} whileHover={{ backgroundColor: c.color + '15', x: 4 }} transition={{ duration: 0.15 }}
                              onClick={(e) => { e.stopPropagation(); setUpCategory(c.name); setIsOtherCategory(false); setCustomCategoryName(''); setCatDropdownOpen(false); }}
                              style={{ padding: '10px 14px', borderRadius: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.15s', background: upCategory === c.name && !isOtherCategory ? c.color + '18' : 'transparent' }}>
                              <div style={{ width: 32, height: 32, borderRadius: 10, background: c.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0, border: `1px solid ${c.color}30` }}>{c.icon}</div>
                              <span style={{ fontSize: 13, fontWeight: 700, color: upCategory === c.name && !isOtherCategory ? c.color : '#c8c8d8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                              {upCategory === c.name && !isOtherCategory && <span style={{ marginLeft: 'auto', color: c.color, fontSize: 14 }}>✓</span>}
                            </motion.div>
                          ))}
                          {/* Divider */}
                          <div style={{ height: 1, background: 'rgba(255,255,255,.08)', margin: '6px 8px' }} />
                          {/* Other Option */}
                          <motion.div whileHover={{ backgroundColor: '#d946ef15', x: 4 }} transition={{ duration: 0.15 }}
                            onClick={(e) => { e.stopPropagation(); setIsOtherCategory(true); setCatDropdownOpen(false); }}
                            style={{ padding: '10px 14px', borderRadius: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, background: isOtherCategory ? '#d946ef18' : 'transparent' }}>
                            <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, #ec4899, #d946ef)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>✨</div>
                            <span style={{ fontSize: 13, fontWeight: 800, color: isOtherCategory ? '#d946ef' : '#c8c8d8' }}>+ Create New Category</span>
                            {isOtherCategory && <span style={{ marginLeft: 'auto', color: '#d946ef', fontSize: 14 }}>✓</span>}
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    {/* Custom Category Input */}
                    <AnimatePresence>
                      {isOtherCategory && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden' }}>
                          <div style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center' }}>
                            <div style={{ flex: 1, position: 'relative' }}>
                              <input value={customCategoryName} onChange={e => { setCustomCategoryName(e.target.value); setUpCategory(e.target.value); }} placeholder="e.g. Art & Craft, Hindi Worksheets..." autoFocus
                                style={{ ...INPUT, borderColor: '#d946ef50', background: '#d946ef08', paddingLeft: 36 }} />
                              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 14 }}>✨</span>
                            </div>
                            <button type="button" onClick={() => { setIsOtherCategory(false); setCustomCategoryName(''); setUpCategory(CATEGORIES[0].name); }}
                              style={{ padding: '10px 14px', borderRadius: 12, border: '1px solid rgba(255,255,255,.1)', background: 'transparent', color: '#6b7280', fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}>Cancel</button>
                          </div>
                          <p style={{ fontSize: 11, color: '#d946ef', margin: '6px 0 0', fontWeight: 700 }}>🆕 This will create a brand new category visible to all students and parents.</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={LABEL}>Description</label>
                  <textarea value={upDesc} onChange={e => setUpDesc(e.target.value)} placeholder="Brief description..." rows={2} style={{ ...INPUT, resize: 'vertical' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
                  <div style={{ position: 'relative' }} ref={ageDropdownRef}>
                    <label style={LABEL}>Age Group</label>
                    <div onClick={() => setAgeDropdownOpen(!ageDropdownOpen)} style={{ ...INPUT, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: ageDropdownOpen ? '#ec4899' : 'rgba(255,255,255,.1)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>👶</span>
                        <span>{isOtherAgeGroup ? customAgeGroup || 'New age...' : upAge + ' yrs'}</span>
                      </span>
                      <motion.span animate={{ rotate: ageDropdownOpen ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ fontSize: 10, color: '#6b7280' }}>▼</motion.span>
                    </div>
                    <AnimatePresence>
                      {ageDropdownOpen && (
                        <motion.div initial={{ opacity: 0, y: -8, scaleY: 0.95 }} animate={{ opacity: 1, y: 0, scaleY: 1 }} exit={{ opacity: 0, y: -8, scaleY: 0.95 }} transition={{ duration: 0.18, ease: 'easeOut' }}
                          style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, background: '#1a1a2e', border: '1px solid #2d2d44', borderRadius: 16, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', zIndex: 999, overflow: 'hidden', padding: 6, transformOrigin: 'top' }}>
                          {AGE_GROUPS.map((a) => (
                            <motion.div key={a} whileHover={{ backgroundColor: '#ec489915', x: 4 }} transition={{ duration: 0.15 }}
                              onClick={(e) => { e.stopPropagation(); setUpAge(a); setIsOtherAgeGroup(false); setCustomAgeGroup(''); setAgeDropdownOpen(false); }}
                              style={{ padding: '10px 14px', borderRadius: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.15s', background: upAge === a && !isOtherAgeGroup ? '#ec489918' : 'transparent' }}>
                              <span style={{ fontSize: 13, fontWeight: 700, color: upAge === a && !isOtherAgeGroup ? '#ec4899' : '#c8c8d8' }}>{a} yrs</span>
                              {upAge === a && !isOtherAgeGroup && <span style={{ marginLeft: 'auto', color: '#ec4899', fontSize: 14 }}>✓</span>}
                            </motion.div>
                          ))}
                          <div style={{ height: 1, background: 'rgba(255,255,255,.08)', margin: '6px 8px' }} />
                          <motion.div whileHover={{ backgroundColor: '#ec489915', x: 4 }} transition={{ duration: 0.15 }}
                            onClick={(e) => { e.stopPropagation(); setIsOtherAgeGroup(true); setAgeDropdownOpen(false); }}
                            style={{ padding: '10px 14px', borderRadius: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, background: isOtherAgeGroup ? '#ec489918' : 'transparent' }}>
                            <span style={{ fontSize: 13, fontWeight: 800, color: isOtherAgeGroup ? '#ec4899' : '#c8c8d8' }}>+ Other Option</span>
                            {isOtherAgeGroup && <span style={{ marginLeft: 'auto', color: '#ec4899', fontSize: 14 }}>✓</span>}
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <AnimatePresence>
                      {isOtherAgeGroup && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden' }}>
                          <input value={customAgeGroup} onChange={e => { setCustomAgeGroup(e.target.value); setUpAge(e.target.value); }} placeholder="Type custom age..." style={{ ...INPUT, borderColor: '#ec489950', background: '#ec489908', marginTop: 10 }} autoFocus />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div style={{ position: 'relative' }} ref={diffDropdownRef}>
                    <label style={LABEL}>Difficulty</label>
                    <div onClick={() => setDiffDropdownOpen(!diffDropdownOpen)} style={{ ...INPUT, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: diffDropdownOpen ? (DIFF_COLORS[upDifficulty] || '#ec4899') : 'rgba(255,255,255,.1)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>{isOtherDifficulty ? '🎚️' : upDifficulty === 'beginner' ? '🟢' : upDifficulty === 'medium' ? '🟡' : '🔴'}</span>
                        <span style={{ textTransform: 'capitalize' }}>{isOtherDifficulty ? customDifficulty || 'New difficulty...' : upDifficulty}</span>
                      </span>
                      <motion.span animate={{ rotate: diffDropdownOpen ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ fontSize: 10, color: '#6b7280' }}>▼</motion.span>
                    </div>
                    <AnimatePresence>
                      {diffDropdownOpen && (
                        <motion.div initial={{ opacity: 0, y: -8, scaleY: 0.95 }} animate={{ opacity: 1, y: 0, scaleY: 1 }} exit={{ opacity: 0, y: -8, scaleY: 0.95 }} transition={{ duration: 0.18, ease: 'easeOut' }}
                          style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, background: '#1a1a2e', border: '1px solid #2d2d44', borderRadius: 16, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', zIndex: 999, overflow: 'hidden', padding: 6, transformOrigin: 'top' }}>
                          {DIFFICULTY.map((d) => {
                            const c = DIFF_COLORS[d];
                            return (
                              <motion.div key={d} whileHover={{ backgroundColor: c + '15', x: 4 }} transition={{ duration: 0.15 }}
                                onClick={(e) => { e.stopPropagation(); setUpDifficulty(d); setIsOtherDifficulty(false); setCustomDifficulty(''); setDiffDropdownOpen(false); }}
                                style={{ padding: '10px 14px', borderRadius: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.15s', background: upDifficulty === d && !isOtherDifficulty ? c + '18' : 'transparent' }}>
                                <span style={{ fontSize: 13, fontWeight: 700, color: upDifficulty === d && !isOtherDifficulty ? c : '#c8c8d8', textTransform: 'capitalize' }}>{d}</span>
                                {upDifficulty === d && !isOtherDifficulty && <span style={{ marginLeft: 'auto', color: c, fontSize: 14 }}>✓</span>}
                              </motion.div>
                            )
                          })}
                          <div style={{ height: 1, background: 'rgba(255,255,255,.08)', margin: '6px 8px' }} />
                          <motion.div whileHover={{ backgroundColor: '#ec489915', x: 4 }} transition={{ duration: 0.15 }}
                            onClick={(e) => { e.stopPropagation(); setIsOtherDifficulty(true); setDiffDropdownOpen(false); }}
                            style={{ padding: '10px 14px', borderRadius: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, background: isOtherDifficulty ? '#ec489918' : 'transparent' }}>
                            <span style={{ fontSize: 13, fontWeight: 800, color: isOtherDifficulty ? '#ec4899' : '#c8c8d8' }}>+ Other Option</span>
                            {isOtherDifficulty && <span style={{ marginLeft: 'auto', color: '#ec4899', fontSize: 14 }}>✓</span>}
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <AnimatePresence>
                      {isOtherDifficulty && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden' }}>
                          <input value={customDifficulty} onChange={e => { setCustomDifficulty(e.target.value); setUpDifficulty(e.target.value); }} placeholder="Type custom difficulty..." style={{ ...INPUT, borderColor: '#ec489950', background: '#ec489908', marginTop: 10 }} autoFocus />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div style={{ position: 'relative' }} ref={fileDropdownRef}>
                    <label style={LABEL}>File Type</label>
                    <div onClick={() => setFileDropdownOpen(!fileDropdownOpen)} style={{ ...INPUT, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: fileDropdownOpen ? '#8b5cf6' : 'rgba(255,255,255,.1)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>{isOtherFileType ? '📁' : upFileType === 'image' ? '🖼️' : upFileType === 'pdf' ? '📄' : '🖱️'}</span>
                        <span style={{ textTransform: 'capitalize' }}>{isOtherFileType ? customFileType || 'New type...' : upFileType}</span>
                      </span>
                      <motion.span animate={{ rotate: fileDropdownOpen ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ fontSize: 10, color: '#6b7280' }}>▼</motion.span>
                    </div>
                    <AnimatePresence>
                      {fileDropdownOpen && (
                        <motion.div initial={{ opacity: 0, y: -8, scaleY: 0.95 }} animate={{ opacity: 1, y: 0, scaleY: 1 }} exit={{ opacity: 0, y: -8, scaleY: 0.95 }} transition={{ duration: 0.18, ease: 'easeOut' }}
                          style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, background: '#1a1a2e', border: '1px solid #2d2d44', borderRadius: 16, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', zIndex: 999, overflow: 'hidden', padding: 6, transformOrigin: 'top' }}>
                          {FILE_TYPES.map((f) => (
                            <motion.div key={f} whileHover={{ backgroundColor: '#8b5cf615', x: 4 }} transition={{ duration: 0.15 }}
                              onClick={(e) => { e.stopPropagation(); setUpFileType(f); setIsOtherFileType(false); setCustomFileType(''); setFileDropdownOpen(false); }}
                              style={{ padding: '10px 14px', borderRadius: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.15s', background: upFileType === f && !isOtherFileType ? '#8b5cf618' : 'transparent' }}>
                              <span style={{ fontSize: 13, fontWeight: 700, color: upFileType === f && !isOtherFileType ? '#8b5cf6' : '#c8c8d8', textTransform: 'capitalize' }}>{f}</span>
                              {upFileType === f && !isOtherFileType && <span style={{ marginLeft: 'auto', color: '#8b5cf6', fontSize: 14 }}>✓</span>}
                            </motion.div>
                          ))}
                          <div style={{ height: 1, background: 'rgba(255,255,255,.08)', margin: '6px 8px' }} />
                          <motion.div whileHover={{ backgroundColor: '#8b5cf615', x: 4 }} transition={{ duration: 0.15 }}
                            onClick={(e) => { e.stopPropagation(); setIsOtherFileType(true); setFileDropdownOpen(false); }}
                            style={{ padding: '10px 14px', borderRadius: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, background: isOtherFileType ? '#8b5cf618' : 'transparent' }}>
                            <span style={{ fontSize: 13, fontWeight: 800, color: isOtherFileType ? '#8b5cf6' : '#c8c8d8' }}>+ Other Option</span>
                            {isOtherFileType && <span style={{ marginLeft: 'auto', color: '#8b5cf6', fontSize: 14 }}>✓</span>}
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <AnimatePresence>
                      {isOtherFileType && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden' }}>
                          <input value={customFileType} onChange={e => { setCustomFileType(e.target.value); setUpFileType(e.target.value); }} placeholder="Type custom format..." style={{ ...INPUT, borderColor: '#8b5cf650', background: '#8b5cf608', marginTop: 10 }} autoFocus />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div>
                    <label style={LABEL}>File *</label>
                    <input type="file" onChange={e => setUpFile(e.target.files[0])} accept=".pdf,.png,.jpg,.jpeg,.gif,.webp"
                      style={{ ...INPUT, padding: '8px', fontSize: 12 }} required />
                  </div>
                </div>

                {/* ── AI PROMPT PANEL — full-width row, appears only for interactive ── */}
                <AnimatePresence>
                  {upFileType === 'interactive' && (
                    <motion.div
                      key="ai-prompt-section"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                      style={{ overflow: 'hidden', marginBottom: 16 }}
                    >
                      <div style={{
                        background: 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(168,85,247,0.12))',
                        border: '1.5px solid rgba(168,85,247,0.35)',
                        borderRadius: 18,
                        padding: '20px 22px',
                        position: 'relative',
                        overflow: 'hidden',
                      }}>
                        {/* Glow effect */}
                        <div style={{ position: 'absolute', top: -40, right: -40, width: 160, height: 160, background: 'radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />

                        {/* Header */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                          <div style={{ width: 36, height: 36, borderRadius: 12, background: 'linear-gradient(135deg, #7c3aed, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: '0 4px 14px rgba(124,58,237,0.4)', flexShrink: 0 }}>✨</div>
                          <div>
                            <div style={{ fontSize: 15, fontWeight: 900, color: '#c4b5fd', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>AI Worksheet Generator</div>
                            <div style={{ fontSize: 11, color: '#7c3aed', fontWeight: 700 }}>Powered by Google Gemini</div>
                          </div>
                          <div style={{ marginLeft: 'auto', background: '#7c3aed20', border: '1px solid #7c3aed40', borderRadius: 50, padding: '3px 12px', fontSize: 10, fontWeight: 900, color: '#a855f7' }}>🤖 AI</div>
                        </div>

                        {/* Prompt Label */}
                        <label style={{ ...LABEL, color: '#a855f7', marginBottom: 8, display: 'block' }}>
                          Describe your worksheet *
                        </label>

                        {/* Big Textarea */}
                        <textarea
                          value={aiPrompt}
                          onChange={e => setAiPrompt(e.target.value)}
                          placeholder={"Describe what you want Gemini to create...\n\nExample: 'Create a matching exercise for identifying farm animals and their sounds, for 5-7 year old students with autism. Use simple words and make it fun!'"}
                          rows={6}
                          style={{
                            ...INPUT,
                            borderColor: aiPrompt.trim() ? '#a855f7' : 'rgba(168,85,247,0.3)',
                            background: 'rgba(124,58,237,0.06)',
                            resize: 'vertical',
                            lineHeight: 1.7,
                            fontSize: 13,
                            minHeight: 130,
                            transition: 'border-color 0.2s',
                          }}
                        />

                        {/* Helper tips */}
                        <div style={{ display: 'flex', gap: 16, marginTop: 10, flexWrap: 'wrap' }}>
                          {['Include topic & age group', 'Mention diagnosis if relevant', 'Specify question type (MCQ, matching...)'].map((tip, i) => (
                            <span key={i} style={{ fontSize: 10, color: '#7c3aed', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                              <span style={{ color: '#a855f7' }}>✓</span> {tip}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button type="button" onClick={() => setShowUploader(false)} style={{ padding: '10px 20px', borderRadius: 12, border: '1px solid rgba(255,255,255,.1)', background: 'transparent', color: '#6b7280', fontSize: 13, fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
                  {upFileType === 'interactive' ? (
                    <motion.button type="button" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                      onClick={handleAiGenerate}
                      disabled={aiGenerating || !aiPrompt.trim()}
                      style={{ padding: '12px 28px', borderRadius: 12, border: 'none', background: aiGenerating ? '#4c1d95' : 'linear-gradient(135deg, #7c3aed, #a855f7)', color: '#fff', fontSize: 14, fontWeight: 900, cursor: aiGenerating ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 8, opacity: (!aiPrompt.trim() && !aiGenerating) ? 0.5 : 1, boxShadow: aiPrompt.trim() ? '0 6px 20px rgba(124,58,237,0.4)' : 'none', transition: 'all 0.2s' }}>
                      {aiGenerating ? (
                        <><motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} style={{ display: 'inline-block' }}>⚙️</motion.span> Generating...</>
                      ) : <><span>✨</span> Generate with AI</>}
                    </motion.button>
                  ) : (
                    <button type="submit" disabled={uploadMut.isLoading} style={{ padding: '10px 24px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #ec4899, #d946ef)', color: '#fff', fontSize: 14, fontWeight: 900, cursor: 'pointer', opacity: uploadMut.isLoading ? 0.6 : 1 }}>
                      {uploadMut.isLoading ? '📤 Uploading...' : '📤 Upload'}
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ═══ CATEGORY TABS ═══ */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, scrollbarWidth: 'thin' }}>
            <button onClick={() => setActiveCategory('all')} style={{
              padding: '8px 16px', borderRadius: 50, border: 'none', fontSize: 13, fontWeight: 900, cursor: 'pointer', flexShrink: 0,
              background: activeCategory === 'all' ? '#ec4899' : 'rgba(255,255,255,.06)', color: activeCategory === 'all' ? '#fff' : '#6b7280',
              transition: 'all 0.2s', boxShadow: activeCategory === 'all' ? '0 4px 12px rgba(236,72,153,0.3)' : 'none',
            }}>📋 All</button>
            {allCategories.map(cat => {
              const cnt = catCounts[cat.name] || 0;
              const isActive = activeCategory === cat.name;
              return (
                <button key={cat.name} onClick={() => setActiveCategory(cat.name)} style={{
                  padding: '8px 14px', borderRadius: 50, border: 'none', fontSize: 12, fontWeight: 900, cursor: 'pointer', flexShrink: 0,
                  background: isActive ? cat.color : 'rgba(255,255,255,.06)', color: isActive ? '#fff' : '#6b7280',
                  transition: 'all 0.2s', boxShadow: isActive ? `0 4px 12px ${cat.color}40` : 'none', whiteSpace: 'nowrap',
                }}>{cat.icon} {cat.name.length > 20 ? cat.name.slice(0, 18) + '…' : cat.name} ({cnt})</button>
              );
            })}
          </div>
        </div>

        {/* ═══ FILTERS BAR ═══ */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {['all', ...DIFFICULTY].map(d => (
              <button key={d} onClick={() => setFilterDifficulty(d)} style={{
                padding: '6px 14px', borderRadius: 50, border: 'none', fontSize: 12, fontWeight: 800, cursor: 'pointer',
                background: filterDifficulty === d ? (DIFF_COLORS[d] || '#ec4899') : 'rgba(255,255,255,.06)',
                color: filterDifficulty === d ? '#fff' : '#6b7280', transition: 'all 0.2s', textTransform: 'capitalize',
              }}>{d === 'all' ? '📊 All Levels' : d}</button>
            ))}
            <div style={{ borderLeft: '1px solid rgba(255,255,255,.1)', margin: '0 6px' }} />
            {['grid', 'list'].map(v => (
              <button key={v} onClick={() => setViewMode(v)} style={{
                padding: '6px 12px', borderRadius: 50, border: 'none', fontSize: 12, fontWeight: 800, cursor: 'pointer',
                background: viewMode === v ? 'rgba(255,255,255,.1)' : 'transparent', color: viewMode === v ? '#e8e8f8' : '#6b7280',
              }}>{v === 'grid' ? '▦' : '☰'} {v}</button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,.06)', borderRadius: 14, padding: '8px 14px', border: '1px solid rgba(255,255,255,.08)', minWidth: 240 }}>
            <span>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search worksheets..."
              style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#e8e8f8', fontSize: 13, fontWeight: 700, fontFamily: "'Nunito'" }} />
            {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer' }}>✕</button>}
          </div>
        </div>

        {/* ═══ WORKSHEETS GRID/LIST ═══ */}
        {filtered.length === 0 ? (
          <div style={{ ...CARD, textAlign: 'center', padding: 60 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📄</div>
            <p style={{ color: '#6b7280', fontSize: 16, fontWeight: 700 }}>
              {worksheets.length === 0 ? 'No worksheets yet. Upload your first one!' : 'No worksheets match your filters.'}
            </p>
          </div>
        ) : viewMode === 'grid' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
            {filtered.map((ws, i) => {
              const catInfo = getCatInfo(ws.category);
              const dc = DIFF_COLORS[ws.difficultyLevel] || '#6b7280';
              return (
                <motion.div key={ws._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (i % 10) * 0.03 }}
                  whileHover={{ y: -6, boxShadow: `0 16px 35px ${catInfo.color}18` }}
                  style={{ ...CARD, cursor: 'default', position: 'relative', overflow: 'hidden' }}>
                  {/* Category color bar */}
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: catInfo.color }} />
                  {/* Title */}
                  <div style={{ fontSize: 16, fontWeight: 800, color: '#e8e8f8', marginTop: 8, marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ws.title}</div>
                  {/* Tags */}
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>
                    {/* AI badge */}
                  {ws.aiGenerated && (
                    <span style={{ fontSize: 10, fontWeight: 900, background: '#7c3aed18', color: '#a855f7', borderRadius: 50, padding: '2px 8px', display: 'flex', alignItems: 'center', gap: 3 }}>✨ AI</span>
                  )}
                  <span style={{ fontSize: 10, fontWeight: 900, background: catInfo.color + '18', color: catInfo.color, borderRadius: 50, padding: '2px 8px' }}>{catInfo.icon} {(ws.category || '').length > 15 ? (ws.category || '').slice(0, 14) + '…' : ws.category}</span>
                    <span style={{ fontSize: 10, fontWeight: 900, background: dc + '18', color: dc, borderRadius: 50, padding: '2px 8px', textTransform: 'capitalize' }}>{ws.difficultyLevel}</span>
                    <span style={{ fontSize: 10, fontWeight: 800, color: '#6b7280' }}>📅 {ws.ageGroup}</span>
                  </div>
                  {/* Status + Actions */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, fontWeight: 900, background: ws.isApproved ? '#10b98118' : '#f59e0b18', color: ws.isApproved ? '#10b981' : '#f59e0b', borderRadius: 50, padding: '3px 10px' }}>
                      {ws.isApproved ? '✅ Approved' : '⏳ Pending'}
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {ws.fileUrl && (
                        <button onClick={() => { setPreviewWs(ws); setShowAssignView(false); }} style={{ width: 30, height: 30, borderRadius: 10, border: '1px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.04)', color: '#6b7280', cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }} onMouseEnter={e=>(e.currentTarget.style.color='#fff', e.currentTarget.style.borderColor='#fff')} onMouseLeave={e=>(e.currentTarget.style.color='#6b7280', e.currentTarget.style.borderColor='rgba(255,255,255,.1)')} title="Preview / Manage">👁</button>
                      )}
                      <button onClick={() => { setEditingWs(ws); setEditForm({ title: ws.title, description: ws.description || '', category: ws.category, ageGroup: ws.ageGroup, difficultyLevel: ws.difficultyLevel }); }} 
                        style={{ width: 30, height: 30, borderRadius: 10, border: '1px solid rgba(255,255,255,.1)', background: 'transparent', color: '#6b7280', cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }} onMouseEnter={e=>(e.currentTarget.style.color='#fff', e.currentTarget.style.borderColor='#fff')} onMouseLeave={e=>(e.currentTarget.style.color='#6b7280', e.currentTarget.style.borderColor='rgba(255,255,255,.1)')} title="Edit Worksheet Metadata">✏️</button>
                      <button onClick={() => { if (window.confirm(`Are you sure you want to completely delete "${ws.title}" from the database?`)) deleteMut.mutate(ws._id); }}
                        style={{ width: 30, height: 30, borderRadius: 10, border: '1px solid #ef444430', background: '#ef444410', color: '#ef4444', cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }} onMouseEnter={e=>(e.currentTarget.style.background='#ef4444', e.currentTarget.style.color='#fff')} onMouseLeave={e=>(e.currentTarget.style.background='#ef444410', e.currentTarget.style.color='#ef4444')} title="Delete from Database">🗑</button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          /* LIST VIEW */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {filtered.map((ws, i) => {
              const catInfo = getCatInfo(ws.category);
              const dc = DIFF_COLORS[ws.difficultyLevel] || '#6b7280';
              return (
                <motion.div key={ws._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: (i % 10) * 0.02 }}
                  style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', borderRadius: 16, background: '#161622', border: '1px solid #1e1e2e', transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#1a1a2e'}
                  onMouseLeave={e => e.currentTarget.style.background = '#161622'}>
                  <div style={{ width: 42, height: 42, borderRadius: 14, background: catInfo.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{catInfo.icon}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: '#e8e8f8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ws.title}</div>
                    <div style={{ fontSize: 11, color: '#6b7280' }}>{ws.category} • {ws.ageGroup} yrs</div>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 900, background: dc + '18', color: dc, borderRadius: 50, padding: '2px 10px', textTransform: 'capitalize', flexShrink: 0 }}>{ws.difficultyLevel}</span>
                  <span style={{ fontSize: 10, fontWeight: 900, background: ws.isApproved ? '#10b98118' : '#f59e0b18', color: ws.isApproved ? '#10b981' : '#f59e0b', borderRadius: 50, padding: '2px 10px', flexShrink: 0 }}>
                    {ws.isApproved ? '✅ Approved' : '⏳ Pending'}
                  </span>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    {ws.fileUrl && <button onClick={() => { setPreviewWs(ws); setShowAssignView(false); }} style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid rgba(255,255,255,.1)', background: 'transparent', color: '#6b7280', cursor: 'pointer', fontSize: 11 }}>👁</button>}
                    <button onClick={() => { setEditingWs(ws); setEditForm({ title: ws.title, description: ws.description || '', category: ws.category, ageGroup: ws.ageGroup, difficultyLevel: ws.difficultyLevel }); }} style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid rgba(255,255,255,.1)', background: 'transparent', color: '#6b7280', cursor: 'pointer', fontSize: 11 }}>✏️</button>
                    <button onClick={() => { if (window.confirm(`Delete "${ws.title}"?`)) deleteMut.mutate(ws._id); }}
                      style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid #ef444430', background: '#ef444410', color: '#ef4444', cursor: 'pointer', fontSize: 11 }}>🗑</button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* ═══ PREVIEW & MANAGEMENT MODAL (WORKSHEET DETAILS) ═══ */}
        <AnimatePresence>
          {previewWs && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => { setPreviewWs(null); setShowAssignView(false); }}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.85)', backdropFilter: 'blur(10px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, overflowY: 'auto' }}>
              <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                onClick={e => e.stopPropagation()}
                style={{ background: '#161622', borderRadius: 28, border: '1px solid #1e1e2e', maxWidth: showAssignView ? 950 : 750, width: '100%', overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column', maxHeight: '90vh', boxShadow: '0 24px 50px rgba(0,0,0,0.5)' }}>
                
                {/* Modal Header */}
                <div style={{ padding: '20px 24px', borderBottom: '1px solid #1e1e2e', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,.02)' }}>
                  <div>
                    <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 22, fontWeight: 800, color: '#e8e8f8', margin: 0 }}>{previewWs.title}</h3>
                    <div style={{ fontSize: 13, color: '#6b7280', marginTop: 4, fontWeight: 600 }}>Worksheet Management</div>
                  </div>
                  <button onClick={() => { setPreviewWs(null); setShowAssignView(false); }} style={{ width: 36, height: 36, borderRadius: 12, border: '1px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.06)', color: '#e8e8f8', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }} onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,.1)'} onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,.06)'}>✕</button>
                </div>

                {/* Modal Body */}
                <div style={{ display: 'grid', gridTemplateColumns: showAssignView ? '1fr 340px' : '1fr', transition: 'all 0.4s ease' }}>
                  
                  {/* Left Column: Details & Preview */}
                  <div style={{ padding: '24px', overflowY: 'auto', maxHeight: 'calc(90vh - 80px)' }}>
                    {previewWs.description && <p style={{ fontSize: 14, color: '#9ca3af', marginBottom: 20, lineHeight: 1.6 }}>{previewWs.description}</p>}
                    
                    {/* Metadata Badges */}
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
                      {[
                        { l: 'Category', v: previewWs.category, c: getCatInfo(previewWs.category).color },
                        { l: 'Age', v: previewWs.ageGroup + ' yrs', c: '#3b82f6' },
                        { l: 'Difficulty', v: previewWs.difficultyLevel, c: DIFF_COLORS[previewWs.difficultyLevel] },
                        { l: 'Format', v: previewWs.fileType, c: '#6366f1' },
                      ].map((t, i) => (
                        <div key={i} style={{ background: t.c + '10', borderRadius: 12, padding: '10px 16px', border: `1px solid ${t.c}20`, flex: '1 1 auto', minWidth: 100 }}>
                          <div style={{ fontSize: 10, fontWeight: 900, color: '#6b7280', letterSpacing: 0.5, textTransform: 'uppercase' }}>{t.l}</div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: t.c, textTransform: 'capitalize', marginTop: 2 }}>{t.v}</div>
                        </div>
                      ))}
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
                      <button onClick={() => setShowAssignView(!showAssignView)}
                        style={{ flex: '1 1 100%', padding: '12px 20px', borderRadius: 14, border: showAssignView ? '1px solid #ec4899' : 'none', background: showAssignView ? 'transparent' : 'linear-gradient(135deg, #ec4899, #d946ef)', color: showAssignView ? '#ec4899' : '#fff', fontSize: 15, fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s' }}>
                        🎓 Assign to Students {showAssignView ? '✕' : '→'}
                      </button>
                    </div>
                  </div>

                  {/* Right Column: Assign Flow */}
                  {showAssignView && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                      style={{ borderLeft: '1px solid #1e1e2e', background: 'rgba(255,255,255,.01)', display: 'flex', flexDirection: 'column' }}>
                      <div style={{ padding: '24px 24px 16px', borderBottom: '1px solid #1e1e2e' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                          <span style={{ fontSize: 24 }}>🎓</span>
                          <h4 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 18, fontWeight: 800, color: '#e8e8f8', margin: 0 }}>Assign Worksheet</h4>
                        </div>
                        <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>Select students to assign "{previewWs.title}" directly to their active queue.</p>
                      </div>

                      {/* Selected count */}
                      <div style={{ padding: '12px 24px', background: '#ec489910', borderBottom: '1px solid #ec489920', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 12, fontWeight: 800, color: '#ec4899' }}>{selectedStudents.length} Students Selected</span>
                        <button onClick={() => setSelectedStudents(selectedStudents.length === students.length ? [] : students.map(s => s._id))} style={{ background: 'none', border: 'none', color: '#d946ef', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
                          {selectedStudents.length === students.length ? 'Deselect All' : 'Select All'}
                        </button>
                      </div>

                      {/* Student List */}
                      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
                        {students.length === 0 ? (
                          <div style={{ textAlign: 'center', padding: 20, color: '#6b7280', fontSize: 13 }}>No active students to assign.</div>
                        ) : students.map(s => {
                          const isSelected = selectedStudents.includes(s._id);
                          return (
                            <div key={s._id} onClick={() => toggleStudent(s._id)}
                              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px', borderRadius: 14, background: isSelected ? 'rgba(236,72,153,0.1)' : 'rgba(255,255,255,.03)', border: `1px solid ${isSelected ? '#ec489950' : 'transparent'}`, marginBottom: 8, cursor: 'pointer', transition: 'all 0.2s' }}>
                              <div style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${isSelected ? '#ec4899' : '#4b5563'}`, background: isSelected ? '#ec4899' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {isSelected && <span style={{ color: '#fff', fontSize: 12, fontWeight: 900 }}>✓</span>}
                              </div>
                              <div style={{ width: 34, height: 34, borderRadius: '50%', background: s.userId?.profilePhoto ? 'none' : '#3b82f622', border: `2px solid #3b82f6`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 900, color: '#3b82f6', overflow: 'hidden' }}>
                                {s.userId?.profilePhoto ? <img src={s.userId.profilePhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (s.userId?.name || '?')[0]}
                              </div>
                              <div>
                                <div style={{ fontSize: 14, fontWeight: 700, color: '#e8e8f8' }}>{s.userId?.name || 'Student'}</div>
                                <div style={{ fontSize: 11, color: '#6b7280' }}>Level {s.currentLevel}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Confirm Button */}
                      <div style={{ padding: '20px 24px', borderTop: '1px solid #1e1e2e', background: 'rgba(255,255,255,.01)' }}>
                        <button onClick={handleAssign} disabled={selectedStudents.length === 0 || assignMut.isLoading}
                          style={{ width: '100%', padding: '14px', borderRadius: 14, border: 'none', background: selectedStudents.length > 0 ? 'linear-gradient(135deg, #ec4899, #d946ef)' : '#374151', color: '#fff', fontSize: 15, fontWeight: 900, cursor: selectedStudents.length > 0 ? 'pointer' : 'not-allowed', opacity: assignMut.isLoading ? 0.7 : 1, transition: 'all 0.2s' }}>
                          {assignMut.isLoading ? 'Assigning...' : `Confirm Form Assignment`}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ═══ EDIT WORKSHEET MODAL ═══ */}
        <AnimatePresence>
          {editingWs && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setEditingWs(null)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.85)', backdropFilter: 'blur(10px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, overflowY: 'auto' }}>
              <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                onClick={e => e.stopPropagation()}
                style={{ background: '#1a1a2e', borderRadius: 28, border: '2px solid #8b5cf630', maxWidth: 600, width: '100%', padding: '24px', boxShadow: '0 24px 50px rgba(0,0,0,0.5)', position: 'relative' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'linear-gradient(90deg, #ec4899, #8b5cf6)', borderTopLeftRadius: 28, borderTopRightRadius: 28 }} />
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 22, fontWeight: 800, color: '#e8e8f8', margin: 0 }}>✏️ Edit Metadata</h3>
                  <button onClick={() => setEditingWs(null)} style={{ width: 36, height: 36, borderRadius: 12, border: '1px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.06)', color: '#e8e8f8', cursor: 'pointer', fontSize: 16 }}>✕</button>
                </div>

                <div style={{ display: 'grid', gap: 16 }}>
                  <div>
                    <label style={LABEL}>Title</label>
                    <input value={editForm.title} onChange={e => setEditForm(p => ({ ...p, title: e.target.value }))} style={INPUT} />
                  </div>
                  <div>
                    <label style={LABEL}>Description</label>
                    <textarea value={editForm.description} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))} rows={2} style={{ ...INPUT, resize: 'vertical' }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                    
                    <div style={{ position: 'relative' }} ref={editCatRef}>
                      <label style={LABEL}>Category</label>
                      <div onClick={() => setEditCatOpen(!editCatOpen)} style={{ ...INPUT, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: editCatOpen ? '#ec4899' : 'rgba(255,255,255,.1)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span>{editOtherCat ? '✨' : getCatInfo(editForm.category).icon}</span>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 120 }}>{editOtherCat ? editCustomCat || 'New...' : editForm.category}</span>
                        </span>
                        <motion.span animate={{ rotate: editCatOpen ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ fontSize: 10, color: '#6b7280' }}>▼</motion.span>
                      </div>
                      <AnimatePresence>
                        {editCatOpen && (
                          <motion.div initial={{ opacity: 0, y: -8, scaleY: 0.95 }} animate={{ opacity: 1, y: 0, scaleY: 1 }} exit={{ opacity: 0, y: -8, scaleY: 0.95 }} transition={{ duration: 0.18, ease: 'easeOut' }}
                            style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, background: '#1a1a2e', border: '1px solid #2d2d44', borderRadius: 16, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', zIndex: 999, maxHeight: 240, overflowY: 'auto', padding: 6, transformOrigin: 'top' }}>
                            {allCategories.map((c) => (
                              <motion.div key={c.name} whileHover={{ backgroundColor: c.color + '15', x: 4 }} transition={{ duration: 0.15 }}
                                onClick={(e) => { e.stopPropagation(); setEditForm(p => ({ ...p, category: c.name })); setEditOtherCat(false); setEditCustomCat(''); setEditCatOpen(false); }}
                                style={{ padding: '8px 10px', borderRadius: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.15s', background: editForm.category === c.name && !editOtherCat ? c.color + '18' : 'transparent' }}>
                                <div style={{ width: 24, height: 24, borderRadius: 8, background: c.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>{c.icon}</div>
                                <span style={{ fontSize: 12, fontWeight: 700, color: editForm.category === c.name && !editOtherCat ? c.color : '#c8c8d8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                              </motion.div>
                            ))}
                            <div style={{ height: 1, background: 'rgba(255,255,255,.08)', margin: '6px 8px' }} />
                            <motion.div whileHover={{ backgroundColor: '#d946ef15', x: 4 }} transition={{ duration: 0.15 }}
                              onClick={(e) => { e.stopPropagation(); setEditOtherCat(true); setEditCatOpen(false); }}
                              style={{ padding: '8px 10px', borderRadius: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, background: editOtherCat ? '#d946ef18' : 'transparent' }}>
                              <span style={{ fontSize: 12, fontWeight: 800, color: editOtherCat ? '#d946ef' : '#c8c8d8' }}>✨ New Category</span>
                            </motion.div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <AnimatePresence>
                        {editOtherCat && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                            <input value={editCustomCat} onChange={e => { setEditCustomCat(e.target.value); setEditForm(p => ({ ...p, category: e.target.value })); }} placeholder="Type category..." autoFocus
                              style={{ ...INPUT, borderColor: '#d946ef50', background: '#d946ef08', marginTop: 10 }} />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div style={{ position: 'relative' }} ref={editAgeRef}>
                      <label style={LABEL}>Age Group</label>
                      <div onClick={() => setEditAgeOpen(!editAgeOpen)} style={{ ...INPUT, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: editAgeOpen ? '#ec4899' : 'rgba(255,255,255,.1)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span>👶</span>
                          <span>{editOtherAge ? editCustomAge || 'New age...' : editForm.ageGroup + ' yrs'}</span>
                        </span>
                        <motion.span animate={{ rotate: editAgeOpen ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ fontSize: 10, color: '#6b7280' }}>▼</motion.span>
                      </div>
                      <AnimatePresence>
                        {editAgeOpen && (
                          <motion.div initial={{ opacity: 0, y: -8, scaleY: 0.95 }} animate={{ opacity: 1, y: 0, scaleY: 1 }} exit={{ opacity: 0, y: -8, scaleY: 0.95 }} transition={{ duration: 0.18, ease: 'easeOut' }}
                            style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, background: '#1a1a2e', border: '1px solid #2d2d44', borderRadius: 16, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', zIndex: 999, overflow: 'hidden', padding: 6, transformOrigin: 'top' }}>
                            {AGE_GROUPS.map((a) => (
                              <motion.div key={a} whileHover={{ backgroundColor: '#ec489915', x: 4 }} transition={{ duration: 0.15 }}
                                onClick={(e) => { e.stopPropagation(); setEditForm(p => ({ ...p, ageGroup: a })); setEditOtherAge(false); setEditCustomAge(''); setEditAgeOpen(false); }}
                                style={{ padding: '8px 10px', borderRadius: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.15s', background: editForm.ageGroup === a && !editOtherAge ? '#ec489918' : 'transparent' }}>
                                <span style={{ fontSize: 12, fontWeight: 700, color: editForm.ageGroup === a && !editOtherAge ? '#ec4899' : '#c8c8d8' }}>{a} yrs</span>
                              </motion.div>
                            ))}
                            <div style={{ height: 1, background: 'rgba(255,255,255,.08)', margin: '6px 8px' }} />
                            <motion.div whileHover={{ backgroundColor: '#ec489915', x: 4 }} transition={{ duration: 0.15 }}
                              onClick={(e) => { e.stopPropagation(); setEditOtherAge(true); setEditAgeOpen(false); }}
                              style={{ padding: '8px 10px', borderRadius: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, background: editOtherAge ? '#ec489918' : 'transparent' }}>
                              <span style={{ fontSize: 12, fontWeight: 800, color: editOtherAge ? '#ec4899' : '#c8c8d8' }}>👶 Custom</span>
                            </motion.div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <AnimatePresence>
                        {editOtherAge && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                            <input value={editCustomAge} onChange={e => { setEditCustomAge(e.target.value); setEditForm(p => ({ ...p, ageGroup: e.target.value })); }} placeholder="e.g. 10-14" style={{ ...INPUT, borderColor: '#ec489950', background: '#ec489908', marginTop: 10 }} autoFocus />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div style={{ position: 'relative' }} ref={editDiffRef}>
                      <label style={LABEL}>Difficulty</label>
                      <div onClick={() => setEditDiffOpen(!editDiffOpen)} style={{ ...INPUT, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: editDiffOpen ? (DIFF_COLORS[editForm.difficultyLevel] || '#ec4899') : 'rgba(255,255,255,.1)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span>{editOtherDiff ? '🎚️' : editForm.difficultyLevel === 'beginner' ? '🟢' : editForm.difficultyLevel === 'medium' ? '🟡' : '🔴'}</span>
                          <span style={{ textTransform: 'capitalize' }}>{editOtherDiff ? editCustomDiff || 'New diff...' : editForm.difficultyLevel}</span>
                        </span>
                        <motion.span animate={{ rotate: editDiffOpen ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ fontSize: 10, color: '#6b7280' }}>▼</motion.span>
                      </div>
                      <AnimatePresence>
                        {editDiffOpen && (
                          <motion.div initial={{ opacity: 0, y: -8, scaleY: 0.95 }} animate={{ opacity: 1, y: 0, scaleY: 1 }} exit={{ opacity: 0, y: -8, scaleY: 0.95 }} transition={{ duration: 0.18, ease: 'easeOut' }}
                            style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, background: '#1a1a2e', border: '1px solid #2d2d44', borderRadius: 16, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', zIndex: 999, overflow: 'hidden', padding: 6, transformOrigin: 'top' }}>
                            {DIFFICULTY.map((d) => (
                              <motion.div key={d} whileHover={{ backgroundColor: (DIFF_COLORS[d] || '#ec4899') + '15', x: 4 }} transition={{ duration: 0.15 }}
                                onClick={(e) => { e.stopPropagation(); setEditForm(p => ({ ...p, difficultyLevel: d })); setEditOtherDiff(false); setEditCustomDiff(''); setEditDiffOpen(false); }}
                                style={{ padding: '8px 10px', borderRadius: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.15s', background: editForm.difficultyLevel === d && !editOtherDiff ? (DIFF_COLORS[d] || '#ec4899') + '18' : 'transparent' }}>
                                <span style={{ fontSize: 12, fontWeight: 700, color: editForm.difficultyLevel === d && !editOtherDiff ? (DIFF_COLORS[d] || '#ec4899') : '#c8c8d8', textTransform: 'capitalize' }}>{d}</span>
                              </motion.div>
                            ))}
                            <div style={{ height: 1, background: 'rgba(255,255,255,.08)', margin: '6px 8px' }} />
                            <motion.div whileHover={{ backgroundColor: '#ec489915', x: 4 }} transition={{ duration: 0.15 }}
                              onClick={(e) => { e.stopPropagation(); setEditOtherDiff(true); setEditDiffOpen(false); }}
                              style={{ padding: '8px 10px', borderRadius: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, background: editOtherDiff ? '#ec489918' : 'transparent' }}>
                              <span style={{ fontSize: 12, fontWeight: 800, color: editOtherDiff ? '#ec4899' : '#c8c8d8' }}>🎚️ Custom</span>
                            </motion.div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <AnimatePresence>
                        {editOtherDiff && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                            <input value={editCustomDiff} onChange={e => { setEditCustomDiff(e.target.value); setEditForm(p => ({ ...p, difficultyLevel: e.target.value })); }} placeholder="e.g. Expert" style={{ ...INPUT, borderColor: '#ec489950', background: '#ec489908', marginTop: 10 }} autoFocus />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
                  <button onClick={() => setEditingWs(null)} style={{ padding: '10px 20px', borderRadius: 12, border: '1px solid rgba(255,255,255,.1)', background: 'transparent', color: '#6b7280', fontSize: 14, fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
                  <button disabled={updateMut.isLoading} onClick={() => updateMut.mutate({ id: editingWs._id, data: editForm })} 
                    style={{ padding: '10px 24px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', color: '#fff', fontSize: 14, fontWeight: 900, cursor: 'pointer', opacity: updateMut.isLoading ? 0.6 : 1 }}>
                    {updateMut.isLoading ? 'Saving...' : '💾 Save Changes'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ═══ CATEGORY OVERVIEW FOOTER ═══ */}
        <div style={{ marginTop: 24 }}>
          <h3 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 17, fontWeight: 800, color: '#e8e8f8', margin: '0 0 14px' }}>📁 Categories Overview</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10 }}>
            {allCategories.map((cat, i) => {
              const cnt = catCounts[cat.name] || 0;
              if (cnt === 0 && !CATEGORIES.find(c => c.name === cat.name)) return null;
              return (
                <motion.div key={i} whileHover={{ y: -3, boxShadow: `0 8px 20px ${cat.color}20` }}
                  onClick={() => setActiveCategory(activeCategory === cat.name ? 'all' : cat.name)}
                  style={{ ...CARD, textAlign: 'center', cursor: 'pointer', padding: '14px 8px', border: activeCategory === cat.name ? `2px solid ${cat.color}50` : '1px solid #1e1e2e' }}>
                  <div style={{ fontSize: 24, marginBottom: 4 }}>{cat.icon}</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: cat.color }}>{cnt}</div>
                  <div style={{ fontSize: 9, fontWeight: 800, color: '#6b7280', lineHeight: 1.2, marginTop: 2 }}>{cat.name.length > 20 ? cat.name.slice(0, 18) + '…' : cat.name}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
