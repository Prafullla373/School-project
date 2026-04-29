import { useState } from 'react';

const WORKSHEET_TYPES = ['All', 'Worksheet', 'Game', 'Puzzle', 'Activity', 'Exercise'];
const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];
const AGE_GROUPS = ['All', '4–6', '7–9', '10–12', '13+'];
const COGNITIVE_SKILLS = ['All', 'Memory', 'Language', 'Reasoning', 'Motor', 'Visual', 'Attention', 'Social'];

const DEMO_ITEMS = [
  { id: 1, name: "Memory Card Match", type: "Game", level: "Beginner", ageGroup: "4–6", skill: "Memory", icon: "🃏", color: "#a855f7" },
  { id: 2, name: "Color Sorting Fun", type: "Activity", level: "Beginner", ageGroup: "4–6", skill: "Visual", icon: "🎨", color: "#ec4899" },
  { id: 3, name: "Word Puzzle Adventure", type: "Puzzle", level: "Intermediate", ageGroup: "7–9", skill: "Language", icon: "🔤", color: "#10b981" },
  { id: 4, name: "Number Counting", type: "Activity", level: "Beginner", ageGroup: "4–6", skill: "Reasoning", icon: "🔢", color: "#3b82f6" },
  { id: 5, name: "Motor Skills Tracing", type: "Worksheet", level: "Beginner", ageGroup: "4–6", skill: "Motor", icon: "✏️", color: "#f59e0b" },
  { id: 6, name: "Pattern Recognition", type: "Game", level: "Intermediate", ageGroup: "7–9", skill: "Reasoning", icon: "🧩", color: "#7c3aed" },
  { id: 7, name: "Story Comprehension", type: "Worksheet", level: "Advanced", ageGroup: "10–12", skill: "Language", icon: "📖", color: "#059669" },
  { id: 8, name: "Shape Builder", type: "Puzzle", level: "Intermediate", ageGroup: "7–9", skill: "Visual", icon: "🔷", color: "#0ea5e9" },
  { id: 9, name: "Attention Focus Game", type: "Game", level: "Advanced", ageGroup: "10–12", skill: "Attention", icon: "🎯", color: "#ef4444" },
  { id: 10, name: "Social Scenario Cards", type: "Activity", level: "Advanced", ageGroup: "13+", skill: "Social", icon: "🤝", color: "#d97706" },
  { id: 11, name: "Alphabet Tracing A-Z", type: "Worksheet", level: "Beginner", ageGroup: "4–6", skill: "Motor", icon: "📝", color: "#06b6d4" },
  { id: 12, name: "Logic Maze Runner", type: "Game", level: "Advanced", ageGroup: "13+", skill: "Reasoning", icon: "🧠", color: "#8b5cf6" },
];

function DropdownFilter({ label, icon, value, options, onChange, accentColor = "#667eea" }) {
  return (
    <div style={{ flex: "1 1 140px" }}>
      <label style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 6, fontSize: 11, fontWeight: 800, color: "#64748b", fontFamily: "'Nunito', sans-serif" }}>
        <span style={{ fontSize: 13 }}>{icon}</span> {label}
      </label>
      <select value={value} onChange={e => onChange(e.target.value)} style={{
        width: "100%", padding: "10px 12px", borderRadius: 10, border: "2px solid #e2e8f0", fontSize: 13, fontWeight: 700,
        outline: "none", background: "#f8faff", cursor: "pointer", appearance: "none", fontFamily: "'Nunito', sans-serif",
        color: value === "All" ? "#94a3b8" : "#1e293b", transition: "all .2s",
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='%2364748b' d='M6 8L0 0h12z'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center",
      }}
        onFocus={e => { e.target.style.borderColor = accentColor; e.target.style.boxShadow = `0 0 0 3px ${accentColor}22`; }}
        onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.boxShadow = "none"; }}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

