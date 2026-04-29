import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useSchoolSettings } from '../../context/SchoolSettingsContext.jsx';
import ProfilePage from './ProfilePage.jsx';
import SettingsPage from './SettingsPage.jsx';
import { getAssignedActivities, getMyBadges } from '../../services/studentService';
import { getStudentNotifications, markNotificationRead as markStudentNotificationRead } from '../../services/studentDashboard.service';
import { getTeacherNotifications, markTeacherNotificationRead } from '../../services/teacherService';
import { getParentNotifications, markParentNotificationRead } from '../../services/parentService';
import FeedbackCard from './FeedbackCard';
/* ════════════════════════════════════════════════════════════════
   SHARED DASHBOARD UTILITIES & COMPONENTS
   Used by all 4 role dashboards (Student, Teacher, Admin, Parent)
════════════════════════════════════════════════════════════════ */

const GF = `@import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800;900&family=Sora:wght@400;600;700;800&display=swap');`;

export function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return { text:"Good Morning", icon:"🌅" };
  if (h < 17) return { text:"Good Afternoon", icon:"☀️" };
  return { text:"Good Evening", icon:"🌙" };
}

export function useStagger(count, delay = 120) {
  const [vis, setVis] = useState([]);
  useEffect(() => { Array.from({length:count}).forEach((_,i) => setTimeout(() => setVis(p=>[...p,i]), 300+i*delay)); }, []);
  return i => vis.includes(i);
}

/* ── Role config ── */
export const ROLE_CFG = {
  student:{fontHead:"'Fredoka One',cursive", 
    color:"#7c3aed",gradient:"linear-gradient(135deg,#7c3aed,#a855f7,#ec4899)",bg:"#0a0015",
    mascot:"🦄",floaters:["⭐","🌟","✨","💫","🎮","🧩","🎨","🏆","🎯","🌈"],
    welcomeMsg:n=>`Hey ${n}! Ready to learn something fun today? 🚀`,
    streak:0, activitiesToday:0,
    stats:[["⭐","0 Stars"],["🔥","0d Streak"],["🏆","0 Badges"]],
    navItems:[
      {i:"🏠",l:"Home",id:"home"},
      {i:"📊",l:"Dashboard",id:"dashboard"},
      {i:"🎮",l:"My Activities",id:"activities"},
      {i:"📄",l:"Worksheets",id:"worksheets"},
      {i:"🏆",l:"My Rewards",id:"rewards"},
      {i:"📈",l:"Progress",id:"progress"},
      {i:"💬",l:"Feedback",id:"feedback"},
      {i:"📢",l:"Announcements",id:"announcements"},
      {i:"🌟",l:"Share Story",id:"testimonial"},
      {i:"👤",l:"Profile",id:"profile"},
    ],
  },
  parent:{fontHead:"'Fredoka One',cursive", 
    color:"#0891b2",gradient:"linear-gradient(135deg,#164e63,#0891b2,#22d3ee)",bg:"#0a1929",
    mascot:"🏠",floaters:["📚","🎓","📊","🌟","💡","📈","🏅","✨"],
    welcomeMsg:n=>`Welcome back, ${n}! Here's how your child is doing 🎓`,
    streak:0, activitiesToday:0,
    stats:[["✅","0 Done"],["📈","0% Acc"],["🏅","0 Badges"]],
    navItems:[
      {i:"🏠",l:"Home",id:"home"},
      {i:"📈",l:"Child Performance",id:"performance"},
      {i:"💬",l:"Teacher Feedback",id:"feedback"},
      {i:"📨",l:"Messages",id:"messages"},
      {i:"📢",l:"Announcements",id:"announcements"},
      {i:"🌟",l:"Share Story",id:"testimonial"},
      {i:"👤",l:"Profile",id:"profile"},
    ],
  },
  teacher:{fontHead:"'Plus Jakarta Sans',sans-serif", 
    color:"#d97706",gradient:"linear-gradient(135deg,#d97706,#f59e0b,#fbbf24)",bg:"#0f0a00",
    mascot:"🦉",floaters:["📚","✏️","🏅","📋","🎯","📌","🔬","💡"],
    welcomeMsg:n=>`Welcome, ${n}. Manage and monitor student activities. 📚`,
    streak:0, activitiesToday:0,
    stats:[["👨🎓","0 Students"],["📋","0 Pending"],["📊","0% Avg"]],
    navItems:[
      {i:"🏠",l:"Home",id:"home"},
      {i:"📊",l:"Dashboard",id:"dashboard"},
      {i:"🎮",l:"My Activities",id:"activities"},
      {i:"📄",l:"Worksheets",id:"worksheets"},
      {i:"🤖",l:"AI Insights",id:"insights"},
      {i:"📅",l:"Planner",id:"planner"},
      {i:"🏆",l:"My Rewards",id:"rewards"},
      {i:"📈",l:"Progress",id:"progress"},
      {i:"📊",l:"Analytics",id:"analytics"},
      {i:"💬",l:"Feedback",id:"feedback"},
      {i:"📨",l:"Parent Msgs",id:"messages"},
      {i:"📢",l:"Announcements",id:"announcements"},
      {i:"🔔",l:"Notifications",id:"notifications"},
      {i:"🌟",l:"Share Story",id:"testimonial"},
      {i:"👤",l:"Profile",id:"profile"},
    ],
  },
  admin:{fontHead:"'Plus Jakarta Sans',sans-serif", 
    color:"#2563eb",gradient:"linear-gradient(135deg,#1e3a8a,#2563eb,#3b82f6)",bg:"#050c1a",
    mascot:"🛡️",floaters:["📊","🔔","⚙️","📋","🛡️","🔒","📈","💡"],
    welcomeMsg:n=>`Welcome, ${n}. System overview and management dashboard. 🛡️`,
    streak:0, activitiesToday:0,
    stats:[["👥","0 Users"],["⏳","0 Approvals"],["📈","99.8% Up"]],
    navItems:[
      {i:"🏠",l:"Home",id:"home"},
      {i:"📊",l:"Dashboard",id:"dashboard"},
      {i:"👥",l:"User Management",id:"users"},
      {i:"🎓",l:"Content Manager",id:"content"},
      {i:"🏫",l:"School Settings",id:"school"},
      {i:"📢",l:"Announcements",id:"announcements"},
      {i:"📈",l:"Analytics",id:"analytics"},
      {i:"⭐",l:"Testimonials",id:"testimonials"},
      {i:"👤",l:"Profile",id:"profile"},
    ],
  },
};

