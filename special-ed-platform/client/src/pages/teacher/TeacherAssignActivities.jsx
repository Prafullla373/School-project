import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getStudents, getWorksheets, createAssignment } from '../../services/teacherService';
import toast from 'react-hot-toast';

/* ── CONSTANTS FROM STUDENT DASHBOARD ── */
const C = '#6366f1';
const GRADIENT = 'linear-gradient(135deg, #6366f1, #818cf8, #a5b4fc)';
const LEVEL_COLORS = { 1:'#3b82f6', 2:'#10b981', 3:'#f59e0b', 4:'#ef4444', 5:'#7c3aed' };

const UI_CATEGORIES = [
  { id: "Colouring Section", title: "Colouring Section", desc: "Recognition, creativity and visual development.", icon: "🎨", color: "#ec4899", floats: ["🖍️", "🌈", "🖌️"] },
  { id: "Cognitive Skills (Matching & Sorting)", title: "Cognitive Skills", desc: "Develop observation and mental processing.", icon: "🧠", color: "#7c3aed", floats: ["🔍", "🔷", "🃏"] },
  { id: "Thinking & Reasoning", title: "Thinking Skills", desc: "Logical thinking, puzzles and story sequencing.", icon: "🧩", color: "#0ea5e9", floats: ["🌀", "💡", "📖"] },
  { id: "Writing & Tracing", title: "Fine Motor Skills", desc: "Alphabet, number tracing and fine motor paths.", icon: "✏️", color: "#f59e0b", floats: ["📝", "📏", "🔤"] },
  { id: "Phonics & Reading (Dyslexia-Friendly)", title: "Phonics & Reading", desc: "Dyslexia friendly reading and sound building.", icon: "📢", color: "#ef4444", floats: ["👁️", "📘", "🔊"] },
  { id: "Numbers & Maths", title: "Number & Maths", desc: "Numerical understanding and counting fun.", icon: "🔢", color: "#10b981", floats: ["➕", "✖️", "➖"] },
  { id: "General Knowledge & Life Skills", title: "General Knowledge", desc: "Animals, body parts and world awareness.", icon: "🌍", color: "#3b82f6", floats: ["🌾", "🚜", "🗺️"] },
  { id: "Time & Clock Reading", title: "Time & Clock", desc: "Read hand times and understand daily routines.", icon: "⏰", color: "#06b6d4", floats: ["🕑", "📅", "☀️"] },
  { id: "Shapes & Geometry", title: "Shapes & Geometry", desc: "Identify basic shapes and geometry basics.", icon: "🔺", color: "#ec4899", floats: ["🔵", "⬜", "🔶"] },
  { id: "Sensory, Motor & Dot-to-Dot", title: "Sensory & Motor", desc: "Support ADHD/Autism with maze and paths.", icon: "🕹️", color: "#f43f5e", floats: ["🔘", "🧶", "➰"] },
  { id: "Vocabulary & Word Building", title: "Vocabulary Building", desc: "Crosswords, labeling and synonyms.", icon: "🔤", color: "#a855f7", floats: ["📖", "📜", "🅰️"] },
  { id: "Social & Emotional Learning (SEL)", title: "Social/Emotional", desc: "Recognize emotions and social behaviour.", icon: "😊", color: "#14b8a6", floats: ["🤝", "🎢", "🎭"] },
  { id: "Science & Nature", title: "Science & Nature", desc: "Explore plant parts and ecosystems.", icon: "🔬", color: "#84cc16", floats: ["🌿", "🦋", "🍎"] },
  { id: "Movement & Mindfulness (ADHD Focus)", title: "Mindfulness", desc: "Breathing, focus and emotional regulation.", icon: "🧘", color: "#0ea5e9", floats: ["🌊", "🦋", "🍃"] },
  { id: "Counting & Find the Odd One", title: "Counting & Odd One Out", desc: "Identify differences and practice counting.", icon: "🎯", color: "#f59e0b", floats: ["❓", "1️⃣", "🔎"] }
];