export default function ActivitySearch({ onSelectActivity, accentColor = "#667eea" }) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");
  const [level, setLevel] = useState("All");
  const [ageGroup, setAgeGroup] = useState("All");
  const [skill, setSkill] = useState("All");

  const hasFilters = search || type !== "All" || level !== "All" || ageGroup !== "All" || skill !== "All";

  const resetFilters = () => { setSearch(""); setType("All"); setLevel("All"); setAgeGroup("All"); setSkill("All"); };

  const filtered = DEMO_ITEMS.filter(item => {
    if (search) {
      const q = search.toLowerCase();
      if (!item.name.toLowerCase().includes(q) && !item.skill.toLowerCase().includes(q) && !item.type.toLowerCase().includes(q)) return false;
    }
    if (type !== "All" && item.type !== type) return false;
    if (level !== "All" && item.level !== level) return false;
    if (ageGroup !== "All" && item.ageGroup !== ageGroup) return false;
    if (skill !== "All" && item.skill !== skill) return false;
    return true;
  });

  return (
    <div style={{ fontFamily: "'Nunito', sans-serif" }}>
      {/* Search bar */}
      <div style={{ position: "relative", marginBottom: 16 }}>
        <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 18 }}>🔍</span>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by worksheet name, activity keyword, or skill type..."
          style={{
            width: "100%", padding: "14px 14px 14px 44px", borderRadius: 14, border: "2px solid #e2e8f0",
            fontSize: 14, fontWeight: 600, outline: "none", background: "#f8faff", fontFamily: "'Nunito', sans-serif",
            transition: "all .25s", color: "#1e293b", boxSizing: "border-box",
          }}
          onFocus={e => { e.target.style.borderColor = accentColor; e.target.style.boxShadow = `0 0 0 4px ${accentColor}22`; }}
          onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.boxShadow = "none"; }}
        />
      </div>

      {/* Filter row */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16, alignItems: "flex-end" }}>
        <DropdownFilter label="Worksheet Type" icon="📄" value={type} options={WORKSHEET_TYPES} onChange={setType} accentColor={accentColor} />
        <DropdownFilter label="Level" icon="📊" value={level} options={LEVELS} onChange={setLevel} accentColor={accentColor} />
        <DropdownFilter label="Age Group" icon="👶" value={ageGroup} options={AGE_GROUPS} onChange={setAgeGroup} accentColor={accentColor} />
        <DropdownFilter label="Cognitive Ability" icon="🧠" value={skill} options={COGNITIVE_SKILLS} onChange={setSkill} accentColor={accentColor} />

        {hasFilters && (
          <button onClick={resetFilters} style={{
            padding: "10px 18px", borderRadius: 10, border: "2px solid #ef4444", background: "rgba(239,68,68,.08)",
            color: "#ef4444", fontWeight: 800, fontSize: 12, cursor: "pointer", fontFamily: "'Nunito', sans-serif",
            transition: "all .2s", whiteSpace: "nowrap", height: 42,
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "#ef4444"; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(239,68,68,.08)"; e.currentTarget.style.color = "#ef4444"; }}>
            ✕ Reset Filters
          </button>
        )}
      </div>

      {/* Results count */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <span style={{ fontSize: 13, fontWeight: 800, color: "#475569" }}>
          {filtered.length} {filtered.length === 1 ? "result" : "results"} found
        </span>
        {hasFilters && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {[search && `"${search}"`, type !== "All" && type, level !== "All" && level, ageGroup !== "All" && ageGroup, skill !== "All" && skill]
              .filter(Boolean)
              .map((tag, i) => (
                <span key={i} style={{ fontSize: 11, background: accentColor + "15", color: accentColor, borderRadius: 8, padding: "3px 10px", fontWeight: 800 }}>{tag}</span>
              ))}
          </div>
        )}
      </div>

      {/* Results grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
        {filtered.map((item, i) => (
          <div key={item.id}
            onClick={() => onSelectActivity?.(item)}
            style={{
              background: "#fff", border: "1px solid #f1f5f9", borderRadius: 18, padding: "18px",
              display: "flex", alignItems: "flex-start", gap: 14, cursor: "pointer", transition: "all .25s",
              animation: `fadeInUp .35s ease ${i * .04}s both`,
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 12px 32px ${item.color}22`; e.currentTarget.style.borderColor = item.color + "44"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.borderColor = "#f1f5f9"; }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: item.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{item.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#1e293b", marginBottom: 6 }}>{item.name}</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <span style={{ fontSize: 10, background: "#f1f5f9", borderRadius: 6, padding: "2px 8px", fontWeight: 700, color: "#64748b" }}>{item.type}</span>
                <span style={{ fontSize: 10, background: item.color + "15", borderRadius: 6, padding: "2px 8px", fontWeight: 700, color: item.color }}>{item.level}</span>
                <span style={{ fontSize: 10, background: "#f0fdf4", borderRadius: 6, padding: "2px 8px", fontWeight: 700, color: "#059669" }}>{item.ageGroup}</span>
                <span style={{ fontSize: 10, background: "#eff6ff", borderRadius: 6, padding: "2px 8px", fontWeight: 700, color: "#3b82f6" }}>{item.skill}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "48px 20px", color: "#94a3b8" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
          <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>No activities found</div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>Try adjusting your search or filters</div>
        </div>
      )}
    </div>
  );
}