/* ── Activity data ── */
const ACTIVITIES = [
  // 1. Colouring Section
  {id:101, i:"🎨",title:"Colour by Numbers",   cat:"Colouring",level:"Beginner",    age:"4-6",  skill:"Visual",   plays:0, rating:0, color:"#ec4899",rec:true,pct:0, desc:"Fill numbered areas with the right colours."},
  {id:102, i:"🔺",title:"Colour by Shapes",    cat:"Colouring",level:"Beginner",    age:"4-6",  skill:"Reasoning",plays:0, rating:0, color:"#f43f5e",rec:false,pct:0,  desc:"Identify shapes and colour them correctly."},
  {id:103, i:"🖌️",title:"Free Colouring",      cat:"Colouring",level:"Beginner",    age:"4-6",  skill:"Creative", plays:0, rating:0, color:"#a855f7",rec:true,pct:0,  desc:"Colour freely with any colours. Express yourself!"},
  {id:104, i:"🖍️",title:"Big Bold Outlines",   cat:"Colouring",level:"Beginner",    age:"4-6",  skill:"Visual",   plays:0, rating:0, color:"#ec4899",rec:false,pct:0, desc:"Simple, large-outline colouring for beginners."},
  {id:105, i:"🐱",title:"Animal Colouring",    cat:"Colouring",level:"Beginner",    age:"4-6",  skill:"Visual",   plays:0, rating:0, color:"#ec4899",rec:false,pct:0, desc:"Colour your favourite animals!"},
  {id:106, i:"🅰️",title:"Colour by Letters",   cat:"Colouring",level:"Medium",      age:"7-9",  skill:"Visual",   plays:0, rating:0, color:"#ec4899",rec:true,pct:0,  desc:"Match letters to colours to complete the picture."},
  {id:107, i:"➕",title:"Addition Colouring",  cat:"Colouring",level:"Medium",      age:"7-9",  skill:"Math",     plays:0, rating:0, color:"#ec4899",rec:false,pct:0, desc:"Solve simple addition to find the right colour."},
  {id:108, i:"🪞",title:"Symmetry Colouring",  cat:"Colouring",level:"Medium",      age:"7-9",  skill:"Spatial",  plays:0, rating:0, color:"#ec4899",rec:false,pct:0, desc:"Complete the other half of the symmetric drawing."},
  {id:109, i:"💠",title:"Mosaic Colouring",    cat:"Colouring",level:"Advanced",    age:"10-12",skill:"Creative", plays:0, rating:0, color:"#ec4899",rec:false,pct:0, desc:"Create beautiful mosaic patterns with complex shapes."},
  {id:110, i:"🌀",title:"Mandala Art",         cat:"Colouring",level:"Advanced",    age:"10-12",skill:"Focus",    plays:0, rating:0, color:"#ec4899",rec:true,pct:0,  desc:"Focus and relax with intricate Mandala patterns."},

  // 2. Cognitive Skill Worksheets
  {id:201, i:"🃏",title:"Matching Objects",    cat:"Cognitive",level:"Beginner",    age:"4-6",  skill:"Memory",   plays:0, rating:0, color:"#7c3aed",rec:true,pct:0,  desc:"Match pairs of identical objects."},
  {id:202, i:"🔍",title:"Same or Different",   cat:"Cognitive",level:"Beginner",    age:"4-6",  skill:"Visual",   plays:0, rating:0, color:"#7c3aed",rec:false,pct:0, desc:"Identify if objects are exactly the same or different."},
  {id:203, i:"🎨",title:"Sort by Colour",      cat:"Cognitive",level:"Beginner",    age:"4-6",  skill:"Visual",   plays:0, rating:0, color:"#7c3aed",rec:false,pct:0, desc:"Group items into baskets of matching colours."},
  {id:204, i:"🔷",title:"Pattern Completion",  cat:"Cognitive",level:"Medium",      age:"7-9",  skill:"Reasoning",plays:0, rating:0, color:"#7c3aed",rec:true,pct:0,  desc:"Complete visual sequences by selecting the missing piece."},
  {id:205, i:"📐",title:"Sort by Size",        cat:"Cognitive",level:"Medium",      age:"7-9",  skill:"Visual",   plays:0, rating:0, color:"#7c3aed",rec:false,pct:0, desc:"Arrange objects from smallest to largest."},
  {id:206, i:"🚫",title:"Find the Odd One",    cat:"Cognitive",level:"Medium",      age:"7-9",  skill:"Logic",    plays:0, rating:0, color:"#7c3aed",rec:false,pct:0, desc:"Identify which object does not belong in the group."},
  {id:207, i:"📈",title:"Visual Sequence Logic",cat:"Cognitive",level:"Advanced",    age:"10-12",skill:"Logic",    plays:0, rating:0, color:"#7c3aed",rec:true,pct:0,  desc:"Solve multi-step visual logic puzzles."},
  {id:208, i:"🧩",title:"Matrix Reasoning",    cat:"Cognitive",level:"Advanced",    age:"10-12",skill:"Reasoning",plays:0, rating:0, color:"#7c3aed",rec:false,pct:0, desc:"Advanced matrix puzzles to test non-verbal reasoning."},

  // 3. Thinking and Reasoning
  {id:301, i:"🧩",title:"Simple Puzzles",      cat:"Thinking", level:"Beginner",    age:"4-6",  skill:"Spatial",  plays:0, rating:0, color:"#0ea5e9",rec:false,pct:0, desc:"3-4 piece puzzles for beginner spatial awareness."},
  {id:302, i:"❓",title:"What is Missing?",    cat:"Thinking", level:"Beginner",    age:"4-6",  skill:"Visual",   plays:0, rating:0, color:"#0ea5e9",rec:true,pct:0,  desc:"Look at a scene and spot the missing essential part."},
  {id:303, i:"📖",title:"Word Puzzles",        cat:"Thinking", level:"Medium",      age:"7-9",  skill:"Language", plays:0, rating:0, color:"#0ea5e9",rec:false,pct:0, desc:"Solve simple word-based logic challenges."},
  {id:304, i:"🖼️",title:"Story Sequencing",    cat:"Thinking", level:"Medium",      age:"7-9",  skill:"Comprehension",plays:0, rating:0, color:"#0ea5e9",rec:true,pct:0, desc:"Order 3 story panels in the correct sequence."},
  {id:305, i:"💡",title:"Logic Questions",     cat:"Thinking", level:"Advanced",    age:"10-12",skill:"Logic",    plays:0, rating:0, color:"#0ea5e9",rec:true,pct:0,  desc:"Challenging logical thinking cards with scenarios."},
  {id:306, i:"🔍",title:"Mystery Puzzles",     cat:"Thinking", level:"Advanced",    age:"10-12",skill:"Problem Solving",plays:0, rating:0, color:"#0ea5e9",rec:false,pct:0, desc:"Be a detective and solve the mini-mystery."},

  // 4. Writing and Tracing
  {id:401, i:"📏",title:"Straight Lines",      cat:"Writing/Typing",level:"Beginner",    age:"4-6",  skill:"Motor",    plays:0, rating:0, color:"#f59e0b",rec:true,pct:0,  desc:"Practice steady hands tracing straight lines."},
  {id:402, i:"➰",title:"Curved Lines",        cat:"Writing/Typing",level:"Beginner",    age:"4-6",  skill:"Motor",    plays:0, rating:0, color:"#f59e0b",rec:false,pct:0, desc:"Follow the curves to build fine motor control."},
  {id:403, i:"🅰️",title:"Alphabet Tracing",    cat:"Writing/Typing",level:"Beginner",    age:"4-6",  skill:"Literacy", plays:0, rating:0, color:"#f59e0b",rec:true,pct:0,  desc:"Trace A-Z to learn letter formation."},
  {id:404, i:"📝",title:"Sentence Copying",    cat:"Writing/Typing",level:"Medium",      age:"7-9",  skill:"Writing",  plays:0, rating:0, color:"#f59e0b",rec:false,pct:0, desc:"Carefully copy sentences to improve handwriting."},
  {id:405, i:"💡",title:"Story Starters",      cat:"Writing/Typing",level:"Advanced",    age:"10-12",skill:"Creative", plays:0, rating:0, color:"#f59e0b",rec:true,pct:0,  desc:"Use a prompt to write your own creative story."},

  // 5. Phonics and Reading
  {id:501, i:"📢",title:"Letter Sound Match",  cat:"Phonics",  level:"Beginner",    age:"4-6",  skill:"Reading",  plays:0, rating:0, color:"#ef4444",rec:true,pct:0,  desc:"Match letters to their phonetic sounds."},
  {id:502, i:"🐱",title:"CVC Word Cards",      cat:"Phonics",  level:"Beginner",    age:"4-6",  skill:"Phonics",  plays:0, rating:0, color:"#ef4444",rec:false,pct:0, desc:"Read 3-letter words like Cat, Dog, and Bat."},
  {id:503, i:"👁️",title:"Sight Word Match",    cat:"Phonics",  level:"Medium",      age:"7-9",  skill:"Reading",  plays:0, rating:0, color:"#ef4444",rec:true,pct:0,  desc:"Recognize high-frequency sight words instantly."},
  {id:504, i:"📘",title:"Story Comprehension", cat:"Phonics",  level:"Advanced",    age:"10-12",skill:"Comprehension",plays:0, rating:0, color:"#ef4444",rec:true,pct:0, desc:"Read short stories and answer detailed questions."},

  // 6. Numbers and Maths
  {id:601, i:"🔢",title:"Counting Objects",    cat:"Maths",    level:"Beginner",    age:"4-6",  skill:"Number",   plays:0, rating:0, color:"#10b981",rec:true,pct:0,  desc:"Count the fun items on the screen correctly."},
  {id:602, i:"➕",title:"Picture Addition",    cat:"Maths",    level:"Beginner",    age:"4-6",  skill:"Addition", plays:0, rating:0, color:"#10b981",rec:false,pct:0, desc:"Add groups of items visually."},
  {id:603, i:"➖",title:"Subtraction up to 50",cat:"Maths",    level:"Medium",      age:"7-9",  skill:"Math",     plays:0, rating:0, color:"#10b981",rec:true,pct:0,  desc:"Practice subtracting numbers within 50."},
  {id:604, i:"✖️",title:"Multiplication Fun", cat:"Maths",    level:"Advanced",    age:"10-12",skill:"Math",     plays:0, rating:0, color:"#10b981",rec:false,pct:0, desc:"Learn multiplication tables with interactive games."},

  // 7. General Knowledge
  {id:701, i:"👤",title:"Body Parts",          cat:"Gen Knowledge",level:"Beginner", age:"4-6", skill:"Knowledge",plays:0, rating:0, color:"#3b82f6",rec:true,pct:0,  desc:"Identify and label parts of the body."},
  {id:702, i:"🚜",title:"Farm Animals",        cat:"Gen Knowledge",level:"Beginner", age:"4-6", skill:"Nature",   plays:0, rating:0, color:"#3b82f6",rec:false,pct:0, desc:"Learn about common farm animals and their sounds."},
  {id:703, i:"🗺️",title:"Time Zones Explorer", cat:"Gen Knowledge",level:"Advanced", age:"10-12",skill:"World",  plays:0, rating:0, color:"#3b82f6",rec:true,pct:0,  desc:"Learn how time zones work around the world."},

  // 8. Time and Clock
  {id:801, i:"⏰",title:"Parts of a Clock",     cat:"Clock Reading",level:"Beginner",age:"4-6",  skill:"Time",    plays:0, rating:0, color:"#06b6d4",rec:true,pct:0,  desc:"Identify hands and numbers on a clock face."},
  {id:802, i:"🕐",title:"Hour Hand Times",     cat:"Clock Reading",level:"Beginner",age:"4-6",  skill:"Time",    plays:0, rating:0, color:"#06b6d4",rec:false,pct:0, desc:"Read times on the hour accurately."},
  {id:803, i:"📅",title:"AM vs PM",            cat:"Clock Reading",level:"Medium",  age:"7-9",  skill:"Time",    plays:0, rating:0, color:"#06b6d4",rec:true,pct:0,  desc:"Distinguish morning and afternoon activities."},

  // 9. Shapes and Geometry
  {id:901, i:"🔷",title:"Basic Shapes",        cat:"Shapes",   level:"Beginner",    age:"4-6",  skill:"Shapes",   plays:0, rating:0, color:"#ec4899",rec:true,pct:0,  desc:"Learn Circle, Square, and Triangle."},
  {id:902, i:"🎾",title:"Shapes in Real Life",cat:"Shapes",   level:"Medium",      age:"7-9",  skill:"Visual",   plays:0, rating:0, color:"#ec4899",rec:false,pct:0, desc:"Identify shapes in everyday objects (ball, box, etc)."},
  {id:903, i:"📐",title:"Angles and Lines",    cat:"Shapes",   level:"Advanced",    age:"10-12",skill:"Geometry", plays:0, rating:0, color:"#ec4899",rec:true,pct:0,  desc:"Learn about right, acute and obtuse angles."},

  // 10. Sensory and Motor
  {id:1001,i:"🔘",title:"Big Button Clicks",   cat:"Sensory",  level:"Beginner",    age:"4-6",  skill:"Motor",    plays:0, rating:0, color:"#f43f5e",rec:true,pct:0,  desc:"Improve clicking accuracy with giant buttons."},
  {id:1002,i:"➰",title:"Finger Tracing",      cat:"Sensory",  level:"Beginner",    age:"4-6",  skill:"Motor",    plays:0, rating:0, color:"#f43f5e",rec:false,pct:0, desc:"Trace path patterns with your finger or mouse."},
  {id:1003,i:"🌀",title:"Maze Navigation",     cat:"Sensory",  level:"Medium",      age:"7-9",  skill:"Focus",    plays:0, rating:0, color:"#f43f5e",rec:true,pct:0,  desc:"Guide a character through more complex mazes."},

  // 11. Language and Comprehension
  {id:1101,i:"🖼️",title:"Picture Story",       cat:"Language", level:"Beginner",    age:"4-6",  skill:"Literacy", plays:0, rating:0, color:"#6366f1",rec:false,pct:0, desc:"Look at a picture and tell a simple story."},
  {id:1102,i:"❓",title:"Who, What, Where?",  cat:"Language", level:"Beginner",    age:"4-6",  skill:"Reading",  plays:0, rating:0, color:"#6366f1",rec:true,pct:0,  desc:"Answer basic questions about a short sentence."},
  {id:1103,i:"📚",title:"Summary Master",      cat:"Language", level:"Advanced",    age:"10-12",skill:"Comp",     plays:0, rating:0, color:"#6366f1",rec:true,pct:0,  desc:"Summarize a full story in just 3 sentences."},

  // 12. Social and Emotional
  {id:1201,i:"😊",title:"Emotion Faces",       cat:"Social/Emo",level:"Beginner",   age:"4-6",  skill:"Emotional",plays:0, rating:0, color:"#14b8a6",rec:true,pct:0,  desc:"Recognize Happy, Sad, Angry, and Scared faces."},
  {id:1202,i:"🎡",title:"Emotion Wheel",       cat:"Social/Emo",level:"Medium",     age:"7-9",  skill:"Self-Reg", plays:0, rating:0, color:"#14b8a6",rec:false,pct:0, desc:"Identify complex feelings on the emotion wheel."},
  {id:1203,i:"🤝",title:"Empathy Stories",     cat:"Social/Emo",level:"Advanced",   age:"10-12",skill:"Social",   plays:0, rating:0, color:"#14b8a6",rec:true,pct:0,  desc:"Read scenarios and choose the kindest response."},

  // 13. Vocabulary
  {id:1301,i:"🔤",title:"Opposites Match",     cat:"Vocabulary",level:"Beginner",   age:"4-6",  skill:"Language", plays:0, rating:0, color:"#a855f7",rec:true,pct:0,  desc:"Match words with their opposites (Hot/Cold)."},
  {id:1302,i:"🔍",title:"Word Search",         cat:"Vocabulary",level:"Medium",     age:"7-9",  skill:"Focus",    plays:0, rating:0, color:"#a855f7",rec:false,pct:0, desc:"Find hidden words in a grid of letters."},
  {id:1303,i:"🧠",title:"Vocab Mind Maps",     cat:"Vocabulary",level:"Advanced",   age:"10-12",skill:"Thinking", plays:0, rating:0, color:"#a855f7",rec:true,pct:0,  desc:"Connect related words in a visual mind map."},

  // 14. Science and Nature
  {id:1401,i:"🌱",title:"Plant Parts",         cat:"Science",  level:"Beginner",    age:"4-6",  skill:"Nature",   plays:0, rating:0, color:"#84cc16",rec:true,pct:0,  desc:"Identify roots, stem, leaves, and flowers."},
  {id:1402,i:"♻️",title:"Water Cycle",          cat:"Science",  level:"Advanced",    age:"10-12",skill:"Science",  plays:0, rating:0, color:"#84cc16",rec:true,pct:0,  desc:"Learn how water moves through our planet."},

  // 15. Movement and Mindfulness
  {id:1501,i:"🧘",title:"Breathing Steps",     cat:"Mindfulness",level:"Beginner",  age:"4-6",  skill:"Calm",     plays:0, rating:0, color:"#0ea5e9",rec:true,pct:0,  desc:"Simple, guided breathing to find your calm."},
  {id:1502,i:"🦋",title:"Yoga Sequences",      cat:"Mindfulness",level:"Medium",    age:"7-9",  skill:"Motor",    plays:0, rating:0, color:"#0ea5e9",rec:false,pct:0, desc:"Fun yoga poses named after animals."},
  {id:1503,i:"📝",title:"Focus Exercises",     cat:"Mindfulness",level:"Medium",    age:"7-9",  skill:"Focus",    plays:0, rating:0, color:"#0ea5e9",rec:true,pct:0,  desc:"Quick activities to reset and sharpen your focus."},
];


