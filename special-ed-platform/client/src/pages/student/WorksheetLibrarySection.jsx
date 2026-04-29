import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getWorksheetLibrary, submitWorksheet, getGamification } from '../../services/studentService';
import { AnimatedDropdown } from '../../components/dashboard/DashboardShared.jsx';
import ActivityEngine from '../../components/activities/ActivityEngine.jsx';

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
    desc: `Explore worksheets and activities in ${categoryId}.`,
    icon: icons[hash % icons.length],
    color: pColors[hash % pColors.length],
    floats: [icons[(hash+1) % icons.length], icons[(hash+2) % icons.length], icons[(hash+3) % icons.length]]
  };
};


export default function WorksheetLibrarySection({ cfg, darkMode, user }) {
  const qc = useQueryClient();
  const { data: libRes, isLoading } = useQuery({ refetchInterval: 1000,  queryKey: ['worksheetLibrary'], queryFn: getWorksheetLibrary });
  const library = libRes?.data?.library || [];
  const { data: gamRes } = useQuery({ refetchInterval: 1000,  queryKey: ['gamification'], queryFn: getGamification });
  const studentTotalStars = gamRes?.data?.totalStars ?? 0;
  
  // Per user request, temporarily unlock all levels from start
  // const unlockedLevels = libRes?.unlockedLevels || ['beginner'];
  const unlockedLevels = ['beginner', 'medium', 'advanced'];

  const [activeCategory, setActiveCategory] = useState(null);
  const [activeWorksheet, setActiveWorksheet] = useState(null);
  const [activityEngineActive, setActivityEngineActive] = useState(false);
  const [hov, setHov] = useState(null);
  const [clk, setClk] = useState(null);
  
  // Search & Filter state
  const [q, setQ] = useState("");
  const [mainQ, setMainQ] = useState("");
  const [mainFilter, setMainFilter] = useState("All Modules");
  const [openMainFilters, setOpenMainFilters] = useState(false);
  const [mainFocused, setMainFocused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [openFilters, setOpenFilters] = useState(false);
  const [level, setLevel] = useState("All Levels");
  const [sort, setSort] = useState("Recommended");

  // Game state
  const [hintsUsed, setHintsUsed] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [accuracy, setAccuracy] = useState(100);
  const [submitting, setSubmitting] = useState(false);

  const D = darkMode;
  const C = cfg.color;
  const tc = D ? "#fff" : "#1e293b";
  const sc = D ? "rgba(255,255,255,.5)" : "#64748b";
  const cb = D ? "rgba(255,255,255,.05)" : "#fff";
  const brd = D ? "rgba(255,255,255,.1)" : "#e2e8f0";

  if (isLoading) return <div style={{ textAlign: "center", padding: "60px", color: tc }}>Loading worksheets...</div>;

  const handleStart = (w, e) => {
    e.stopPropagation();
    setActiveWorksheet({ ...w, type: 'library' });
    setActivityEngineActive(true);
  };

  /* ── ActivityEngine completion handler ── */
  const handleActivityComplete = async (resultData) => {
    if (!activeWorksheet) return;
    setSubmitting(true);
    try {
      await submitWorksheet(activeWorksheet._id, {
        accuracy: resultData.accuracy,
        timeTaken: resultData.timeTaken,
        completionRate: resultData.completionRate || 100,
        hintsUsed: 0,
        isFastCompletion: resultData.timeTaken < 60,
        difficultyLevel: resultData.difficultyLevel || activeWorksheet.difficultyLevel,
        cognitiveSkillPracticed: resultData.cognitiveSkillPracticed || activeWorksheet.category
      });
      qc.invalidateQueries({ queryKey: ['gamification'] });
      qc.invalidateQueries({ queryKey: ['worksheetLibrary'] });
      qc.invalidateQueries({ queryKey: ['myProgress'] });
      qc.invalidateQueries({ queryKey: ['streakCalendar'] });
      qc.invalidateQueries({ queryKey: ['studentDashboard'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['assignedWorksheets'] });
      qc.invalidateQueries({ queryKey: ['assignedActivities'] });
      qc.invalidateQueries({ queryKey: ['inProgress'] });
      qc.invalidateQueries({ queryKey: ['myBadges'] });
    } catch (err) {
      console.error(err);
    }
    setSubmitting(false);
  };

  const handleActivityClose = () => {
    setActivityEngineActive(false);
    setActiveWorksheet(null);
  };

  /* ── 1. ACTIVITY ENGINE (Fullscreen Game) ── */
  if (activeWorksheet && activityEngineActive) {
    // Find the UI category for this worksheet to get icon and color
    const catUI = getCategoryUI(activeWorksheet.category);
    const activityData = {
      title: activeWorksheet.title,
      category: activeWorksheet.category || '',
      skill: activeWorksheet.category || 'General',
      level: activeWorksheet.difficultyLevel || activeWorksheet._tier || 'beginner',
      difficultyLevel: activeWorksheet.difficultyLevel || activeWorksheet._tier || 'beginner',
      icon: catUI?.icon || '🎮',
      color: catUI?.color || '#7c3aed',
      type: activeWorksheet.category || 'cognitive',
    };
    return (
      <ActivityEngine
        activity={activityData}
        studentName={user?.firstName || user?.name?.split(' ')[0] || 'Student'}
        totalStars={studentTotalStars}
        onComplete={handleActivityComplete}
        onClose={handleActivityClose}
        darkMode={darkMode}
      />
    );
  }

  /* ── 2. SUB-CATEGORIES VIEW (Tiers & Search) ── */
  if (activeCategory) {
    const catUI = getCategoryUI(activeCategory);
    const catData = library.find(l => l.categoryName === activeCategory);
    
    // Merge all worksheets for this category into a single array
    const allCatSheets = [
      ...(catData?.beginner || []).map(s => ({...s, _tier: 'beginner'})),
      ...(catData?.medium || []).map(s => ({...s, _tier: 'medium'})),
      ...(catData?.advanced || []).map(s => ({...s, _tier: 'advanced'}))
    ];

    // Apply Filters & Search
    let filteredSheets = allCatSheets;
    if (q.trim()) {
      const query = q.toLowerCase();
      filteredSheets = filteredSheets.filter(s => s.title.toLowerCase().includes(query));
    }
    if (level !== "All Levels") {
      filteredSheets = filteredSheets.filter(s => s._tier === level.toLowerCase());
    }

    // Apply Sorting
    if (sort === "Newest") filteredSheets.reverse();
    if (sort === "Difficulty") {
      const diffMap = { beginner: 1, medium: 2, advanced: 3 };
      filteredSheets.sort((a,b) => diffMap[a._tier] - diffMap[b._tier]);
    }
    if (sort === "Popularity") {
      // Mock popularity sorting by plays (since backend plays might be flat or random)
      filteredSheets.sort((a,b) => (b.plays || 0) - (a.plays || 0));
    }

    // The active Filters bubble count
    const activeCt = [level !== "All Levels", sort !== "Recommended"].filter(Boolean).length;
    const LEVELS = ["All Levels", "Beginner", "Medium", "Advanced"];
    const SORTS = ["Recommended", "Popularity", "Difficulty", "Newest"];

    const sortBtn = o => ({
      padding:"8px 14px", borderRadius:11, fontSize:12, fontWeight:800,
      cursor:"pointer", fontFamily:"'Nunito',sans-serif", transition:"all .2s",
      border:`1.5px solid ${sort===o?C+"88":brd}`, background: sort===o ? C : cb, color: sort===o ? "#fff" : tc,
    });

    return (
      <div style={{ animation: "cardIn .4s ease" }}>
        
        {/* Header Back Button */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
          <button onClick={() => { setActiveCategory(null); setQ(""); setLevel("All Levels"); setSort("Recommended"); }} style={{ background: D?"rgba(255,255,255,.05)":"#fff", border: `1.5px solid ${brd}`, borderRadius: 12, padding: "10px 16px", color: tc, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all .2s", fontFamily: "'Nunito',sans-serif" }}
            onMouseEnter={e => { e.currentTarget.style.background = catUI.color+"15"; e.currentTarget.style.borderColor = catUI.color+"40"; e.currentTarget.style.color = catUI.color; }}
            onMouseLeave={e => { e.currentTarget.style.background = D?"rgba(255,255,255,.05)":"#fff"; e.currentTarget.style.borderColor = brd; e.currentTarget.style.color = tc; }}>
            <span style={{ fontSize: 16 }}>←</span> Back to Categories
          </button>
          
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 14, background: catUI.color+"20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{catUI.icon}</div>
            <div>
              <h2 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 22, color: catUI.color, margin: 0, lineHeight: 1.1 }}>{catUI.title} Worksheets</h2>
              <div style={{ fontSize: 13, color: sc, fontWeight: 600, fontFamily: "'Nunito',sans-serif" }}>Complete lower tiers to unlock advanced worksheets!</div>
            </div>
          </div>
        </div>

        {/* ── Dashboard-style Search UI ── */}
        <div style={{ display:"flex",alignItems:"center",gap:12,padding:"5px 18px",borderRadius:22,background:focused?(D?"rgba(255,255,255,.09)":"#fff"):cb,border:`2px solid ${focused?C:brd}`,boxShadow:focused?`0 0 0 4px ${C}1a,0 8px 32px rgba(0,0,0,.09)`:"0 2px 12px rgba(0,0,0,.06)",transition:"all .3s",marginBottom:14 }}>
          <span style={{ fontSize:22,filter:focused?`drop-shadow(0 0 8px ${C})`:"none",transition:"filter .3s",flexShrink:0 }}>🔍</span>
          <input type="text" placeholder="Search worksheets by name..." value={q} onChange={e=>setQ(e.target.value)} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
            style={{ flex:1,border:"none",background:"transparent",outline:"none",fontSize:15,fontWeight:600,color:tc,fontFamily:"'Nunito',sans-serif",padding:"12px 0" }} />
          {q && <button onClick={()=>setQ("")} style={{ background:"none",border:"none",cursor:"pointer",fontSize:18,color:sc,padding:0,flexShrink:0 }}>✕</button>}
          
          <button onClick={()=>setOpenFilters(p=>!p)} style={{ display:"flex",alignItems:"center",gap:6,padding:"9px 16px",borderRadius:13,border:`1.5px solid ${openFilters?C:brd}`,background:openFilters?C:cb,color:openFilters?"#fff":tc,fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"'Nunito',sans-serif",transition:"all .2s",flexShrink:0,whiteSpace:"nowrap" }}>
            <span>⚙️</span><span>{openFilters?"Hide":"Filters"}</span>
            {activeCt>0 && <span style={{ background:openFilters?"rgba(255,255,255,.3)":C,color:"#fff",borderRadius:50,padding:"1px 7px",fontSize:10,fontWeight:900 }}>{activeCt}</span>}
          </button>
        </div>

        {/* ── Dashboard-style Level Pills ── */}
        <div style={{ display:"flex",gap:7,marginTop:-4,marginBottom:20,flexWrap:"wrap",alignItems:"center",paddingLeft:10 }}>
          <div style={{ display:"flex", gap:8, flexShrink:0, marginRight:12 }}>
            {["Beginner", "Medium", "Advanced"].map(lvl => (
              <button key={lvl} onClick={() => unlockedLevels.includes(lvl.toLowerCase()) && setLevel(lvl)} style={{
                padding: "6px 14px", borderRadius: 50, fontSize: 11, fontWeight: 800, cursor: unlockedLevels.includes(lvl.toLowerCase()) ? "pointer" : "not-allowed",
                border: `1.5px solid ${level===lvl ? C : (D?"rgba(255,255,255,.1)":"#e2e8f0")}`,
                background: level===lvl ? C : (D?"rgba(255,255,255,.03)":"#f8fafc"),
                color: !unlockedLevels.includes(lvl.toLowerCase()) ? (D?"rgba(255,255,255,.2)":"#cbd5e1") : (level===lvl ? "#fff" : tc),
                display: "flex", alignItems: "center", gap: 5, transition: "all .2s"
              }}>
                {!unlockedLevels.includes(lvl.toLowerCase()) && <span>🔒</span>} {lvl}
              </button>
            ))}
          </div>
          {[level!=="All Levels"&&level, sort!=="Recommended"&&sort].filter(Boolean).map((chip,i)=>(
            <div key={i} style={{ background:C+"1e",border:`1px solid ${C}44`,borderRadius:50,padding:"4px 11px",fontSize:11,fontWeight:800,color:C }}>✓ {chip}</div>
          ))}
          {activeCt>0 && <button onClick={()=>{setLevel("All Levels");setSort("Recommended");}} style={{ marginLeft:"auto",padding:"5px 14px",borderRadius:50,border:"none",background:"rgba(239,68,68,.12)",color:"#ef4444",fontSize:11,fontWeight:800,cursor:"pointer",fontFamily:"'Nunito',sans-serif",display:"flex",alignItems:"center",gap:5 }}>↺ Reset Filters</button>}
        </div>

        {openFilters && (
          <div style={{ background:D?"rgba(255,255,255,.04)":"#f8fafc",border:`1px solid ${D?"rgba(255,255,255,.08)":"#f1f5f9"}`,borderRadius:20,padding:"20px 22px",marginBottom:22,animation:"filterDrop .22s ease" }}>
            <div style={{ display:"flex",gap:14,flexWrap:"wrap",alignItems:"flex-start" }}>
              <div style={{ display:"flex",gap:10,flexWrap:"wrap",flex:1 }}>
                <div>
                  <div style={{ fontSize:9,fontWeight:800,color:sc,letterSpacing:1,marginBottom:6 }}>DIFFICULTY</div>
                  <AnimatedDropdown options={LEVELS} value={level} onChange={setLevel} defaultVal="All Levels" cfg={cfg} darkMode={darkMode} />
                </div>
              </div>
              <div style={{ width:1,minHeight:56,background:brd,alignSelf:"stretch",flexShrink:0 }}/>
              <div>
                <div style={{ fontSize:9,fontWeight:800,color:sc,letterSpacing:1,marginBottom:6 }}>SORT BY</div>
                <div style={{ display:"flex",gap:6,flexWrap:"wrap" }}>{SORTS.map(o=><button key={o} onClick={()=>setSort(o)} style={sortBtn(o)}>{o}</button>)}</div>
              </div>
            </div>
          </div>
        )}

        <div style={{ background: D ? "rgba(255,255,255,.02)" : "#f8fafc", padding: "20px", borderRadius: 24, border: `1px solid ${brd}` }}>
          {filteredSheets.length === 0 ? <div style={{ fontSize: 13, color: sc, padding: 12 }}>No worksheets found.</div> : (
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(228px,1fr))",gap:18 }}>
              {filteredSheets.map((w, idx) => {
                const isUnlocked = unlockedLevels.includes(w._tier);
                
                // Generate a unique but stable color & icon for each card based on title string
                const tHash = w.title.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
                const pColors = ['#ec4899', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#14b8a6', '#f43f5e', '#a855f7'];
                const cColor = pColors[tHash % pColors.length];
                
                // Map worksheet title keywords to specific relevant emojis
                const tLower = w.title.toLowerCase();
                let wEmojis = catUI.floats || ['✨', '🌟', '🎯'];
                if (tLower.includes('animal') || tLower.includes('dog') || tLower.includes('cat')) wEmojis = ['🐕', '🐈', '🐇', '🐘'];
                else if (tLower.includes('color') || tLower.includes('colour') || tLower.includes('paint')) wEmojis = ['🖍️', '🎨', '🖌️', '🌈'];
                else if (tLower.includes('math') || tLower.includes('add') || tLower.includes('count') || tLower.includes('number')) wEmojis = ['🔢', '➕', '➖', '🧮'];
                else if (tLower.includes('read') || tLower.includes('word') || tLower.includes('letter') || tLower.includes('trace') || tLower.includes('alphabet')) wEmojis = ['📚', '🅰️', '✏️', '📖'];
                else if (tLower.includes('shape') || tLower.includes('circle') || tLower.includes('square')) wEmojis = ['🔺', '🟦', '🟡', '🔶'];
                else if (tLower.includes('time') || tLower.includes('clock') || tLower.includes('hour')) wEmojis = ['⏰', '⏳', '⌚', '📅'];
                else if (tLower.includes('match') || tLower.includes('sort') || tLower.includes('puzzle') || tLower.includes('memory') || tLower.includes('missing')) wEmojis = ['🧩', '🔍', '🔄', '🃏'];
                else if (tLower.includes('flower') || tLower.includes('plant') || tLower.includes('nature') || tLower.includes('tree')) wEmojis = ['🌸', '🌿', '🌻', '🍃'];
                else if (tLower.includes('emotion') || tLower.includes('feel') || tLower.includes('social')) wEmojis = ['😊', '🤔', '💙', '🎭'];
                else if (tLower.includes('food') || tLower.includes('fruit') || tLower.includes('apple')) wEmojis = ['🍎', '🍌', '🍕', '🍓'];
                
                const cIcon = wEmojis[tHash % wEmojis.length];

                return (
                  <div key={w._id} onMouseEnter={() => isUnlocked && setHov(w._id)} onMouseLeave={() => setHov(null)}
                    style={{ 
                      background: hov===w._id ? (D?"#1e1b2e":"#282236") : (D?"#161320":"#1b1525"),
                      borderRadius:24,
                      border: `1.5px solid ${hov === w._id ? "transparent" : (D ? "#ffffff08" : "#ffffff05")}`,
                      padding:"22px",
                      cursor:isUnlocked?"pointer":"not-allowed",
                      transition:"all .4s cubic-bezier(0.4, 0, 0.2, 1)",
                      transform:hov===w._id?"translateY(-8px) scale(1.025)":"none",
                      boxShadow:hov===w._id?`0 24px 48px ${cColor}33, 0 8px 16px rgba(0,0,0,.4)`:"0 4px 16px rgba(0,0,0,.2)",
                      position:"relative",
                      overflow:"hidden",
                      animation:`cardIn .5s cubic-bezier(0.4, 0, 0.2, 1) ${idx*.03}s both`, 
                      display: "flex", 
                      flexDirection: "column",
                      zIndex: hov===w._id?10:1
                    }}>
                    
                    {/* Animated Neon Border & Spotlight Glow on Hover */}
                    {hov === w._id && (
                      <>
                        <div style={{ position: "absolute", inset: -2, background: `linear-gradient(135deg, ${cColor}, transparent, ${cColor})`, zIndex: -2, borderRadius: 26, animation: "borderGlow 3s linear infinite" }} />
                        <div style={{ position: "absolute", inset: 0, background: D?"#1e1b2e":"#282236", zIndex: -1, borderRadius: 24 }} />
                        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 250, height: 250, background: cColor, filter: "blur(120px)", opacity: 0.2, pointerEvents: "none", borderRadius: "50%", animation: "pulse 2.5s ease-in-out infinite alternate", zIndex: 0 }} />
                        
                        {/* Shimmer line sweeping across */}
                        <div style={{ position: "absolute", top: 0, left: "-100%", width: "50%", height: "100%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)", transform: "skewX(-20deg)", animation: "shimmer 2s infinite", zIndex: 1, pointerEvents: "none" }} />
                      </>
                    )}

                    {/* Unique Floating Background Emojis specific to this Worksheet */}
                    {wEmojis.slice(0, 3).map((f, i) => (
                      <div key={i} style={{
                        position: "absolute", fontSize: 20 + i*4, right: `${10 + i*15}%`, top: `${15 + i*20}%`,
                        opacity: hov===w._id ? 0.3 : 0.05, transform: hov===w._id ? `translateY(-${10+i*5}px) rotate(${15+i*10}deg)` : "none",
                        transition: "all .5s cubic-bezier(0.4, 0, 0.2, 1)", pointerEvents: "none", zIndex: 1
                      }}>{f}</div>
                    ))}
                    
                    <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", flex: 1 }}>
                    {/* Top Row: Icon + AI Pick */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                      <div style={{ 
                        width:58,height:58,borderRadius:20,background:cColor+"1a",
                        display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,
                        transition:"all .4s cubic-bezier(0.4, 0, 0.2, 1)",
                        transform:hov===w._id?"scale(1.15) rotate(-8deg)":"none",
                        boxShadow:hov===w._id?`0 8px 16px ${cColor}40, inset 0 2px 4px rgba(255,255,255,.2)`:"none",
                        border: `1px solid ${cColor}30`
                      }}>
                        {cIcon}
                      </div>

                      {/* Randomly apply AI pick to ~30% of sheets just for the visual popup mockup */}
                      {(tHash % 3 === 0) && (
                        <div style={{ background: "linear-gradient(135deg, #fef08a, #f59e0b)", color: "#713f12", fontSize: 10, fontWeight: 900, padding: "5px 12px", borderRadius: 50, display: "flex", alignItems: "center", gap: 5, boxShadow: "0 4px 14px rgba(245,158,11,.4)", border: "1px solid #fde047", textTransform: "uppercase", letterSpacing: 0.5 }}>
                          <span>🤖</span> AI Pick
                        </div>
                      )}
                    </div>
                    
                    {/* Title */}
                    <h4 style={{ fontFamily:"'Fredoka One',cursive",fontSize:18,color:cColor,margin:"0 0 12px",lineHeight:1.3, transition: "color .3s" }}>{w.title}</h4>
                    
                    {/* Tags: Beginner | Age 4-6 */}
                    <div style={{ display:"flex",gap:8,flexWrap:"wrap",marginBottom:16 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize:10,background:"rgba(255,255,255,.05)",color:"#e2e8f0",borderRadius:50,padding:"4px 12px",fontWeight:800,fontFamily:"'Nunito',sans-serif",textTransform:"capitalize", border: "1px solid rgba(255,255,255,.05)" }}>
                        <div style={{ width:8, height:8, borderRadius:4, background: w._tier==='beginner' ? '#10b981' : w._tier==='medium' ? '#f59e0b' : '#ef4444', boxShadow: `0 0 8px ${w._tier==='beginner' ? '#10b981' : w._tier==='medium' ? '#f59e0b' : '#ef4444'}` }}/>
                        {w.difficultyLevel}
                      </span>
                      <span style={{ fontSize:10,background:"rgba(255,255,255,.05)",color:"#e2e8f0",borderRadius:50,padding:"4px 12px",fontWeight:800,fontFamily:"'Nunito',sans-serif", border: "1px solid rgba(255,255,255,.05)" }}>Age {w.ageGroup}</span>
                    </div>

                    {/* Stats Row */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, fontWeight: 800, color: "#94a3b8", marginBottom: 16 }}>
                      <div style={{ display: "flex", gap: 14 }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ color: cColor }}>▶</span> {w.plays || 0}</span>
                        <span style={{ display: "flex", alignItems: "center", gap: 5, color: "#fbbf24" }}>★ {(w.rating || 0).toFixed(1)}</span>
                      </div>
                      <span style={{ opacity: 0.5, textTransform: "uppercase", letterSpacing: 0.5, fontSize: 9 }}>{catUI.title.split(' ')[0]}</span>
                    </div>

                    {/* Description */}
                    <p style={{ fontSize: 13, color: "rgba(255,255,255,.6)", margin: "0 0 22px", lineHeight: 1.6, flex: 1, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {w.description || `Interactive learning worksheet focused on ${w.category.toLowerCase()} concepts and patterns.`}
                    </p>
                    
                    {/* Action Button */}
                    <button 
                      onClick={(e) => isUnlocked && handleStart(w, e)} 
                      onMouseDown={(e) => { e.stopPropagation(); setClk(w._id); }}
                      onMouseUp={(e) => { e.stopPropagation(); setClk(null); }}
                      onMouseLeave={() => setClk(null)}
                      disabled={!isUnlocked}
                      style={{ 
                        width:"100%",padding:"14px",borderRadius:16,border:"none",
                        background: isUnlocked ? (hov===w._id?cColor:"rgba(255,255,255,.05)") : "rgba(255,255,255,.02)",
                        color: isUnlocked ? (hov===w._id?"#fff":cColor) : "rgba(255,255,255,.2)",
                        fontWeight:900,fontSize:14,cursor:isUnlocked?"pointer":"not-allowed",
                        fontFamily:"'Fredoka One',cursive",
                        boxShadow:hov===w._id?`0 12px 32px ${cColor}66`:"none",
                        transition:"all .2s cubic-bezier(0.4, 0, 0.2, 1)",
                        transform: clk===w._id ? "scale(0.95)" : (hov===w._id?"scale(1.02)":"none"),
                        letterSpacing:.5,
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                        marginTop: "auto"
                      }}>
                      {isUnlocked ? <><span>▶</span> Start Activity</> : <><span>🔒</span> Locked</>}
                    </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ── 3. MAIN CATEGORIES VIEW (Original Design) ── */
  
  /* ── 3. MAIN CATEGORIES VIEW (Original Design) ── */
  
  // Apply Search to Main Categories
  let filteredMainCategories = library.map(cat => getCategoryUI(cat.categoryName));
  if (mainFilter !== "All Modules") {
    filteredMainCategories = filteredMainCategories.filter(c => {
      if (mainFilter === "Creative") return ["Colouring Section", "Shapes & Geometry"].includes(c.title);
      if (mainFilter === "Logic & Math") return ["Cognitive Skills", "Thinking Skills", "Number & Maths", "Time & Clock", "Counting & Odd One Out"].includes(c.title);
      if (mainFilter === "Reading & Writing") return ["Fine Motor Skills", "Phonics & Reading", "Vocabulary Building"].includes(c.title);
      if (mainFilter === "Sensory & Explorer") {
        const knownMain = ["Colouring Section", "Shapes & Geometry", "Cognitive Skills", "Thinking Skills", "Number & Maths", "Time & Clock", "Counting & Odd One Out", "Fine Motor Skills", "Phonics & Reading", "Vocabulary Building"];
        return !knownMain.includes(c.title);
      }
      return true;
    });
  }

  if (mainQ.trim()) {
    const query = mainQ.toLowerCase();
    filteredMainCategories = filteredMainCategories.filter(c => 
      c.title.toLowerCase().includes(query) || c.desc.toLowerCase().includes(query)
    );
  }

  const mActiveCt = (mainFilter !== "All Modules") ? 1 : 0;
  const MAIN_LEVELS = ["All Modules", "Creative", "Logic & Math", "Reading & Writing", "Sensory & Explorer"];

  return (
    <div style={{ animation: "cardIn .4s ease" }}>
      <div style={{ marginBottom: 24 }}>
        <h3 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 24, color: tc, margin: "0 0 8px" }}>📄 Worksheet Categories</h3>
        <p style={{ fontSize: 14, color: sc, fontWeight: 600, margin: 0, fontFamily: "'Nunito',sans-serif", marginBottom: 24 }}>
          Explore fun activities and worksheets tailored to specific learning skills!
        </p>
        
        {/* Dashboard-style Search UI */}
        <div style={{ display:"flex",alignItems:"center",gap:12,padding:"5px 18px",borderRadius:22,background:mainFocused?(D?"rgba(255,255,255,.09)":"#fff"):cb,border:`2px solid ${mainFocused?C:brd}`,boxShadow:mainFocused?`0 0 0 4px ${C}1a,0 8px 32px rgba(0,0,0,.09)`:"0 2px 12px rgba(0,0,0,.06)",transition:"all .3s",marginBottom:14 }}>
          <span style={{ fontSize:22,filter:mainFocused?`drop-shadow(0 0 8px ${C})`:"none",transition:"filter .3s",flexShrink:0 }}>🔍</span>
          <input type="text" placeholder="Search for categories (e.g., Math, Reading)..." value={mainQ} onChange={e=>setMainQ(e.target.value)} onFocus={()=>setMainFocused(true)} onBlur={()=>setMainFocused(false)}
            style={{ flex:1,border:"none",background:"transparent",outline:"none",fontSize:15,fontWeight:600,color:tc,fontFamily:"'Nunito',sans-serif",padding:"12px 0" }} />
          {mainQ && <button onClick={()=>setMainQ("")} style={{ background:"none",border:"none",cursor:"pointer",fontSize:18,color:sc,padding:0,flexShrink:0 }}>✕</button>}
          
          <button onClick={()=>setOpenMainFilters(p=>!p)} style={{ display:"flex",alignItems:"center",gap:6,padding:"9px 16px",borderRadius:13,border:`1.5px solid ${openMainFilters?C:brd}`,background:openMainFilters?C:cb,color:openMainFilters?"#fff":tc,fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"'Nunito',sans-serif",transition:"all .2s",flexShrink:0,whiteSpace:"nowrap" }}>
            <span>⚙️</span><span>{openMainFilters?"Hide":"Filters"}</span>
            {mActiveCt>0 && <span style={{ background:openMainFilters?"rgba(255,255,255,.3)":C,color:"#fff",borderRadius:50,padding:"1px 7px",fontSize:10,fontWeight:900 }}>{mActiveCt}</span>}
          </button>
        </div>

        {/* Dashboard-style Filter Pills */}
        {openMainFilters && (
          <div style={{ background:D?"rgba(255,255,255,.04)":"#f8fafc",border:`1px solid ${D?"rgba(255,255,255,.08)":"#f1f5f9"}`,borderRadius:20,padding:"20px 22px",marginBottom:22,animation:"filterDrop .22s ease" }}>
            <div style={{ display:"flex",gap:14,flexWrap:"wrap",alignItems:"flex-start" }}>
              <div style={{ display:"flex",gap:10,flexWrap:"wrap",flex:1 }}>
                <div>
                  <div style={{ fontSize:9,fontWeight:800,color:sc,letterSpacing:1,marginBottom:6 }}>CATEGORY GROUP</div>
                  <AnimatedDropdown options={MAIN_LEVELS} value={mainFilter} onChange={setMainFilter} defaultVal="All Modules" cfg={cfg} darkMode={darkMode} />
                </div>
              </div>
            </div>
            
            <div style={{ display:"flex",gap:7,marginTop:20,flexWrap:"wrap",alignItems:"center" }}>
              <div style={{ display:"flex", gap:8, flexShrink:0, marginRight:12 }}>
                {MAIN_LEVELS.filter(l=>l!=="All Modules").map(lvl => (
                  <button key={lvl} onClick={() => setMainFilter(lvl)} style={{
                    padding: "6px 14px", borderRadius: 50, fontSize: 11, fontWeight: 800, cursor: "pointer",
                    border: `1.5px solid ${mainFilter===lvl ? C : (D?"rgba(255,255,255,.1)":"#e2e8f0")}`,
                    background: mainFilter===lvl ? C : (D?"rgba(255,255,255,.03)":"#f8fafc"),
                    color: mainFilter===lvl ? "#fff" : tc,
                    display: "flex", alignItems: "center", gap: 5, transition: "all .2s"
                  }}>
                    {lvl}
                  </button>
                ))}
              </div>
              {mActiveCt>0 && <button onClick={()=>setMainFilter("All Modules")} style={{ marginLeft:"auto",padding:"5px 14px",borderRadius:50,border:"none",background:"rgba(239,68,68,.12)",color:"#ef4444",fontSize:11,fontWeight:800,cursor:"pointer",fontFamily:"'Nunito',sans-serif",display:"flex",alignItems:"center",gap:5 }}>↺ Reset Filters</button>}
            </div>
          </div>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 20 }}>
        {filteredMainCategories.length === 0 && (
          <div style={{ color: sc, padding: 20, fontSize: 14 }}>No categories match your search.</div>
        )}
        {filteredMainCategories.map((c, idx) => (
          <div key={c.id} onMouseEnter={() => setHov(c.id)} onMouseLeave={() => setHov(null)}
            style={{
              background: hov===c.id ? (D?"rgba(255,255,255,.06)":"#fff") : cb,
              borderRadius: 24, border: `2px solid ${hov===c.id ? c.color+"66" : brd}`,
              padding: "24px", cursor: "pointer", transition: "all .3s cubic-bezier(0.4, 0, 0.2, 1)",
              transform: hov===c.id ? "translateY(-6px) scale(1.02)" : "none",
              boxShadow: hov===c.id ? `0 20px 40px ${c.color}25` : "0 4px 12px rgba(0,0,0,.03)",
              position: "relative", overflow: "hidden", animation: `cardIn .4s ease ${idx*.08}s both`
            }}>
            
            {c.floats.map((f, i) => (
              <div key={i} style={{
                position: "absolute", fontSize: 20 + i*4, right: `${10 + i*15}%`, top: `${15 + i*20}%`,
                opacity: hov===c.id ? 0.4 : 0.1, transform: hov===c.id ? `translateY(-${10+i*5}px) rotate(${15+i*10}deg)` : "none",
                transition: "all .5s cubic-bezier(0.4, 0, 0.2, 1)", pointerEvents: "none"
              }}>{f}</div>
            ))}

            <div style={{ width: 64, height: 64, borderRadius: 20, background: c.color+"15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, marginBottom: 16, transition: "transform .4s", transform: hov===c.id ? "scale(1.15) rotate(-5deg)" : "none" }}>
              {c.icon}
            </div>
            
            <h4 style={{ fontFamily: "'Fredoka One',cursive", fontSize: 20, color: c.color, margin: "0 0 8px", lineHeight: 1.2 }}>{c.title}</h4>
            <p style={{ fontSize: 13, color: sc, margin: "0 0 20px", fontFamily: "'Nunito',sans-serif", lineHeight: 1.5 }}>{c.desc}</p>
            
            <button 
              onClick={() => setActiveCategory(c.id)} 
              onMouseDown={() => setClk(c.id)}
              onMouseUp={() => setClk(null)}
              onMouseLeave={() => setClk(null)}
              style={{
                width: "100%", padding: "14px", borderRadius: 16, border: "none",
                background: hov===c.id ? c.color : (D?c.color+"22":c.color+"15"),
                color: hov===c.id ? "#fff" : c.color, fontWeight: 900, fontSize: 15,
                cursor: "pointer", fontFamily: "'Fredoka One',cursive", 
                boxShadow: hov===c.id ? `0 8px 24px ${c.color}60` : "none",
                transition: "all .2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                transform: clk===c.id ? "scale(0.95)" : "none"
            }}>
              Explore <span style={{ transition: "transform .2s", transform: hov===c.id ? "translateX(4px)" : "none" }}>→</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