const getCategoryUI = (categoryId) => {
  if (!categoryId) return UI_CATEGORIES[0];
  const existing = UI_CATEGORIES.find(c => c.id === categoryId || c.title === categoryId);
  if (existing) return existing;
  
  const hash = categoryId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const pColors = ['#ec4899', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#14b8a6', '#f43f5e', '#a855f7'];
  const icons = ['✨', '📚', '🧠', '🧩', '🚀', '🌟', '🎯', '💡', '🏆'];
  
  return {
    id: categoryId,
    title: categoryId,
    desc: `Custom category: ${categoryId}`,
    icon: icons[hash % icons.length],
    color: pColors[hash % pColors.length],
    floats: [icons[(hash+1) % icons.length], icons[(hash+2) % icons.length], icons[(hash+3) % icons.length]]
  };
};

export default function TeacherAssignActivities() {
  const queryClient = useQueryClient();

  /* ── WIZARD STATE ── */
  const [step, setStep] = useState(1);
  const [mode, setMode] = useState(null); 
  
  const [targetStudentIds, setTargetStudentIds] = useState([]);
  const [targetActivityIds, setTargetActivityIds] = useState([]);
  
  // Folders UI
  const [activeCategory, setActiveCategory] = useState(null);

  // Final Review Params
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('normal');

  // Filters
  const [stdSearch, setStdSearch] = useState('');
  const [actSearch, setActSearch] = useState('');
  const [actLevelFilter, setActLevelFilter] = useState('All Levels');
  const [actAgeFilter, setActAgeFilter] = useState('All Ages');
  const [mainFocused, setMainFocused] = useState(false);
  const [openFilters, setOpenFilters] = useState(false);

  /* ── DATA FETCHING ── */
  const { data: stdRes, isLoading: sLoad } = useQuery({ refetchInterval: 1000,  queryKey:['teacherStudents'], queryFn:getStudents });
  const students = stdRes?.data?.students || [];

  const { data: actRes, isLoading: aLoad } = useQuery({ refetchInterval: 1000,  queryKey:['teacherWorksheets'], queryFn:getWorksheets });
  const activities = actRes?.data?.worksheets || [];

  /* ── MUTATION ── */
  const assignMut = useMutation({
    mutationFn: (payload) => createAssignment(payload), 
    onSuccess: (res) => {
      toast.success(`Successfully dispatched ${targetActivityIds.length} worksheets to ${targetStudentIds.length} students! 🚀`);
      setTargetStudentIds([]);
      setTargetActivityIds([]);
      setDueDate('');
      setStep(1);
      setMode(null);
      setActiveCategory(null);
      queryClient.invalidateQueries(['teacherAssignments']);
    },
    onError: () => toast.error('Failed to dispatch assignments.')
  });

  /* ── COMPUTED METRICS ── */
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const nm = (s.name || s.userId?.name || '').toLowerCase();
      const em = (s.userId?.email || '').toLowerCase();
      return nm.includes(stdSearch.toLowerCase()) || em.includes(stdSearch.toLowerCase());
    });
  }, [students, stdSearch]);

  const uniqueAges = useMemo(() => {
    return Array.from(new Set(activities.map(a => a.ageGroup).filter(Boolean))).sort();
  }, [activities]);

  const filteredCategories = useMemo(() => {
    // 1. Find all unique categories present in the fetched worksheets
    const dbCategoryIds = [...new Set(activities.map(a => a.category).filter(Boolean))];
    
    // 2. Map them to UI objects using getCategoryUI to ensure custom ones get an icon/color
    const allCategories = [...new Set([...UI_CATEGORIES.map(c => c.id), ...dbCategoryIds])]
      .map(id => getCategoryUI(id));

    if (!actSearch.trim()) return allCategories;
    const q = actSearch.toLowerCase();
    return allCategories.filter(c => c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q));
  }, [actSearch, activities]);

  const categoryWorksheets = useMemo(() => {
    if (!activeCategory) return [];
    const diffMap = { beginner: 1, medium: 2, advanced: 3 };
    return activities
      .filter(a => {
        if (a.category !== activeCategory.id) return false;
        const title = a.title || '';
        const matchSearch = title.toLowerCase().includes(actSearch.toLowerCase());
        const matchLevel = actLevelFilter === 'All Levels' || a.difficultyLevel === actLevelFilter;
        const matchAge = actAgeFilter === 'All Ages' || a.ageGroup === actAgeFilter;
        return matchSearch && matchLevel && matchAge;
      })
      .sort((a, b) => (diffMap[a.difficultyLevel] || 99) - (diffMap[b.difficultyLevel] || 99));
  }, [activities, activeCategory, actSearch, actLevelFilter, actAgeFilter]);

  /* ── HANDLERS ── */
  const handleModeSelect = (selectedMode) => {
    setMode(selectedMode);
    setTargetStudentIds([]);
    setStep(2);
  };

  const toggleStudent = (id) => {
    setTargetStudentIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const selectCohort = (type, value) => {
    let ids = [];
    if (type === 'level') ids = students.filter(s => String(s.currentLevel || 1) === String(value)).map(s => s._id);
    if (type === 'diagnosis') ids = students.filter(s => (s.diagnosis || []).includes(value)).map(s => s._id);
    
    const allPresent = ids.every(id => targetStudentIds.includes(id));
    if (allPresent) {
      setTargetStudentIds(prev => prev.filter(id => !ids.includes(id)));
    } else {
      setTargetStudentIds(prev => Array.from(new Set([...prev, ...ids])));
    }
  };

  const toggleActivity = (id) => {
    setTargetActivityIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleDispatch = () => {
    if (targetStudentIds.length === 0) return toast.error("Missing Student Targets.");
    if (targetActivityIds.length === 0) return toast.error("Missing Worksheets.");
    
    assignMut.mutate({
      studentIds: targetStudentIds,
      activityIds: targetActivityIds,
      dueDate: dueDate || null,
      priority
    });
  };

  const resetFilters = () => {
    setActSearch('');
    setActLevelFilter('All Levels');
    setActAgeFilter('All Ages');
  };

  /* ── STYLES ── */
  const tc = '#fff', sc = 'rgba(255,255,255,.5)', cb = 'rgba(15,15,25,.6)', brd = 'rgba(255,255,255,.08)';

  if (sLoad || aLoad) return <div style={{textAlign:'center', padding:100, color:tc}}>Loading Assignment Matrix...</div>;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes filterDrop { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes cardIn { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        
        .wizard-bg { background: ${cb}; backdrop-filter: blur(24px); border: 1px solid ${brd}; border-radius: 32px; padding: 40px; box-shadow: 0 30px 60px rgba(0,0,0,.3); }
        .mode-card { background: rgba(0,0,0,.3); border: 2px solid ${brd}; border-radius: 24px; padding: 40px; cursor: pointer; transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); position: relative; overflow: hidden; }
        .mode-card:hover { transform: translateY(-8px); border-color: ${C}; box-shadow: 0 20px 40px rgba(99,102,241,.2); }
        
        .row-hover { transition: all 0.2s; border: 1px solid transparent; }
        .row-hover:hover { background: rgba(255,255,255,.03); border-color: rgba(255,255,255,.1); }
        
        .btn-select { padding: 8px 16px; border-radius: 8px; border: 1px solid ${C}; color: ${C}; background: transparent; font-weight: 800; cursor: pointer; transition: all .2s; }
        .btn-select.active { background: ${C}; color: #fff; box-shadow: 0 0 15px rgba(99,102,241,.4); }

        .cat-card { transition:all .4s cubic-bezier(0.175, 0.885, 0.32, 1.275); cursor:pointer; }
        .cat-card:hover { transform:translateY(-8px) scale(1.02); }

        .form-input { width: 100%; padding: 14px; border-radius: 12px; border: 1px solid ${brd}; background: rgba(0,0,0,.3); color: white; outline: none; transition: border .2s; }
        .form-input:focus { border-color: ${C}; }

        .progress-dot { width: 12px; height: 12px; border-radius: 50%; background: ${brd}; transition: all .4s; }
        .progress-dot.active { background: ${C}; box-shadow: 0 0 10px ${C}; transform: scale(1.3); }
        .progress-dot.done { background: #10b981; }

        .btn-nav { padding: 14px 28px; border-radius: 16px; border: none; font-weight: 900; font-size: 15px; cursor: pointer; transition: all .3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
      `}</style>

      {/* HEADER & PROGRESS MAP */}
      <div style={{ textAlign: 'center', marginBottom: 40, animation: 'fadeUp .4s ease' }}>
        <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 36, color: tc, margin: '0 0 8px', letterSpacing: -.5 }}>Worksheet Deployment</h1>
        <p style={{ color: sc, fontSize: 16, margin: '0 0 24px', fontWeight: 600, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Distribute Student Dashboard categories directly to records.</p>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          {[1,2,3,4].map(num => (
            <div key={num} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div className={`progress-dot ${step === num ? 'active' : step > num ? 'done' : ''}`} />
              {num < 4 && <div style={{ width: 40, height: 2, background: step > num ? '#10b981' : brd, transition: 'all .4s' }} />}
            </div>
          ))}
        </div>
      </div>

      <div className="wizard-bg" style={{ animation: 'fadeUp .6s ease backwards' }}>
        
        {/* ── STEP 1: MODE IDENTIFICATION ── */}
        {step === 1 && (
          <div>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 24, textAlign: 'center', color: tc, marginBottom: 40, fontWeight: 800 }}>Select Targeting Engine Mode</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 32 }}>
              
              <div className="mode-card" onClick={() => handleModeSelect('individual')}>
                 <div style={{ fontSize: 60, marginBottom: 24 }}>🎯</div>
                 <h3 style={{ fontSize: 22, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, margin: '0 0 12px' }}>Individual Target</h3>
                 <p style={{ color: sc, fontSize: 14, lineHeight: 1.5, margin: 0 }}>Select specific individual students from your entire class roster.</p>
              </div>

              <div className="mode-card" onClick={() => handleModeSelect('group')}>
                 <div style={{ fontSize: 60, marginBottom: 24 }}>🧑‍🤝‍🧑</div>
                 <h3 style={{ fontSize: 22, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, margin: '0 0 12px' }}>Group Cohort</h3>
                 <p style={{ color: sc, fontSize: 14, lineHeight: 1.5, margin: 0 }}>Automatically trace populations of students based on their parameters.</p>
              </div>

            </div>
          </div>
        )}

        {/* ── STEP 2: TARGET SELECTION ── */}
        {step === 2 && (
          <div style={{ animation: 'fadeUp .4s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 24, color: tc, fontWeight: 800, margin: 0 }}>
                {mode === 'individual' ? 'Select Student Targets' : 'Select Cohort'}
              </h2>
              <div style={{ color: '#10b981', fontSize: 14, fontWeight: 800, background: '#10b98115', padding: '6px 14px', borderRadius: 20 }}>
                {targetStudentIds.length} Targeted
              </div>
            </div>

            {mode === 'individual' && (
              <>
                <div style={{ display:"flex",alignItems:"center",gap:12,padding:"5px 18px",borderRadius:22,background:cb,border:`2px solid ${C}`,boxShadow:`0 0 0 4px ${C}1a,0 8px 32px rgba(0,0,0,.09)`,transition:"all .3s",marginBottom:24 }}>
                  <span style={{ fontSize:22,filter:`drop-shadow(0 0 8px ${C})`,transition:"filter .3s",flexShrink:0 }}>🔍</span>
                  <input type="text" placeholder="Search specific students by name..." value={stdSearch} onChange={e=>setStdSearch(e.target.value)} 
                    style={{ flex:1,border:"none",background:"transparent",outline:"none",fontSize:15,fontWeight:600,color:tc,fontFamily:"'Nunito',sans-serif",padding:"12px 0" }} />
                  {stdSearch && <button onClick={()=>setStdSearch("")} style={{ background:"none",border:"none",cursor:"pointer",fontSize:18,color:sc,padding:0,flexShrink:0 }}>✕</button>}
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 400, overflowY: 'auto', paddingRight: 8 }}>
                  {filteredStudents.length === 0 ? <p style={{color:sc}}>No students match criteria.</p> : filteredStudents.map(s => {
                    const isSel = targetStudentIds.includes(s._id);
                    return (
                      <div key={s._id} className="row-hover" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderRadius: 16, background: isSel ? 'rgba(99,102,241,.1)' : 'rgba(0,0,0,.2)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                          <div style={{ width: 44, height: 44, borderRadius: 12, background: LEVEL_COLORS[s.currentLevel||1]+'20', color: LEVEL_COLORS[s.currentLevel||1], display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, overflow:'hidden' }}>
                            {s.userId?.profilePhoto ? <img src={s.userId.profilePhoto} alt="" style={{width:'100%', height:'100%', objectFit:'cover'}} /> : (s.name || s.userId?.name || '?')[0]}
                          </div>
                          <div>
                            <div style={{ fontSize: 16, fontWeight: 800, color: tc, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{s.name || s.userId?.name}</div>
                            <div style={{ fontSize: 12, color: sc, fontWeight: 600 }}>Level {s.currentLevel||1} • {s.diagnosis?.[0]||'General'}</div>
                          </div>
                        </div>
                        <button className={`btn-select ${isSel ? 'active' : ''}`} onClick={() => toggleStudent(s._id)}>
                          {isSel ? '✓ Selected' : 'Select'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {mode === 'group' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 32 }}>
                
                <div style={{ background: 'rgba(0,0,0,.2)', padding: 24, borderRadius: 24, border: `1px solid ${brd}` }}>
                  <h3 style={{ color: sc, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 16 }}>Select by Cognitive Level</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[1,2,3,4,5].map(lvl => {
                      const isActive = students.filter(s=>String(s.currentLevel||1)===String(lvl)).every(s=>targetStudentIds.includes(s._id));
                      return (
                        <div key={lvl} className="row-hover" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderRadius: 12, background: isActive ? LEVEL_COLORS[lvl]+'20' : 'rgba(255,255,255,.02)' }}>
                          <span style={{ fontSize: 16, fontWeight: 800, color: LEVEL_COLORS[lvl], display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{width:10, height:10, borderRadius:5, background:LEVEL_COLORS[lvl]}} /> Level {lvl} Cohort
                          </span>
                          <button className={`btn-select ${isActive ? 'active' : ''}`} onClick={() => selectCohort('level', lvl)} style={{ borderColor: LEVEL_COLORS[lvl], color: isActive ? '#fff' : LEVEL_COLORS[lvl], background: isActive ? LEVEL_COLORS[lvl] : 'transparent' }}>
                            {isActive ? '✓ Assigned' : '+ Add Group'}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div style={{ background: 'rgba(0,0,0,.2)', padding: 24, borderRadius: 24, border: `1px solid ${brd}` }}>
                  <h3 style={{ color: sc, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 16 }}>Select by Diagnosis Map</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {['Autism Spectrum', 'ADHD', 'Dyslexia', 'Down Syndrome'].map(dis => {
                      const idArray = students.filter(s=>(s.diagnosis || []).includes(dis)).map(s=>s._id);
                      if (idArray.length === 0) return null;
                      const isActive = idArray.every(id=>targetStudentIds.includes(id));
                      return (
                        <div key={dis} className="row-hover" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderRadius: 12, background: 'rgba(255,255,255,.02)' }}>
                          <span style={{ fontSize: 16, fontWeight: 800, color: tc }}>🧬 {dis}</span>
                          <button className={`btn-select ${isActive ? 'active' : ''}`} onClick={() => selectCohort('diagnosis', dis)}>
                            {isActive ? '✓ Assigned' : '+ Add Group'}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>

              </div>
            )}
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
               <button className="btn-nav" onClick={() => setStep(3)} style={{ background: C, color: '#fff', boxShadow: '0 10px 20px rgba(99,102,241,.3)' }}>
                 Select Worksheets Target →
               </button>
            </div>
          </div>
        )}

        {/* ── STEP 3: WORKSHEETS DIRECTORY (NATIVE FOLDER MATCH TO STUDENT UI) ── */}
        {step === 3 && (
          <div style={{ animation: 'fadeUp .4s ease' }}>
             
             {!activeCategory ? (
               <>
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                   <div>
                      <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 24, color: tc, fontWeight: 800, margin: '0 0 8px' }}>📄 Exact Dashboard Categories</h2>
                      <p style={{ color: sc, fontSize: 14, margin: 0, fontWeight: 600 }}>Explore identical categories presented on the Student Dashboard natively.</p>
                   </div>
                   <div style={{ color: '#3b82f6', fontSize: 14, fontWeight: 800, background: '#3b82f615', padding: '6px 14px', borderRadius: 20 }}>
                     {targetActivityIds.length} Selected
                   </div>
                 </div>

                 {/* Dashboard-style Search UI FOR CATEGORY FOLDERS */}
                 <div style={{ display:"flex",alignItems:"center",gap:12,padding:"5px 18px",borderRadius:22,background:mainFocused?("rgba(255,255,255,.09)"):cb,border:`2px solid ${mainFocused?C:brd}`,boxShadow:mainFocused?`0 0 0 4px ${C}1a,0 8px 32px rgba(0,0,0,.09)`:"0 2px 12px rgba(0,0,0,.06)",transition:"all .3s",marginBottom:24 }}>
                   <span style={{ fontSize:22,filter:mainFocused?`drop-shadow(0 0 8px ${C})`:"none",transition:"filter .3s",flexShrink:0 }}>🔍</span>
                   <input type="text" placeholder="Search for categories (e.g., Math, Reading)..." value={actSearch} onChange={e=>setActSearch(e.target.value)} onFocus={()=>setMainFocused(true)} onBlur={()=>setMainFocused(false)}
                     style={{ flex:1,border:"none",background:"transparent",outline:"none",fontSize:15,fontWeight:600,color:tc,fontFamily:"'Nunito',sans-serif",padding:"12px 0" }} />
                   {actSearch && <button onClick={()=>setActSearch("")} style={{ background:"none",border:"none",cursor:"pointer",fontSize:18,color:sc,padding:0,flexShrink:0 }}>✕</button>}
                 </div>

                 {/* FOLDER / CATEGORY VIEW */}
                 <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:24, maxHeight: 500, overflowY: 'auto', paddingRight: 8 }}>
                    {filteredCategories.map((cat, idx) => (
                      <div key={cat.id} className="cat-card" onClick={() => { setActiveCategory(cat); resetFilters(); }}
                        style={{ 
                          background: "linear-gradient(145deg, rgba(255,255,255,.04), rgba(255,255,255,.01))",
                          borderRadius:24, border: `1px solid rgba(255,255,255,.06)`, padding:"26px",
                          boxShadow: "0 10px 30px rgba(0,0,0,.2)", position:"relative", overflow:"hidden",
                          animation:`cardIn .5s cubic-bezier(0.4, 0, 0.2, 1) ${idx*.04}s both`
                        }}>
                        
                        <div style={{ position:"absolute", top:-20, right:-20, fontSize:120, opacity:0.04, filter:"grayscale(100%) blur(4px)", transform:"rotate(15deg)", pointerEvents:"none" }}>
                          {cat.icon}
                        </div>

                        <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:16, position:"relative", zIndex:1 }}>
                          <div style={{ width:54,height:54,borderRadius:18,background:`${cat.color}1e`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,boxShadow:`inset 0 2px 4px ${cat.color}40, 0 4px 12px ${cat.color}20`,border:`1px solid ${cat.color}33` }}>
                            {cat.icon}
                          </div>
                          <div style={{ flex:1 }}>
                            <h4 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:18,color:cat.color,margin:"0 0 4px",lineHeight:1.2 }}>{cat.title}</h4>
                            <div style={{ fontSize:10,color:"#94a3b8",fontWeight:800,letterSpacing:1,textTransform:"uppercase" }}>
                              ~ {(activities.filter(a => a.category === cat.id).length)} Activities
                            </div>
                          </div>
                        </div>

                        <p style={{ fontSize:13,color:"#cbd5e1",margin:"0 0 20px",lineHeight:1.5,fontFamily:"'Nunito',sans-serif",fontWeight:600 }}>{cat.desc}</p>
                        
                        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
                          <div style={{ display:"flex",gap:6 }}>
                            {cat.floats.map((f,i)=><span key={i} style={{width:26,height:26,borderRadius:13,background:"rgba(255,255,255,.08)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12}}>{f}</span>)}
                          </div>
                          <div style={{ background:cat.color,color:"#fff",padding:"6px 14px",borderRadius:50,fontSize:11,fontWeight:800,fontFamily:"'Nunito',sans-serif",display:"flex",alignItems:"center",gap:4 }}>
                            View Folder →
                          </div>
                        </div>
                      </div>
                    ))}
                 </div>
               </>
             ) : (
               <>
                 {/* INNER WORKSHEET VIEW FOR SPECIFIC FOLDER */}
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, background: `${activeCategory.color}15`, padding: '20px 24px', borderRadius: 24, border: `1px solid ${activeCategory.color}33` }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                     <button onClick={() => { setActiveCategory(null); resetFilters(); }} style={{ background: 'transparent', border: 'none', color: tc, fontSize: 32, cursor: 'pointer', transition: 'transform .2s' }} onMouseEnter={e=>e.currentTarget.style.transform='translateX(-4px)'} onMouseLeave={e=>e.currentTarget.style.transform='none'}>
                       ←
                     </button>
                     <div>
                       <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 28, color: activeCategory.color, margin: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
                         {activeCategory.icon} {activeCategory.title}
                       </h2>
                       <p style={{ color: sc, fontSize: 14, margin: '4px 0 0', fontWeight: 600 }}>Select multi-worksheets directly from this library trace.</p>
                     </div>
                   </div>
                   <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                     <div style={{ color: tc, fontSize: 14, fontWeight: 800, background: activeCategory.color, padding: '8px 16px', borderRadius: 20 }}>
                       {targetActivityIds.length} Selected
                     </div>
                     {targetActivityIds.length > 0 && (
                       <button onClick={() => setStep(4)} style={{ background: C, border: 'none', color: '#fff', fontSize: 14, fontWeight: 900, padding: '8px 20px', borderRadius: 20, cursor: 'pointer', boxShadow: `0 8px 24px ${C}66`, display: 'flex', alignItems: 'center', gap: 8, transition: 'all .2s' }}>
                         🚀 Assign Flow →
                       </button>
                     )}
                   </div>
                 </div>

                 {/* SEARCH BAR & FILTERS INJECTED INTO THE FOLDER LAYER */}
                 <div style={{ display:"flex",alignItems:"center",gap:12,padding:"5px 18px",borderRadius:22,background:mainFocused?("rgba(255,255,255,.09)"):cb,border:`2px solid ${mainFocused?C:brd}`,boxShadow:mainFocused?`0 0 0 4px ${C}1a,0 8px 32px rgba(0,0,0,.09)`:"0 2px 12px rgba(0,0,0,.06)",transition:"all .3s",marginBottom:14 }}>
                   <span style={{ fontSize:22,filter:mainFocused?`drop-shadow(0 0 8px ${C})`:"none",transition:"filter .3s",flexShrink:0 }}>🔍</span>
                   <input type="text" placeholder="Search specific worksheets by name..." value={actSearch} onChange={e=>setActSearch(e.target.value)} onFocus={()=>setMainFocused(true)} onBlur={()=>setMainFocused(false)}
                     style={{ flex:1,border:"none",background:"transparent",outline:"none",fontSize:15,fontWeight:600,color:tc,fontFamily:"'Nunito',sans-serif",padding:"12px 0" }} />
                   {actSearch && <button onClick={()=>setActSearch("")} style={{ background:"none",border:"none",cursor:"pointer",fontSize:18,color:sc,padding:0,flexShrink:0 }}>✕</button>}
                   
                   <button onClick={()=>setOpenFilters(p=>!p)} style={{ display:"flex",alignItems:"center",gap:6,padding:"9px 16px",borderRadius:13,border:`1.5px solid ${openFilters?C:brd}`,background:openFilters?C:cb,color:openFilters?"#fff":tc,fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"'Nunito',sans-serif",transition:"all .2s",flexShrink:0,whiteSpace:"nowrap" }}>
                     <span>⚙️</span><span>{openFilters?"Hide Options":"Filter Tools"}</span>
                   </button>
                 </div>

                 {/* FOLDER-SPECIFIC MATRIX FILTERS */}
                 {openFilters && (
                   <div style={{ display: 'flex', flexDirection: 'column', gap: 16, background:"rgba(255,255,255,.04)",border:`1px solid rgba(255,255,255,.08)`,borderRadius:20,padding:"20px 22px",marginBottom:22,animation:"filterDrop .22s ease" }}>
                     {/* Difficulty Level Row */}
                     <div style={{ display:"flex",gap:14,flexWrap:"wrap",alignItems:"center" }}>
                       <span style={{color:sc, fontWeight:800, fontSize:12, width:80, textTransform:'uppercase'}}>Difficulty:</span>
                       <div style={{ display:"flex",gap:10,flexWrap:"wrap",flex:1 }}>
                         {["All Levels", "beginner", "medium", "advanced"].map(lvl => (
                           <button key={lvl} onClick={() => setActLevelFilter(lvl)}
                             style={{ background: actLevelFilter===lvl?C:"rgba(0,0,0,.2)", color: actLevelFilter===lvl?"#fff":sc, border:`1px solid ${actLevelFilter===lvl?C:brd}`, padding:"6px 12px", borderRadius:12, fontSize:12, fontWeight:800, cursor:"pointer", transition:"all .2s", textTransform: 'capitalize' }}>
                             {lvl}
                           </button>
                         ))}
                       </div>
                     </div>

                     {/* Age Level Row */}
                     <div style={{ display:"flex",gap:14,flexWrap:"wrap",alignItems:"center" }}>
                       <span style={{color:sc, fontWeight:800, fontSize:12, width:80, textTransform:'uppercase'}}>Age Map:</span>
                       <div style={{ display:"flex",gap:10,flexWrap:"wrap",flex:1 }}>
                         {["All Ages", ...uniqueAges].map(age => (
                           <button key={age} onClick={() => setActAgeFilter(age)}
                             style={{ background: actAgeFilter===age?C:"rgba(0,0,0,.2)", color: actAgeFilter===age?"#fff":sc, border:`1px solid ${actAgeFilter===age?C:brd}`, padding:"6px 12px", borderRadius:12, fontSize:12, fontWeight:800, cursor:"pointer", transition:"all .2s" }}>
                             {age === 'All Ages' ? age : `Age ${age}`}
                           </button>
                         ))}
                       </div>
                     </div>
                   </div>
                 )}

                 {/* Worksheets specific to this category mapped as the student dashboard */}
                 <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)', gap: 20, maxHeight: 450, overflowY: 'auto', paddingRight: 8 }}>
                    {categoryWorksheets.length === 0 ? <p style={{color:sc, gridColumn:'1/-1'}}>No worksheets match these filter parameters.</p> : categoryWorksheets.map((w, idx) => {
                      const isSel = targetActivityIds.includes(w._id);
                      const cColor = activeCategory.color;
                      
                      return (
                        <div key={w._id} className={`act-card ${isSel ? 'selected' : ''}`} onClick={() => toggleActivity(w._id)}
                          style={{ padding: 24, borderRadius: 24, background: 'rgba(0,0,0,.2)', position: 'relative', display: 'flex', flexDirection: 'column' }}>
                          
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                            <div style={{ 
                              width:58,height:58,borderRadius:20,background:cColor+"1a",
                              display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,
                              boxShadow: `0 8px 16px ${cColor}20, inset 0 2px 4px rgba(255,255,255,.1)`,
                              border: `1px solid ${cColor}30`,
                              transition: "transform .4s"
                            }}>
                              {isSel ? '✅' : activeCategory.floats[idx % activeCategory.floats.length]}
                            </div>
                          </div>
                          
                          <h4 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:18,color:cColor,margin:"0 0 12px",lineHeight:1.3 }}>{w.title}</h4>
                          
                          <div style={{ display:"flex",gap:8,flexWrap:"wrap",marginBottom:16 }}>
                            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize:10,background:"rgba(255,255,255,.05)",color:"#e2e8f0",borderRadius:50,padding:"4px 12px",fontWeight:800, border: "1px solid rgba(255,255,255,.05)", textTransform: 'capitalize' }}>
                               <div style={{ width:8, height:8, borderRadius:4, background: w.difficultyLevel==='beginner' ? '#10b981' : w.difficultyLevel==='medium' ? '#f59e0b' : '#ef4444' }}/>
                               {w.difficultyLevel}
                            </span>
                            {w.ageGroup && <span style={{ fontSize:10,background:"rgba(255,255,255,.05)",color:"#e2e8f0",borderRadius:50,padding:"4px 12px",fontWeight:800, border: "1px solid rgba(255,255,255,.05)" }}>Age {w.ageGroup}</span>}
                          </div>

                          <p style={{ fontSize: 13, color: "rgba(255,255,255,.6)", margin: "0 0 22px", lineHeight: 1.6, flex: 1 }}>
                            {w.description || `Interactive ${w.category||'worksheet'} module tracking standard protocols.`}
                          </p>
                          
                          <div style={{
                            width:"100%",padding:"14px",borderRadius:16,border:"none",
                            background: isSel ? cColor : "rgba(255,255,255,.05)",
                            color: isSel ? "#fff" : cColor,
                            fontWeight:900,fontSize:14,
                            fontFamily:"'Plus Jakarta Sans',sans-serif",
                            boxShadow: isSel ? `0 12px 32px ${cColor}66` : "none",
                            display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center", gap: 8,
                            marginTop: "auto", transition: "all .3s"
                          }}>
                            {isSel ? 'Selected in Queue' : 'Select'}
                          </div>
                        </div>
                      )
                    })}
                 </div>
               </>
             )}
          </div>
        )}

        {/* ── STEP 4: REVIEW & CONFIRM ── */}
        {step === 4 && (
          <div style={{ animation: 'fadeUp .4s ease' }}>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 24, color: tc, fontWeight: 800, margin: '0 0 8px', textAlign: 'center' }}>Final Review</h2>
            <p style={{ color: sc, textAlign: 'center', marginBottom: 32 }}>Confirm the payload configurations before generating tasks.</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 32, marginBottom: 40 }}>
              <div style={{ background: 'rgba(99,102,241,.1)', border: `1px solid rgba(99,102,241,.3)`, borderRadius: 24, padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🧑‍🎓</div>
                <div style={{ color: '#a5b4fc', fontSize: 14, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1 }}>Receiving Students</div>
                <div style={{ color: tc, fontSize: 32, fontWeight: 900, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{targetStudentIds.length} Target(s)</div>
              </div>
              <div style={{ background: 'rgba(16,185,129,.1)', border: `1px solid rgba(16,185,129,.3)`, borderRadius: 24, padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📑</div>
                <div style={{ color: '#6ee7b7', fontSize: 14, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1 }}>Worksheets Generated</div>
                <div style={{ color: tc, fontSize: 32, fontWeight: 900, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{targetActivityIds.length} Task(s)</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
               <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: sc, marginBottom: 8, letterSpacing: 1 }}>DUE DATE (OPTIONAL)</label>
                  <input type="datetime-local" className="form-input" value={dueDate} onChange={e => setDueDate(e.target.value)} />
               </div>
               <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: sc, marginBottom: 8, letterSpacing: 1 }}>PRIORITY LEVEL</label>
                  <select className="form-input" value={priority} onChange={e => setPriority(e.target.value)} style={{ appearance:'none' }}>
                    <option value="normal" style={{color:'#000'}}>Normal Priority</option>
                    <option value="high" style={{color:'#000'}}>🔥 High (Urgent Review)</option>
                  </select>
               </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,.02)', border: `1px dashed ${brd}`, borderRadius: 16, padding: 24, textAlign: 'center' }}>
              <span style={{ color: '#f59e0b', fontSize: 14, fontWeight: 800 }}>⚠️ Mathematical Dispatch:</span>
              <span style={{ color: sc, fontSize: 14, marginLeft: 8 }}>{targetStudentIds.length} targets × {targetActivityIds.length} worksheets = <strong>{targetStudentIds.length * targetActivityIds.length} secure database row updates.</strong></span>
            </div>
          </div>
        )}

      </div>

      {/* FOOTER WIZARD CONTROLS */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 32 }}>
        
        {step > 1 && step !== 3 ? (
          <button className="btn-nav" onClick={() => setStep(s => s - 1)} style={{ background: 'rgba(255,255,255,.05)', color: tc, border: `1px solid ${brd}` }}>
            ← Back
          </button>
        ) : <div />}

        {step === 3 && (
           <div style={{ display: 'flex', gap: 16, width: '100%', justifyContent: 'space-between' }}>
             <button className="btn-nav" onClick={() => { if(activeCategory) { setActiveCategory(null); resetFilters(); } else { setStep(2); } }} style={{ background: 'rgba(255,255,255,.05)', color: tc, border: `1px solid ${brd}` }}>
               ← {activeCategory ? 'Back to Folders' : 'Back to Students'}
             </button>
             {targetActivityIds.length > 0 && targetStudentIds.length > 0 && (
               <button className="btn-nav" onClick={() => setStep(s => s + 1)} style={{ background: C, color: '#fff', boxShadow: '0 10px 20px rgba(99,102,241,.3)' }}>
                 Review Final Order →
               </button>
             )}
           </div>
        )}

        {step === 4 && (
          <div style={{ display: 'flex', gap: 16 }}>
             <button className="btn-nav" onClick={() => setStep(3)} style={{ background: 'rgba(255,255,255,.05)', color: tc, border: `1px solid ${brd}` }}>
               ← Back to Library
             </button>
             <button className="btn-nav" onClick={handleDispatch} disabled={assignMut.isPending} style={{ background: GRADIENT, color: '#fff', boxShadow: '0 15px 30px rgba(99,102,241,.4)', display: 'flex', alignItems: 'center', gap: 12 }}>
               {assignMut.isPending ? 'Committing to Memory Matrix...' : '🚀 Finalize & Blast Assignments'}
             </button>
          </div>
        )}
      </div>

    </div>
  );
}