const TYPES  = ["All Types","Colouring","Cognitive","Thinking","Phonics","Maths","Writing/Typing","Gen Knowledge","Clock Reading","Shapes","Sensory","Language","Social/Emo","Vocabulary","Science","Mindfulness"];
const LEVELS = ["All Levels","Beginner","Medium","Advanced"];
const AGES   = ["All Ages","4-6","7-9","10-12","13+"];
const SORTS  = ["Recommended","Popularity","Difficulty","Newest"];
const COGS   = ["All Abilities","Beginner","Intermediate","Advanced"];

/* ── Interactive Dropdown Component ── */
export function AnimatedDropdown({ options, value, onChange, defaultVal, cfg, darkMode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const D = darkMode;
  const C = cfg.color;

  useEffect(() => {
    const handleClickOutside = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isDefault = value === defaultVal;
  const cb  = D ? "rgba(255,255,255,.05)" : "#fff";
  const tc  = D ? "#e2e8f0" : "#1e293b";
  const brd = D ? "rgba(255,255,255,.1)"  : "#e2e8f0";

  return (
    <div ref={ref} style={{ position: "relative", minWidth: 140 }}>
      <button onClick={() => setOpen(!open)} style={{
        width: "100%", textAlign: "left", padding: "9px 32px 9px 14px", borderRadius: 13, cursor: "pointer",
        border: `1.5px solid ${!isDefault ? C + "88" : open ? C : brd}`, background: !isDefault ? C + "18" : open ? (D ? "rgba(255,255,255,.09)" : "#fff") : cb,
        color: !isDefault ? C : tc, fontSize: 13, fontWeight: 700, fontFamily: "'Nunito',sans-serif",
        display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all .2s",
        boxShadow: open ? `0 4px 16px rgba(0,0,0,.08)` : "none"
      }}>
        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{value}</span>
        <span style={{ fontSize: 10, position: "absolute", right: 14, transition: "transform .3s", transform: open ? "rotate(180deg)" : "rotate(0deg)" }}>▼</span>
      </button>

      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 100,
          background: D ? "#1a1f2e" : "#fff", borderRadius: 13, padding: 6,
          boxShadow: "0 10px 40px rgba(0,0,0,.2)", border: `1px solid ${D ? "rgba(255,255,255,.08)" : "#e2e8f0"}`,
          animation: "dropDown .2s cubic-bezier(0.34, 1.56, 0.64, 1)", transformOrigin: "top center",
        }}>
          {options.map((opt) => (
            <div key={opt} onClick={() => { onChange(opt); setOpen(false); }}
              style={{
                padding: "8px 12px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: value === opt ? 800 : 600,
                color: value === opt ? C : tc, background: value === opt ? C + "15" : "transparent",
                transition: "all .15s", fontFamily: "'Nunito',sans-serif", display: "flex", alignItems: "center", justifyContent: "space-between"
              }}
              onMouseEnter={(e) => { if (value !== opt) e.currentTarget.style.background = D ? "rgba(255,255,255,.04)" : "#f8fafc"; e.currentTarget.style.transform = "translateX(4px)"; }}
              onMouseLeave={(e) => { if (value !== opt) e.currentTarget.style.background = "transparent"; e.currentTarget.style.transform = "none"; }}>
              {opt}
              {value === opt && <span style={{ fontSize: 12 }}>✓</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   SEARCH + FILTERS + CARDS  (role-aware, teacher gets cog filter)
════════════════════════════════════════════════════════════════ */
export function SearchAndCards({ cfg, darkMode, isTeacher, forcedCategory }) {
  const [q,setQ]           = useState("");
  const [focused,setFocused] = useState(false);
  const [open,setOpen]     = useState(false);
  const [type,setType]     = useState(forcedCategory || "All Types");
  const [level,setLevel]   = useState("Beginner"); // Default to Beginner
  const [age,setAge]       = useState("All Ages");
  const [cog,setCog]       = useState("All Abilities");
  const [sort,setSort]     = useState("Recommended");
  const [results,setResults] = useState(ACTIVITIES);
  const [hov,setHov]       = useState(null);
  const [rewardId, setRewardId] = useState(null); 

  const D = darkMode;
  const C = cfg.color;

  // Level Lock Settings (Mock logic based on user request)
  // Beginner level contains ~150 (mocked here), Medium unlocks after 50 done, Advanced after 70 Medium done.
  const unlocks = {
    "Beginner": true,
    "Medium":   false, // Mock locked
    "Advanced": false  // Mock locked
  };

  /* ── Fetch real activities from API ── */
  const { data: apiActRes } = useQuery({ refetchInterval: 1000, queryKey: ['allActivities'], queryFn: async () => {
    const { default: api } = await import('../../services/apiClient');
    return api.get('/activities');
  }, staleTime: 60000 });

  const apiActivities = (apiActRes?.data?.activities || apiActRes?.data || []).map((a, i) => {
    const colors = ['#7c3aed','#ec4899','#059669','#d97706','#3b82f6','#8b5cf6','#0ea5e9','#f59e0b','#10b981','#f43f5e'];
    const icons = {'Memory':'🃏','Language':'🔤','Reasoning':'🔷','Motor':'🎨','Visual':'🔍','Attention':'🎯','Spatial':'🧩','Logic':'📖','Creative':'🎨','Numeracy':'🔢'};
    return {
      id: a._id || `api-${i}`,
      i: icons[a.cognitiveSkill] || '🎮',
      title: a.title || 'Activity',
      type: a.activityType || a.category || 'Cognitive',
      level: a.difficultyLevel || 'Beginner',
      age: a.ageGroup || '4-6',
      skill: a.cognitiveSkill || 'General',
      cog: a.difficultyLevel || 'Beginner',
      plays: a.playCount || 0,
      rating: a.rating || 4.5,
      color: colors[i % colors.length],
      rec: a.isRecommended || false,
      pct: a.completionPercent || 0,
      desc: a.description || a.instructions || 'A learning activity to practice skills.',
    };
  });

  const allActivities = apiActivities.length > 0 ? apiActivities : ACTIVITIES;

  useEffect(() => {
    let r = [...allActivities];
    const s = q.toLowerCase().trim();
    if (s) r = r.filter(a => a.title.toLowerCase().includes(s) || a.skill.toLowerCase().includes(s) || (a.type||a.cat).toLowerCase().includes(s) || a.desc.toLowerCase().includes(s));
    
    // Category Filter
    const targetType = forcedCategory || type;
    if (targetType !== "All Types") r = r.filter(a => (a.type === targetType || a.cat === targetType));
    
    // Level Filter
    if (level !== "All Levels")   r = r.filter(a => a.level === level);
    
    if (age   !== "All Ages")     r = r.filter(a => a.age   === age);
    if (isTeacher && cog !== "All Abilities") r = r.filter(a => a.cog === cog);
    if (sort === "Recommended") r = [...r].sort((a,b)=>(b.rec?1:0)-(a.rec?1:0));
    if (sort === "Popularity")  r = [...r].sort((a,b)=>b.plays-a.plays);
    if (sort === "Difficulty")  r = [...r].sort((a,b)=>["Beginner","Medium","Advanced"].indexOf(a.level)-["Beginner","Medium","Advanced"].indexOf(b.level));
    setResults(r);
  }, [q,type,level,age,cog,sort,allActivities,forcedCategory]);

  const reset = () => { setQ(""); setType("All Types"); setLevel("All Levels"); setAge("All Ages"); setCog("All Abilities"); setSort("Recommended"); };
  const activeCt = [type!=="All Types",level!=="All Levels",age!=="All Ages",isTeacher&&cog!=="All Abilities"].filter(Boolean).length;

  const cb  = D ? "rgba(255,255,255,.05)" : "#fff";
  const tc  = D ? "#e2e8f0" : "#1e293b";
  const sc  = D ? "rgba(255,255,255,.38)" : "#94a3b8";
  const brd = D ? "rgba(255,255,255,.1)"  : "#e2e8f0";

  const sel = (v,def) => ({}); // Obsolete with new AnimatedDropdown

  const sortBtn = o => ({
    padding:"8px 14px", borderRadius:11, fontSize:12, fontWeight:800,
    cursor:"pointer", fontFamily:"'Nunito',sans-serif", transition:"all .2s",
    border:`1.5px solid ${sort===o?C+"88":brd}`, background: sort===o ? C : cb, color: sort===o ? "#fff" : tc,
  });

  return (
    <div>
      {/* ── Heading for normal SearchAndCards usage ── */}
      {type !== "WorksheetView" && (
        <div style={{ display:"flex",alignItems:"center",gap:14,marginBottom:18 }}>
          <div style={{ flex:1 }}>
            <h3 style={{ fontFamily:cfg.fontHead,fontSize:22,color:D?"#fff":"#1e293b",margin:"0 0 4px" }}>🔍 Find Learning Activities</h3>
            <p style={{ fontSize:13,color:sc,fontWeight:600,margin:0,fontFamily:"'Nunito',sans-serif" }}>
              {isTeacher ? "Search by name, skill type, or assign by cognitive ability level" : "Search by worksheet name, activity keyword, or skill type"}
            </p>
          </div>
          <div style={{ background:D?"rgba(255,255,255,.06)":C+"12",borderRadius:14,padding:"8px 16px",textAlign:"center",border:`1px solid ${C}22` }}>
            <div style={{ fontFamily:cfg.fontHead,fontSize:22,color:C,lineHeight:1 }}>{results.length}</div>
            <div style={{ fontSize:9,fontWeight:800,color:sc,letterSpacing:.5,marginTop:2 }}>FOUND</div>
          </div>
        </div>
      )}

      <div style={{ display:"flex",alignItems:"center",gap:12,padding:"5px 18px",borderRadius:22,background:focused?(D?"rgba(255,255,255,.09)":"#fff"):cb,border:`2px solid ${focused?C:brd}`,boxShadow:focused?`0 0 0 4px ${C}1a,0 8px 32px rgba(0,0,0,.09)`:"0 2px 12px rgba(0,0,0,.06)",transition:"all .3s",marginBottom:14 }}>
        <span style={{ fontSize:22,filter:focused?`drop-shadow(0 0 8px ${C})`:"none",transition:"filter .3s",flexShrink:0 }}>🔍</span>
        <input type="text" placeholder={isTeacher ? "Search by activity name, skill type, cognitive level..." : "Search worksheets, activities, or skill types..."} value={q} onChange={e=>setQ(e.target.value)} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
          style={{ flex:1,border:"none",background:"transparent",outline:"none",fontSize:15,fontWeight:600,color:tc,fontFamily:"'Nunito',sans-serif",padding:"12px 0" }} />
        {q && <button onClick={()=>setQ("")} style={{ background:"none",border:"none",cursor:"pointer",fontSize:18,color:sc,padding:0,flexShrink:0 }}>✕</button>}
        <button onClick={()=>setOpen(p=>!p)} style={{ display:"flex",alignItems:"center",gap:6,padding:"9px 16px",borderRadius:13,border:`1.5px solid ${open?C:brd}`,background:open?C:cb,color:open?"#fff":tc,fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"'Nunito',sans-serif",transition:"all .2s",flexShrink:0,whiteSpace:"nowrap" }}>
          <span>⚙️</span><span>{open?"Hide":"Filters"}</span>
          {activeCt>0 && <span style={{ background:open?"rgba(255,255,255,.3)":C,color:"#fff",borderRadius:50,padding:"1px 7px",fontSize:10,fontWeight:900 }}>{activeCt}</span>}
        </button>
      </div>

      {open && (
        <div style={{ background:D?"rgba(255,255,255,.04)":"#f8fafc",border:`1px solid ${D?"rgba(255,255,255,.08)":"#f1f5f9"}`,borderRadius:20,padding:"20px 22px",marginBottom:22,animation:"filterDrop .22s ease" }}>
          <div style={{ display:"flex",gap:14,flexWrap:"wrap",alignItems:"flex-start" }}>
            <div style={{ display:"flex",gap:10,flexWrap:"wrap",flex:1 }}>
              <div><div style={{ fontSize:9,fontWeight:800,color:sc,letterSpacing:1,marginBottom:6 }}>WORKSHEET TYPE</div>
                <AnimatedDropdown options={TYPES} value={type} onChange={setType} defaultVal="All Types" cfg={cfg} darkMode={darkMode} /></div>
              <div><div style={{ fontSize:9,fontWeight:800,color:sc,letterSpacing:1,marginBottom:6 }}>DIFFICULTY</div>
                <AnimatedDropdown options={LEVELS} value={level} onChange={setLevel} defaultVal="All Levels" cfg={cfg} darkMode={darkMode} /></div>
              <div><div style={{ fontSize:9,fontWeight:800,color:sc,letterSpacing:1,marginBottom:6 }}>AGE GROUP</div>
                <AnimatedDropdown options={AGES} value={age} onChange={setAge} defaultVal="All Ages" cfg={cfg} darkMode={darkMode} /></div>
              {isTeacher && (
                <div><div style={{ display:"flex",alignItems:"center",gap:6,marginBottom:6 }}>
                  <span style={{ fontSize:9,fontWeight:800,color:C,letterSpacing:1 }}>COGNITIVE ABILITY</span>
                  <span style={{ fontSize:8,background:C+"22",color:C,borderRadius:50,padding:"1px 6px",fontWeight:900 }}>TEACHER ONLY</span></div>
                  <AnimatedDropdown options={COGS} value={cog} onChange={setCog} defaultVal="All Abilities" cfg={cfg} darkMode={darkMode} /></div>
              )}
            </div>
            <div style={{ width:1,minHeight:56,background:brd,alignSelf:"stretch",flexShrink:0 }}/>
            <div><div style={{ fontSize:9,fontWeight:800,color:sc,letterSpacing:1,marginBottom:6 }}>SORT BY</div>
              <div style={{ display:"flex",gap:6,flexWrap:"wrap" }}>{SORTS.map(o=><button key={o} onClick={()=>setSort(o)} style={sortBtn(o)}>{o}</button>)}</div></div>
          </div>
          <div style={{ display:"flex",gap:7,marginTop:14,flexWrap:"wrap",alignItems:"center" }}>
            <div style={{ display:"flex", gap:8, flexShrink:0, marginRight:12 }}>
              {["Beginner", "Medium", "Advanced"].map(lvl => (
                <button key={lvl} onClick={() => unlocks[lvl] && setLevel(lvl)} style={{
                  padding: "6px 14px", borderRadius: 50, fontSize: 11, fontWeight: 800, cursor: unlocks[lvl] ? "pointer" : "not-allowed",
                  border: `1.5px solid ${level===lvl ? C : (D?"rgba(255,255,255,.1)":"#e2e8f0")}`,
                  background: level===lvl ? C : (D?"rgba(255,255,255,.03)":"#f8fafc"),
                  color: !unlocks[lvl] ? (D?"rgba(255,255,255,.2)":"#cbd5e1") : (level===lvl ? "#fff" : tc),
                  display: "flex", alignItems: "center", gap: 5, transition: "all .2s"
                }}>
                  {!unlocks[lvl] && <span>🔒</span>} {lvl}
                </button>
              ))}
            </div>
            {[type!=="All Types"&&type, level!=="All Levels"&&level, age!=="All Ages"&&`Age ${age}`, isTeacher&&cog!=="All Abilities"&&`🧠 ${cog}`].filter(Boolean).map((chip,i)=>(
              <div key={i} style={{ background:C+"1e",border:`1px solid ${C}44`,borderRadius:50,padding:"4px 11px",fontSize:11,fontWeight:800,color:C }}>✓ {chip}</div>
            ))}
            {activeCt>0 && <button onClick={reset} style={{ marginLeft:"auto",padding:"5px 14px",borderRadius:50,border:"none",background:"rgba(239,68,68,.12)",color:"#ef4444",fontSize:11,fontWeight:800,cursor:"pointer",fontFamily:"'Nunito',sans-serif",display:"flex",alignItems:"center",gap:5 }}>↺ Reset All</button>}
          </div>
        </div>
      )}

      {results.length === 0 ? (
        <div style={{ textAlign:"center",padding:"60px 20px",color:sc,fontFamily:"'Nunito',sans-serif" }}>
          <div style={{ fontSize:52,marginBottom:12 }}>🔎</div>
          <div style={{ fontSize:18,fontWeight:800,color:D?"#fff":"#1e293b" }}>No activities found</div>
          <div style={{ fontSize:13,marginTop:5 }}>Try different terms or <span style={{ color:C,cursor:"pointer",fontWeight:800 }} onClick={reset}>reset filters</span></div>
        </div>
      ) : (
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(228px,1fr))",gap:18 }}>
          {results.map((a,idx) => (
            <div key={a.id} onMouseEnter={()=>setHov(a.id)} onMouseLeave={()=>setHov(null)}
              style={{ background:hov===a.id?(D?"rgba(255,255,255,.07)":"#fff"):(D?"rgba(255,255,255,.04)":"#fff"),borderRadius:22,border:`2px solid ${hov===a.id?a.color+"88":D?"rgba(255,255,255,.07)":"#f1f5f9"}`,padding:"22px",cursor:"pointer",transition:"all .3s",transform:hov===a.id?"translateY(-8px) scale(1.015)":"none",boxShadow:hov===a.id?`0 20px 56px ${a.color}28`:"0 2px 12px rgba(0,0,0,.05)",position:"relative",overflow:"hidden",animation:`cardIn .4s ease ${idx*.04}s both` }}>
              {a.rec && <div style={{ position:"absolute",top:12,right:12,background:"linear-gradient(135deg,#f59e0b,#fbbf24)",color:"#fff",fontSize:9,fontWeight:900,padding:"3px 9px",borderRadius:50,letterSpacing:.5,fontFamily:"'Nunito',sans-serif",boxShadow:"0 2px 8px rgba(245,158,11,.4)" }}>🤖 AI Pick</div>}
              {a.pct===100 && <div style={{ position:"absolute",top:12,left:12,background:"#10b981",color:"#fff",fontSize:9,fontWeight:900,padding:"3px 9px",borderRadius:50,letterSpacing:.5,fontFamily:"'Nunito',sans-serif" }}>✅ Done</div>}
              <div style={{ width:56,height:56,borderRadius:18,background:a.color+"20",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,marginBottom:13,transition:"transform .3s",transform:hov===a.id?"scale(1.18) rotate(-6deg)":"none" }}>{a.i}</div>
              <h4 style={{ fontFamily:cfg.fontHead,fontSize:16,color:a.color,margin:"0 0 8px",lineHeight:1.2 }}>{a.title}</h4>
              <div style={{ display:"flex",gap:5,flexWrap:"wrap",marginBottom:9 }}>
                <span style={{ fontSize:9,background:a.color+"18",color:a.color,borderRadius:50,padding:"3px 8px",fontWeight:800,fontFamily:"'Nunito',sans-serif" }}>{a.type}</span>
                <span style={{ fontSize:9,background:D?"rgba(255,255,255,.08)":"#f8fafc",color:D?"rgba(255,255,255,.5)":"#64748b",borderRadius:50,padding:"3px 8px",fontWeight:700,fontFamily:"'Nunito',sans-serif" }}>{a.level}</span>
                <span style={{ fontSize:9,background:D?"rgba(255,255,255,.08)":"#f8fafc",color:D?"rgba(255,255,255,.5)":"#64748b",borderRadius:50,padding:"3px 8px",fontWeight:700,fontFamily:"'Nunito',sans-serif" }}>Age {a.age}</span>
                {isTeacher && <span style={{ fontSize:9,background:C+"18",color:C,borderRadius:50,padding:"3px 8px",fontWeight:800,fontFamily:"'Nunito',sans-serif" }}>🧠 {a.cog}</span>}
              </div>
              <div style={{ display:"flex",gap:10,marginBottom:9 }}>
                <span style={{ fontSize:11,color:D?"rgba(255,255,255,.38)":"#94a3b8",fontFamily:"'Nunito',sans-serif" }}>▶ {a.plays.toLocaleString()}</span>
                <span style={{ fontSize:11,color:"#f59e0b",fontFamily:"'Nunito',sans-serif" }}>★ {a.rating}</span>
                <span style={{ fontSize:11,color:D?"rgba(255,255,255,.38)":"#94a3b8",fontFamily:"'Nunito',sans-serif",marginLeft:"auto" }}>{a.skill}</span>
              </div>
              <p style={{ fontSize:12,color:D?"rgba(255,255,255,.48)":"#64748b",lineHeight:1.55,margin:"0 0 13px",fontFamily:"'Nunito',sans-serif" }}>{a.desc}</p>
              {a.pct>0 && a.pct<100 && (
                <div style={{ marginBottom:12 }}>
                  <div style={{ display:"flex",justifyContent:"space-between",marginBottom:3 }}>
                    <span style={{ fontSize:10,fontWeight:800,color:a.color,fontFamily:"'Nunito',sans-serif" }}>In Progress</span>
                    <span style={{ fontSize:10,fontWeight:800,color:a.color,fontFamily:"'Nunito',sans-serif" }}>{a.pct}%</span>
                  </div>
                  <div style={{ background:D?"rgba(255,255,255,.1)":"#f1f5f9",borderRadius:99,height:7 }}>
                    <div style={{ width:`${a.pct}%`,height:"100%",background:a.color,borderRadius:99,boxShadow:`0 0 8px ${a.color}55`,transition:"width 1s ease" }}/>
                  </div>
                </div>
              )}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setRewardId(a.id);
                  // Play a small sound or just remove the fake reward after 2s
                  setTimeout(() => setRewardId(null), 2000);
                }}
                style={{ width:"100%",padding:"12px",borderRadius:14,border:"none",background:hov===a.id?a.color:(D?a.color+"22":a.color+"15"),color:hov===a.id?"#fff":a.color,fontWeight:900,fontSize:14,cursor:"pointer",fontFamily:cfg.fontHead,boxShadow:hov===a.id?`0 6px 24px ${a.color}55`:"none",transition:"all .3s",letterSpacing:.3,position:"relative",overflow:"hidden" }}>
                
                {/* Reward Animation overlay layer */}
                {rewardId === a.id && (
                  <div style={{ position:"absolute", inset:0, background:a.color, display:"flex", alignItems:"center", justifyContent:"center", gap:8, zIndex:10, animation:"pulseGlow .5s ease" }}>
                    <span style={{ fontSize: 18, animation:"mascotPop .4s ease infinite" }}>⭐</span>
                    <span style={{ fontSize: 18, animation:"mascotPop .4s ease .1s infinite" }}>👏</span>
                    <span style={{ fontSize: 18, animation:"mascotPop .4s ease .2s infinite" }}>⭐</span>
                  </div>
                )}
                
                <span style={{ opacity: rewardId === a.id ? 0 : 1 }}>
                  {a.pct===100?"▶ Play Again":a.pct>0?"▶ Continue":"▶ Start Activity"}
                </span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   WORKSHEETS CATEGORY SECTION (New Redesign)
════════════════════════════════════════════════════════════════ */

export function WorksheetsSection({ cfg, darkMode, isTeacher }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [hov, setHov] = useState(null);
  
  const D = darkMode;
  const C = cfg.color;
  const tc = D ? "#e2e8f0" : "#1e293b";
  const sc = D ? "rgba(255,255,255,.38)" : "#94a3b8";

  const categories = [
    { id:"Colouring",title:"Colouring Section",desc:"Recognition, creativity and visual development.",icon:"🎨",color:"#ec4899",floats:["🖍️","🌈","🖌️"] },
    { id:"Cognitive",title:"Cognitive Skills", desc:"Develop observation and mental processing.",icon:"🧠",color:"#7c3aed",floats:["🔍","🔷","🃏"] },
    { id:"Thinking", title:"Thinking Skills",  desc:"Logical thinking, puzzles and story sequencing.",icon:"🧩",color:"#0ea5e9",floats:["🌀","💡","📖"] },
    { id:"Writing/Typing",title:"Fine Motor Skills",desc:"Alphabet, number tracing and fine motor paths.",icon:"✏️",color:"#f59e0b",floats:["📝","📏","🔤"] },
    { id:"Phonics",  title:"Phonics & Reading", desc:"Dyslexia friendly reading and sound building.",icon:"📢",color:"#ef4444",floats:["👁️","📘","🔊"] },
    { id:"Maths",    title:"Number & Maths",    desc:"Numerical understanding and counting fun.",icon:"🔢",color:"#10b981",floats:["➕","✖️","➖"] },
    { id:"Gen Knowledge",title:"General Knowledge",desc:"Animals, body parts and world awareness.",icon:"🌍",color:"#3b82f6",floats:["🌾","🚜","🗺️"] },
    { id:"Clock Reading",title:"Time & Clock",  desc:"Read hand times and understand daily routines.",icon:"⏰",color:"#06b6d4",floats:["🕑","📅","☀️"] },
    { id:"Shapes",   title:"Shapes & Geometry", desc:"Identify basic shapes and geometry basics.",icon:"🔺",color:"#ec4899",floats:["🔵","⬜","🔶"] },
    { id:"Sensory",  title:"Sensory & Motor",   desc:"Support ADHD/Autism with maze and paths.",icon:"🕹️",color:"#f43f5e",floats:["🔘","🧶","➰"] },
    { id:"Language", title:"Comprehension",     desc:"Picture stories and sentence building.",icon:"📚",color:"#6366f1",floats:["📝","📖","❓"] },
    { id:"Social/Emo",title:"Social/Emotional", desc:"Recognize emotions and social behaviour.",icon:"😊",color:"#14b8a6",floats:["🤝","🎢","🎭"] },
    { id:"Vocabulary",title:"Word Building",    desc:"Crosswords, labeling and synonyms.",icon:"🔤",color:"#a855f7",floats:["📖","📜","🅰️"] },
    { id:"Science",  title:"Science & Nature",  desc:"Explore plant parts and ecosystems.",icon:"🔬",color:"#84cc16",floats:["🌿","🦋","🍎"] },
    { id:"Mindfulness",title:"Mindfulness",     desc:"Breathing, focus and emotional regulation.",icon:"🧘",color:"#0ea5e9",floats:["🌊","🦋","🍃"] },
  ];

  /* ── If a category is selected, render the SubActivitiesView ── */
  if (selectedCategory) {
    const cat = categories.find(c => c.id === selectedCategory);
    return (
      <div style={{ animation: "cardIn .4s ease" }}>
        
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
          <button onClick={() => setSelectedCategory(null)} style={{ background: D?"rgba(255,255,255,.05)":"#fff", border: `1.5px solid ${D?"rgba(255,255,255,.1)":"#e2e8f0"}`, borderRadius: 12, padding: "10px 16px", color: tc, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all .2s", fontFamily: "'Nunito',sans-serif" }}
            onMouseEnter={e => { e.currentTarget.style.background = cat.color+"15"; e.currentTarget.style.borderColor = cat.color+"40"; e.currentTarget.style.color = cat.color; }}
            onMouseLeave={e => { e.currentTarget.style.background = D?"rgba(255,255,255,.05)":"#fff"; e.currentTarget.style.borderColor = D?"rgba(255,255,255,.1)":"#e2e8f0"; e.currentTarget.style.color = tc; }}>
            <span style={{ fontSize: 16 }}>←</span> Back to Categories
          </button>
          
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 14, background: cat.color+"20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{cat.icon}</div>
            <div>
              <h2 style={{ fontFamily: cfg.fontHead, fontSize: 22, color: cat.color, margin: 0, lineHeight: 1.1 }}>{cat.title} Worksheets</h2>
              <div style={{ fontSize: 13, color: sc, fontWeight: 600, fontFamily: "'Nunito',sans-serif" }}>{cat.desc}</div>
            </div>
          </div>
        </div>

        {/* Sub-activities List */}
        <div style={{ background: D?"rgba(255,255,255,.02)":"#f8fafc", padding: "10px 0", borderRadius: 24 }}>
          <SearchAndCards cfg={cfg} darkMode={darkMode} isTeacher={isTeacher} forcedCategory={selectedCategory} />
        </div>

      </div>
    );
  }

  /* ── Main Categories View ── */
  return (
    <div style={{ animation: "cardIn .4s ease" }}>
      <div style={{ marginBottom: 20 }}>
        <h3 style={{ fontFamily: cfg.fontHead, fontSize: 24, color: D?"#fff":"#1e293b", margin: "0 0 6px" }}>📄 Worksheet Categories</h3>
        <p style={{ fontSize: 14, color: sc, fontWeight: 600, margin: 0, fontFamily: "'Nunito',sans-serif" }}>
          Explore fun activities and worksheets tailored to specific learning skills!
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 20 }}>
        {categories.map((c, idx) => (
          <div key={c.id} onMouseEnter={() => setHov(c.id)} onMouseLeave={() => setHov(null)}
            style={{
              background: hov===c.id ? (D?"rgba(255,255,255,.06)":"#fff") : (D?"rgba(255,255,255,.03)":"#fff"),
              borderRadius: 24, border: `2px solid ${hov===c.id ? c.color+"66" : D?"rgba(255,255,255,.06)":"#f1f5f9"}`,
              padding: "24px", cursor: "pointer", transition: "all .3s cubic-bezier(0.4, 0, 0.2, 1)",
              transform: hov===c.id ? "translateY(-6px) scale(1.02)" : "none",
              boxShadow: hov===c.id ? `0 20px 40px ${c.color}25` : "0 4px 12px rgba(0,0,0,.03)",
              position: "relative", overflow: "hidden", animation: `cardIn .4s ease ${idx*.08}s both`
            }}>
            
            {/* Floater animations */}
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
            
            <h4 style={{ fontFamily: cfg.fontHead, fontSize: 20, color: c.color, margin: "0 0 8px", lineHeight: 1.2 }}>{c.title}</h4>
            <p style={{ fontSize: 13, color: D?"rgba(255,255,255,.5)":"#64748b", margin: "0 0 20px", fontFamily: "'Nunito',sans-serif", lineHeight: 1.5 }}>{c.desc}</p>
            
            <button onClick={() => setSelectedCategory(c.id)} style={{
              width: "100%", padding: "14px", borderRadius: 16, border: "none",
              background: hov===c.id ? c.color : (D?c.color+"22":c.color+"15"),
              color: hov===c.id ? "#fff" : c.color, fontWeight: 900, fontSize: 15,
              cursor: "pointer", fontFamily: cfg.fontHead, 
              boxShadow: hov===c.id ? `0 8px 24px ${c.color}60` : "none",
              transition: "all .3s", display: "flex", alignItems: "center", justifyContent: "center", gap: 8
            }}>
              Explore All <span style={{ transition: "transform .3s", transform: hov===c.id ? "translateX(4px)" : "none" }}>→</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   FEEDBACK SECTION
   Used by Student and Parent to see feedback list.
   Teacher uses TeacherDashboard specific view for creating.
════════════════════════════════════════════════════════════════ */
export function FeedbackSection({ cfg, darkMode, role }) {
  const [hov, setHov] = useState(null);
  const D = darkMode;
  const C = cfg.color;
  const tc = D ? "#e2e8f0" : "#1e293b";
  const sc = D ? "rgba(255,255,255,.38)" : "#94a3b8";

  const { data: feedbackRes, isLoading } = useQuery({ refetchInterval: 1000,
    queryKey: ['myFeedback'],
    queryFn: async () => {
      const { getMyFeedback } = await import('../../services/studentService');
      const { getChildFeedback } = await import('../../services/parentService');
      return role === 'parent' ? getChildFeedback() : getMyFeedback();
    }
  });

  const feedbacks = feedbackRes?.feedback || [];

  if (isLoading) return <div style={{ textAlign:"center",padding:60 }}>🚀 Loading Feedback...</div>;

  return (
    <div style={{ animation: "cardIn .4s ease" }}>
      <div style={{ marginBottom: 25, display:"flex", alignItems:"center", gap:14 }}>
        <div style={{ width:48,height:48,borderRadius:16,background:C+"22",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24 }}>📝</div>
        <div>
          <h3 style={{ fontFamily: cfg.fontHead, fontSize: 24, color: D?"#fff":"#1e293b", margin: 0 }}>Teacher Feedback</h3>
          <p style={{ fontSize: 13, color: sc, fontWeight: 600, margin: 0, fontFamily: "'Nunito',sans-serif" }}>
            Review performance notes and suggestions from your instructor.
          </p>
        </div>
      </div>

      {feedbacks.length === 0 ? (
        <div style={{ textAlign:"center",padding:"80px 20px",background:D?"rgba(255,255,255,.02)":"#f8fafc",borderRadius:32,border:`2px dashed ${D?"rgba(255,255,255,.08)":"#e2e8f0"}` }}>
          <div style={{ fontSize:60,marginBottom:16 }}>📭</div>
          <h4 style={{ fontFamily:cfg.fontHead,fontSize:20,color:tc,margin:"0 0 8px" }}>No feedback yet</h4>
          <p style={{ fontSize:14,color:sc,fontWeight:600,margin:0,fontFamily:"'Nunito',sans-serif" }}>Your teacher hasn't posted any feedback yet. Keep up the good work!</p>
        </div>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns: "1fr", gap: 24, maxWidth: 800, margin: "0 auto" }}>
          {feedbacks.map((f, idx) => (
            <FeedbackCard key={f._id} feedback={f} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   WELCOME BANNER
════════════════════════════════════════════════════════════════ */
export function WelcomeBanner({ user, cfg, darkMode, dynamicStats, dynamicMeta, moodData, onMoodSelect, activePage }) {
  const streak = dynamicMeta?.streak ?? cfg.streak;
  const activitiesToday = dynamicMeta?.activitiesToday ?? cfg.activitiesToday;
  const g   = getGreeting();
  const now = new Date();
  const dayStr  = now.toLocaleDateString("en-IN",{weekday:"long"});
  const dateStr = now.toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"});
  const [in_,setIn] = useState(false);
  useEffect(()=>{ setTimeout(()=>setIn(true),80); },[]);

  const streakPart  = streak > 0 ? `🔥 You're on a ${streak}-day streak! ` : "";
  const activityPart = `📌 You have ${activitiesToday} ${activitiesToday === 1 ? "activity" : "activities"} today — let's go! 🎯`;
  const subLine = streakPart + activityPart;

  const MOODS = [
    { key: 'sad', emoji: '😢', label: 'Sad' },
    { key: 'meh', emoji: '😕', label: 'Meh' },
    { key: 'okay', emoji: '😐', label: 'Okay' },
    { key: 'good', emoji: '🙂', label: 'Good' },
    { key: 'happy', emoji: '😄', label: 'Happy' }
  ];

  const todayMood = moodData;
  const isReadOnly = !!todayMood;

  return (
    <div>
      <style>{`@keyframes moodBounce { 0%,100% { transform: scale(1); } 50% { transform: scale(1.25); } }`}</style>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"center", marginBottom:28, flexWrap:"wrap", gap:14 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:44, height:44, borderRadius:16, background:cfg.color+"22", border:`1px solid ${cfg.color}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>📅</div>
          <div>
            <div style={{ fontFamily:cfg.fontHead, fontSize:20, color:darkMode?"#fff":"#1e293b", lineHeight:1 }}>{dayStr}</div>
            <div style={{ fontSize:13, fontWeight:700, color:darkMode?"rgba(255,255,255,.45)":"#94a3b8", marginTop:2 }}>{dateStr}</div>
          </div>
        </div>
        <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:darkMode?"rgba(255,255,255,.07)":"rgba(0,0,0,.04)", border:`1px solid ${darkMode?"rgba(255,255,255,.1)":"rgba(0,0,0,.07)"}`, borderRadius:50, padding:"8px 18px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
          <span style={{ fontSize:18 }}>{g.icon}</span>
          <span style={{ fontSize:14, fontWeight:800, color:darkMode?"rgba(255,255,255,.7)":"#475569", letterSpacing:.5, textTransform: "uppercase" }}>{g.text}, {user?.name?.split(' ')[0]}!</span>
        </div>
      </div>
      {activePage === 'home' && (
      <div style={{ position:"relative",borderRadius:28,overflow:"hidden",marginBottom:24,background:cfg.gradient,boxShadow:`0 12px 48px ${cfg.color}44`,minHeight:132,animation:in_?"bannerIn .6s cubic-bezier(.34,1.2,.64,1) both":"none" }}>
        {cfg.floaters.map((e,i)=>(<div key={i} style={{ position:"absolute",fontSize:22+(i%3)*10,left:`${5+i*9}%`,top:`${10+(i%3)*30}%`,opacity:.16,pointerEvents:"none",animation:`floatB ${4+i*.4}s ease-in-out ${i*.2}s infinite` }}>{e}</div>))}
        <div style={{ position:"absolute",width:200,height:200,borderRadius:"50%",background:"rgba(255,255,255,.08)",top:-60,right:-40,pointerEvents:"none" }}/>
        <div style={{ position:"relative",zIndex:2,display:"flex",alignItems:"center",gap:22,padding:"24px 30px",flexWrap:"wrap" }}>
          <div style={{ width:72,height:72,borderRadius:"50%",background:user.profilePhoto?"transparent":"rgba(255,255,255,.2)",border:"3px solid rgba(255,255,255,.5)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:36,flexShrink:0,boxShadow:"0 8px 28px rgba(0,0,0,.2)",animation:"mascotPop 2.5s ease-in-out infinite",overflow:"hidden" }}>{user.profilePhoto ? <img src={user.profilePhoto} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }}/> : cfg.mascot}</div>
          <div style={{ flex:1,minWidth:180 }}>
            <h2 style={{ fontFamily:cfg.fontHead,fontSize:"clamp(17px,2.6vw,29px)",color:"#fff",margin:"0 0 7px",textShadow:"0 2px 12px rgba(0,0,0,.28)",lineHeight:1.25 }}>{cfg.welcomeMsg(user.name)}</h2>
            <p style={{ fontSize:13,color:"rgba(255,255,255,.88)",fontWeight:700,margin:0,fontFamily:"'Nunito',sans-serif",lineHeight:1.5 }}>{subLine}</p>
          </div>
          <div style={{ display:"flex",gap:9,flexWrap:"wrap" }}>
            {(dynamicStats || cfg.stats).map(([ico,lbl],i)=>(
              <div key={i} style={{ background:"rgba(255,255,255,.2)",backdropFilter:"blur(10px)",borderRadius:14,padding:"9px 14px",textAlign:"center",border:"1px solid rgba(255,255,255,.28)" }}>
                <div style={{ fontSize:19 }}>{ico}</div>
                <div style={{ fontSize:10,fontWeight:800,color:"#fff",marginTop:3,whiteSpace:"nowrap" }}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Mood Check-in Row ── */}
        {onMoodSelect && (
          <div style={{ position:"relative",zIndex:2,padding:"0 30px 20px", display:"flex", alignItems:"center", gap:14, flexWrap:"wrap" }}>
            <span style={{ fontSize:13, fontWeight:800, color:"rgba(255,255,255,.85)", letterSpacing:.5 }}>
              {isReadOnly ? '✅ Mood logged!' : '🌈 How are you feeling?'}
            </span>
            <div style={{ display:"flex",gap:8 }}>
              {MOODS.map(m => {
                const isSel = todayMood?.mood === m.key;
                return (
                  <button key={m.key} onClick={() => !isReadOnly && onMoodSelect(m.key)}
                    style={{
                      background: isSel ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.12)',
                      border: isSel ? '2px solid #fff' : '2px solid transparent',
                      borderRadius: 14, padding: '8px 12px', cursor: isReadOnly ? 'default' : 'pointer',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                      opacity: isReadOnly && !isSel ? .3 : 1, transition: 'all .2s', minWidth: 52
                    }}
                  >
                    <span style={{ fontSize: 22, animation: isSel ? 'moodBounce 1s infinite' : 'none' }}>{m.emoji}</span>
                    <span style={{ fontSize: 9, fontWeight: 800, color: '#fff' }}>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   NAVBAR
════════════════════════════════════════════════════════════════ */
export function Navbar({ user, cfg, activePage, darkMode, onToggleDark, sidebarOpen, onNavigate }) {
  const [profileOpen,setProfileOpen] = useState(false);
  const [notifOpen,setNotifOpen]     = useState(false);
  const [scrolled,setScrolled]       = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();
  const school = useSchoolSettings();
  const D = darkMode; const C = cfg.color;
  const pageTitles = { home:"Home",dashboard:"Dashboard",activities:"Activities",progress:"Progress",achievements:"Achievements",profile:"Profile",classroom:"My Classroom",worksheets:"Worksheets",assignments:"Assignments",users:"User Management",content:"Content Manager",school:"School Settings",analytics:"Analytics",reports:"Reports",settings:"Settings",feedback:"Feedback",rewards:"My Rewards",announcements:"Announcements" };
  useEffect(()=>{ const fn=()=>setScrolled(window.scrollY>10); window.addEventListener("scroll",fn); return()=>window.removeEventListener("scroll",fn); },[]);

  const { data: actData } = useQuery({ refetchInterval: 1000, 
    queryKey: ['assignedActivities'],
    queryFn: getAssignedActivities,
    enabled: !!user && user.role === 'student'
  });

  const { data: badgeData } = useQuery({ refetchInterval: 1000, 
    queryKey: ['myBadges'],
    queryFn: getMyBadges,
    enabled: !!user && user.role === 'student'
  });

  const { data: notifData, refetch: refetchNotifs } = useQuery({ refetchInterval: 1000,
    queryKey: ['myNotifications', user?.role],
    queryFn: () => {
      if (user?.role === 'teacher') return getTeacherNotifications();
      if (user?.role === 'parent') return getParentNotifications();
      return getStudentNotifications();
    },
    enabled: !!user && ['student', 'teacher', 'parent'].includes(user.role),
    refetchInterval: 30000,
  });

  const fetchedNotifs = notifData?.data?.notifications || notifData?.notifications || [];
  const unreadCount = fetchedNotifs.filter(n => !n.isRead).length;
  const unreadLabel = unreadCount > 99 ? '99+' : String(unreadCount);
  // Limit to top 5
  const notifs = fetchedNotifs.slice(0, 5).map(n => ({
    id: n._id,
    icon: n.type === 'assignment' ? '🎯' : n.type === 'reminder' ? '⏰' : n.type === 'achievement' ? '⭐' : n.type === 'feedback' ? '📊' : n.type === 'suggestion' ? '🧠' : n.type === 'retry' ? '🔁' : n.type === 'streak' ? '🔥' : n.type === 'encouragement' ? '🎉' : '🔕',
    msg: n.message,
    time: new Date(n.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    col: ['assignment','feedback','suggestion'].includes(n.type) ? '#3b82f6' : ['reminder','streak'].includes(n.type) ? '#f59e0b' : '#10b981',
    isRead: n.isRead,
  }));

  const hasUnread = unreadCount > 0;
  const navBg = D ? (scrolled?"rgba(10,10,20,.98)":"rgba(10,10,20,.7)") : (scrolled?"rgba(255,255,255,.98)":"rgba(255,255,255,.88)");
  const tc = D?"#fff":"#1e293b"; const sc = D?"rgba(255,255,255,.38)":"#94a3b8"; const cb = D?"rgba(255,255,255,.06)":"rgba(0,0,0,.04)"; const br = D?"rgba(255,255,255,.1)":"rgba(0,0,0,.08)";

  const handleLogout = async () => {
    try { await logout(); } catch(e) {}
    navigate('/login');
  };

  return (
    <div style={{ position:"fixed",top:0,left:sidebarOpen?240:72,right:0,zIndex:100,height:64,background:navBg,backdropFilter:"blur(24px)",borderBottom:`1px solid ${D?"rgba(255,255,255,.07)":"rgba(0,0,0,.06)"}`,boxShadow:scrolled?"0 4px 24px rgba(0,0,0,.1)":"none",transition:"all .3s",display:"flex",alignItems:"center",padding:"0 24px",gap:16,fontFamily:"'Nunito',sans-serif" }}>
      <div style={{ display:"flex",alignItems:"center",gap:12,flex:1 }}>
        <div style={{ width:34,height:34,borderRadius:"50%",background:school.schoolLogo?'transparent':cfg.gradient,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,boxShadow:`0 4px 12px ${C}44`,flexShrink:0,overflow:'hidden' }}>{school.schoolLogo ? <img src={school.schoolLogo} alt="" style={{ width:'100%',height:'100%',objectFit:'cover' }}/> : '🏫'}</div>
        <div style={{ width:1,height:24,background:D?"rgba(255,255,255,.12)":"rgba(0,0,0,.1)" }}/>
        <div>
          <div style={{ fontSize:10,fontWeight:800,color:sc,letterSpacing:1 }}>CURRENT PAGE</div>
          <div style={{ fontFamily:cfg.fontHead,fontSize:16,color:tc }}>{pageTitles[activePage]||"Home"}</div>
        </div>
      </div>
      <div style={{ display:"flex",alignItems:"center",gap:10 }}>
        <button onClick={onToggleDark} style={{ width:46,height:26,borderRadius:99,border:"none",cursor:"pointer",background:D?C:"#e2e8f0",position:"relative",transition:"background .3s",flexShrink:0 }}>
          <div style={{ position:"absolute",top:3,left:D?"calc(100% - 22px)":3,width:20,height:20,borderRadius:"50%",background:"#fff",transition:"left .3s",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11 }}>{D?"🌙":"☀️"}</div>
        </button>
        <div style={{ position:"relative" }}>
          <button onClick={()=>{setNotifOpen(p=>!p);setProfileOpen(false);}} style={{ width:40,height:40,borderRadius:13,background:cb,border:`1px solid ${br}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,transition:"all .2s",position:"relative" }}
          onMouseEnter={e=>{e.currentTarget.style.background=C+"20";}} onMouseLeave={e=>{e.currentTarget.style.background=cb;}}>
            🔔
            {hasUnread && (
              <div style={{ position:"absolute",top:-6,right:-8,minWidth:18,height:18,padding:"0 4px",background:"#ef4444",borderRadius:999,display:"flex",alignItems:"center",justifyContent:"center",border:`2px solid ${navBg}`,boxShadow:"0 0 10px rgba(239, 68, 68, 0.5)" }}>
                <span style={{ color:"#fff",fontSize:10,fontWeight:900,lineHeight:1 }}>{unreadLabel}</span>
              </div>
            )}
          </button>
          {notifOpen && (
            <div style={{ position:"absolute",top:50,right:0,width:286,background:D?"#1a1f2e":"#fff",borderRadius:20,boxShadow:"0 20px 60px rgba(0,0,0,.2)",border:`1px solid ${D?"rgba(255,255,255,.08)":"#f1f5f9"}`,padding:"16px",zIndex:200,animation:"dropDown .2s ease" }}>
              <div style={{ fontFamily:cfg.fontHead,fontSize:15,color:tc,marginBottom:12,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                <span>🔔 Notifications</span>
                {hasUnread && <span style={{ background:"#ef4444", color:"#fff", fontSize:10, padding:"2px 8px", borderRadius:50, fontWeight:800 }}>{unreadCount} New</span>}
              </div>
              {notifs.length === 0 ? (
                <div style={{ textAlign:"center", padding:"20px", color:sc, fontSize:13 }}>No notifications yet!</div>
              ) : (
                notifs.map((n,i)=>(<div key={i} onClick={async () => { if (!n.isRead && ['student', 'teacher', 'parent'].includes(user?.role)) { if (user.role === 'teacher') await markTeacherNotificationRead(n.id); else if (user.role === 'parent') await markParentNotificationRead(n.id); else await markStudentNotificationRead(n.id); refetchNotifs(); } }} style={{ display:"flex",gap:10,padding:"9px",borderRadius:13,marginBottom:7,background:D?"rgba(255,255,255,.03)":"#f8fafc",cursor:"pointer",transition:"all .15s",opacity:n.isRead?0.6:1 }}
                onMouseEnter={e=>e.currentTarget.style.background=n.col+"15"} onMouseLeave={e=>e.currentTarget.style.background=D?"rgba(255,255,255,.03)":"#f8fafc"}>
                  <div style={{ width:32,height:32,borderRadius:11,background:n.col+"20",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0 }}>{n.icon}</div>
                  <div style={{ flex:1 }}><div style={{ fontSize:12,fontWeight:700,color:tc }}>{n.msg}</div><div style={{ fontSize:10,color:"#94a3b8" }}>{n.time}</div></div>
                  {!n.isRead && <div style={{ width:8, height:8, borderRadius:"50%", background:"#ef4444", alignSelf:"center" }} />}
                </div>))
              )}
              {notifs.length > 0 && (
                <button 
                  onClick={() => { if(user?.role === 'teacher' && onNavigate) onNavigate('notifications'); setNotifOpen(false); }}
                  style={{ width:"100%", padding:"10px", background:"none", border:"none", cursor: user?.role === 'teacher' ? "pointer" : "default", color:C, fontWeight:800, fontSize:13, marginTop:8, fontFamily:"'Nunito',sans-serif", display:"flex", alignItems:"center", justifyContent:"center" }} 
                  onMouseEnter={e=>{ if (user?.role === 'teacher') e.currentTarget.style.textDecoration="underline"; }} 
                  onMouseLeave={e=>{ if (user?.role === 'teacher') e.currentTarget.style.textDecoration="none"; }}
                >
                  {user?.role === 'teacher' ? "View All Notifications →" : "End of Notifications"}
                </button>
              )}
            </div>
          )}
        </div>
        <div style={{ position:"relative" }}>
          <button onClick={()=>{setProfileOpen(p=>!p);setNotifOpen(false);}} style={{ display:"flex",alignItems:"center",gap:8,padding:"5px 12px 5px 5px",borderRadius:50,background:cb,border:`1px solid ${br}`,cursor:"pointer",transition:"all .2s" }}
          onMouseEnter={e=>e.currentTarget.style.background=C+"15"} onMouseLeave={e=>e.currentTarget.style.background=cb}>
            <div style={{ width:30,height:30,borderRadius:"50%",background:user.profilePhoto?"transparent":cfg.gradient,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,boxShadow:`0 2px 8px ${C}44`,overflow:"hidden" }}>{user.profilePhoto ? <img src={user.profilePhoto} alt="" style={{ width:"100%",height:"100%",objectFit:"cover" }}/> : cfg.mascot}</div>
            <div style={{ textAlign:"left" }}>
              <div style={{ fontSize:12,fontWeight:800,color:tc }}>{user.name.split(" ")[0]}</div>
              <div style={{ fontSize:10,color:sc,textTransform:"capitalize" }}>{user.role}</div>
            </div>
            <span style={{ fontSize:10,color:sc }}>▾</span>
          </button>
          {profileOpen && (
            <div style={{ position:"absolute",top:50,right:0,width:196,background:D?"#1a1f2e":"#fff",borderRadius:18,boxShadow:"0 20px 60px rgba(0,0,0,.2)",border:`1px solid ${D?"rgba(255,255,255,.08)":"#f1f5f9"}`,padding:"10px",zIndex:200,animation:"dropDown .2s ease" }}>
              {[["👤","Profile"],["⚙️","Settings"],["🚪","Logout"]].map(([ico,lbl],i)=>(
                <button key={i} onClick={lbl==="Logout"?handleLogout:lbl==="Profile"?()=>{onNavigate&&onNavigate('profile');setProfileOpen(false);}:lbl==="Settings"?()=>{onNavigate&&onNavigate('settings');setProfileOpen(false);}:undefined} style={{ width:"100%",display:"flex",alignItems:"center",gap:10,padding:"10px 14px",borderRadius:12,border:"none",background:"none",cursor:"pointer",fontSize:13,fontWeight:700,color:lbl==="Logout"?"#ef4444":tc,fontFamily:"'Nunito',sans-serif",transition:"all .15s",textAlign:"left" }}
                onMouseEnter={e=>e.currentTarget.style.background=lbl==="Logout"?"rgba(239,68,68,.1)":D?"rgba(255,255,255,.06)":"#f8fafc"} onMouseLeave={e=>e.currentTarget.style.background="none"}>
                  {ico} {lbl}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   SIDEBAR
════════════════════════════════════════════════════════════════ */
export function Sidebar({ cfg, activePage, onNavigate, open, onToggle, darkMode }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const school = useSchoolSettings();
  const D = darkMode; const C = cfg.color;

  const handleLogout = async () => {
    try { await logout(); } catch(e) {}
    navigate('/login');
  };

  return (
    <div style={{ position:"fixed",top:0,left:0,bottom:0,zIndex:110,width:open?240:72,background:D?"rgba(8,8,18,.98)":"#fafbfd",backdropFilter:"blur(24px)",borderRight:`1px solid ${D?"rgba(255,255,255,.07)":"#e8ecf2"}`,boxShadow:open?(D?"4px 0 32px rgba(0,0,0,.15)":"4px 0 24px rgba(0,0,0,.06)"):(D?"2px 0 12px rgba(0,0,0,.08)":"2px 0 8px rgba(0,0,0,.03)"),transition:"width .3s cubic-bezier(.4,0,.2,1)",display:"flex",flexDirection:"column",overflow:"visible",fontFamily:"'Nunito',sans-serif" }}>

      <div style={{ padding:"14px 12px",borderBottom:`1px solid ${D?"rgba(255,255,255,.06)":"rgba(0,0,0,.05)"}`,flexShrink:0,height:72,display:"flex",flexDirection:"column",justifyContent:"center",overflow:"hidden" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10,justifyContent:open?"flex-start":"center" }}>
          {open ? (
            <>
              <div style={{ width:42,height:42,borderRadius:13,background:school.schoolLogo?'transparent':cfg.gradient,display:"flex",alignItems:"center",justifyContent:"center",fontSize:21,boxShadow:`0 4px 14px ${C}44`,flexShrink:0,overflow:'hidden' }}>{school.schoolLogo ? <img src={school.schoolLogo} alt="" style={{ width:'100%',height:'100%',objectFit:'cover' }}/> : '🏫'}</div>
              <div style={{ flex:1,overflow:"hidden" }}><div style={{ fontFamily:cfg.fontHead,fontSize:15,color:D?"#fff":"#1e293b",whiteSpace:"nowrap",lineHeight:1.2 }}>{school.schoolName || 'City Pride School'}</div></div>
              <button onClick={onToggle} title="Minimize sidebar"
                style={{ width:28,height:28,borderRadius:9,border:`1px solid ${D?"rgba(255,255,255,.12)":"rgba(0,0,0,.08)"}`,background:D?"rgba(255,255,255,.06)":"rgba(0,0,0,.03)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .2s",color:D?"rgba(255,255,255,.5)":"#94a3b8",fontSize:13 }}
                onMouseEnter={e=>{e.currentTarget.style.background=C+"22";e.currentTarget.style.borderColor=C+"55";e.currentTarget.style.color=C;}}
                onMouseLeave={e=>{e.currentTarget.style.background=D?"rgba(255,255,255,.06)":"rgba(0,0,0,.03)";e.currentTarget.style.borderColor=D?"rgba(255,255,255,.12)":"rgba(0,0,0,.08)";e.currentTarget.style.color=D?"rgba(255,255,255,.5)":"#94a3b8";}}>
                <span style={{ display:"inline-block",transition:"transform .3s",transform:"rotate(0deg)",fontSize:12 }}>◀</span>
              </button>
            </>
          ) : (
            <button onClick={onToggle} title="Expand sidebar"
              style={{ width:42,height:42,borderRadius:13,background:D?"rgba(255,255,255,.06)":"rgba(0,0,0,.04)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .2s",color:D?"rgba(255,255,255,.8)":"#1e293b",border:`1px solid ${D?"rgba(255,255,255,.12)":"rgba(0,0,0,.08)"}` }}
              onMouseEnter={e=>{e.currentTarget.style.background=C+"22";e.currentTarget.style.borderColor=C+"55";e.currentTarget.style.color=C;}}
              onMouseLeave={e=>{e.currentTarget.style.background=D?"rgba(255,255,255,.06)":"rgba(0,0,0,.04)";e.currentTarget.style.borderColor=D?"rgba(255,255,255,.12)":"rgba(0,0,0,.08)";e.currentTarget.style.color=D?"rgba(255,255,255,.8)":"#1e293b";}}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            </button>
          )}
        </div>
      </div>

      <div style={{ flex:1,overflowY:"auto",padding:"12px 10px",overflowX:"hidden" }}>
        {cfg.navItems.map((item,idx)=>{
          const act = activePage===item.id;
          return (
            <button key={item.id} onClick={()=>onNavigate(item.id)}
            style={{ width:"100%",display:"flex",alignItems:"center",gap:12,padding:open?"11px 14px":"11px 0",justifyContent:open?"flex-start":"center",borderRadius:14,border:"none",cursor:"pointer",background:act?C+"18":"transparent",borderLeft:act?`3px solid ${C}`:"3px solid transparent",marginBottom:4,transition:"all .2s",animation:`sidebarItem .4s ease ${idx*.04}s both`,position:"relative" }}
            onMouseEnter={e=>{if(!act){e.currentTarget.style.background=C+"10";e.currentTarget.style.transform="translateX(3px)";}}}
            onMouseLeave={e=>{if(!act){e.currentTarget.style.background="transparent";e.currentTarget.style.transform="none";}}}>
              <span style={{ fontSize:20,flexShrink:0,filter:act?`drop-shadow(0 0 6px ${C})`:"none",transition:"filter .2s" }}>{item.i}</span>
              {open && <span style={{ fontSize:13,fontWeight:act?800:700,color:act?C:D?"rgba(255,255,255,.65)":"#475569",whiteSpace:"nowrap",overflow:"hidden" }}>{item.l}</span>}
              {!open && <div className="sb-tip" style={{ position:"absolute",left:60,background:D?"#1e293b":"#334155",color:"#fff",padding:"6px 12px",borderRadius:8,fontSize:12,fontWeight:800,opacity:0,pointerEvents:"none",transition:"opacity .2s, transform .2s",transform:"translateX(-5px)",whiteSpace:"nowrap",zIndex:1000,boxShadow:"0 4px 12px rgba(0,0,0,.2)" }}>{item.l}</div>}
              {open&&act && <div style={{ marginLeft:"auto",width:6,height:6,borderRadius:"50%",background:C,boxShadow:`0 0 8px ${C}` }}/>}
            </button>
          );
        })}
      </div>

      <div style={{ padding:"12px 10px",borderTop:`1px solid ${D?"rgba(255,255,255,.06)":"rgba(0,0,0,.05)"}`,flexShrink:0 }}>
        <button onClick={handleLogout} style={{ position:"relative",width:"100%",display:"flex",alignItems:"center",gap:12,padding:open?"11px 14px":"11px 0",justifyContent:open?"flex-start":"center",borderRadius:14,border:"none",cursor:"pointer",background:"rgba(239,68,68,.08)",color:"#ef4444",fontSize:13,fontWeight:800,fontFamily:"'Nunito',sans-serif",transition:"all .2s" }}
        onMouseEnter={e=>e.currentTarget.style.background="rgba(239,68,68,.18)"} onMouseLeave={e=>e.currentTarget.style.background="rgba(239,68,68,.08)"}>
          <span style={{ display:"flex",alignItems:"center",justifyContent:"center",width:24,height:24,flexShrink:0 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          </span>
          {open && "Logout"}
          {!open && <div className="sb-tip" style={{ position:"absolute",left:60,background:"#ef4444",color:"#fff",padding:"6px 12px",borderRadius:8,fontSize:12,fontWeight:800,opacity:0,pointerEvents:"none",transition:"opacity .2s, transform .2s",transform:"translateX(-5px)",whiteSpace:"nowrap",zIndex:1000,boxShadow:"0 4px 12px rgba(239,68,68,.3)" }}>Logout</div>}
        </button>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   DASHBOARD LAYOUT — wraps Sidebar + Navbar + content area
════════════════════════════════════════════════════════════════ */
export function DashboardLayout({ children, cfg: baseCfg }) {
  const { user } = useAuth();
  const { darkMode: dark, toggle: toggleDark } = useTheme();
  const school = useSchoolSettings();
  
  // Override the role's default color with the global school theme color
  const cfg = { ...baseCfg, color: school.themeColor || baseCfg.color };

  const [sideOpen, setSideOpen] = useState(true);
  const [activePage, setActivePage] = useState("home");
  const [bannerStats, setBannerStats] = useState(null);
  const [bannerMeta, setBannerMeta] = useState(null);
  const [bannerMood, setBannerMood] = useState(null);
  const [bannerMoodCb, setBannerMoodCb] = useState(null);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [activePage]);

  const displayUser = { name: user?.name || 'User', role: user?.role || 'student', profilePhoto: user?.profilePhoto || '' };

  return (
    <div style={{ minHeight:"100vh",background:dark?cfg.bg:"#f8f9fc",fontFamily:"'Nunito',sans-serif",transition:"background .4s" }}>
      <style>{GF}{`
        @keyframes bannerIn{from{opacity:0;transform:scale(.97) translateY(-12px)}to{opacity:1;transform:scale(1) translateY(0)}}
        @keyframes mascotPop{0%,100%{transform:translateY(0) rotate(-3deg) scale(1)}50%{transform:translateY(-10px) rotate(3deg) scale(1.05)}}
        @keyframes floatB{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
        @keyframes sidebarItem{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:translateX(0)}}
        @keyframes dropDown{from{opacity:0;transform:translateY(-8px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes filterDrop{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes cardIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulseGlow{0%,100%{opacity:.7;transform:scale(1)}50%{opacity:1;transform:scale(1.4)}}
        button:hover .sb-tip{opacity:1 !important; transform:translateX(0) !important;}
      `}</style>
      <Sidebar cfg={cfg} activePage={activePage} onNavigate={setActivePage} open={sideOpen} onToggle={()=>setSideOpen(p=>!p)} darkMode={dark} />
      <Navbar  user={displayUser} cfg={cfg} activePage={activePage} darkMode={dark} onToggleDark={toggleDark} sidebarOpen={sideOpen} onNavigate={setActivePage} />
      <div style={{ marginLeft:sideOpen?240:72,paddingTop:64,transition:"margin-left .3s cubic-bezier(.4,0,.2,1)",minHeight:"100vh" }}>
        <div style={{ maxWidth:1200,margin:"0 auto",padding:"30px 26px" }}>
          {activePage === 'profile' ? (
            <ProfilePage cfg={cfg} darkMode={dark} />
          ) : activePage === 'settings' ? (
            <SettingsPage cfg={cfg} darkMode={dark} />
          ) : (
            <>
              {activePage !== 'rewards' && (
                <WelcomeBanner activePage={activePage} user={displayUser} cfg={cfg} darkMode={dark} dynamicStats={bannerStats} dynamicMeta={bannerMeta} moodData={bannerMood} onMoodSelect={bannerMoodCb} />
              )}
              {typeof children === 'function' ? children({ user: displayUser, cfg, darkMode: dark, activePage, setBannerStats, setBannerMeta, setBannerMood, setBannerMoodCb, onToggleDark: toggleDark }) : children}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
