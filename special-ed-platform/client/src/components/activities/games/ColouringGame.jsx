import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ═══════════════════════════════════════════════════════════
   🎨 COLOURING GAME ENGINE v3 — Unique Visuals Per Activity
   Big zones, no scroll, SVG illustrations, child-friendly
═══════════════════════════════════════════════════════════ */

const COLORS = ['#ef4444','#f59e0b','#10b981','#3b82f6','#7c3aed','#ec4899','#f97316','#06b6d4','#84cc16','#a855f7'];
const CNAMES = ['Red','Yellow','Green','Blue','Purple','Pink','Orange','Cyan','Lime','Violet'];
const RAINBOW = [{n:'Red',c:'#ef4444'},{n:'Orange',c:'#f97316'},{n:'Yellow',c:'#facc15'},{n:'Green',c:'#22c55e'},{n:'Blue',c:'#3b82f6'},{n:'Indigo',c:'#6366f1'},{n:'Violet',c:'#8b5cf6'}];

function rng(seed, i = 0) { return (((seed * 9301 + (i+1) * 49297) % 233280) / 233280); }
function seed(t) { return t.split('').reduce((a,c) => a + c.charCodeAt(0), 0); }

/* ── SVG Shape Paths (viewBox 0 0 100 100) ── */
const SVG_PATHS = {
  cat: "M30,85 Q15,85 15,70 L15,45 Q15,30 25,25 L20,10 L35,22 Q45,18 55,18 Q65,18 75,22 L80,10 L75,25 Q85,30 85,45 L85,70 Q85,85 70,85 Z M35,50 A5,5 0 1,0 45,50 A5,5 0 1,0 35,50 M55,50 A5,5 0 1,0 65,50 A5,5 0 1,0 55,50 M45,60 Q50,65 55,60",
  dog: "M25,80 L25,50 Q25,30 40,25 L35,12 Q50,20 60,25 Q75,30 75,50 L75,80 Q75,88 65,88 L60,88 L60,70 L40,70 L40,88 L35,88 Q25,88 25,80 Z M35,45 A4,4 0 1,0 43,45 A4,4 0 1,0 35,45 M57,45 A4,4 0 1,0 65,45 A4,4 0 1,0 57,45 M45,55 Q50,60 55,55",
  rabbit: "M35,90 Q25,90 25,75 L25,55 Q25,40 35,35 L32,5 Q37,0 40,5 L42,30 Q48,28 52,28 L58,5 Q63,0 68,5 L65,35 Q75,40 75,55 L75,75 Q75,90 65,90 Z M38,52 A4,4 0 1,0 46,52 A4,4 0 1,0 38,52 M54,52 A4,4 0 1,0 62,52 A4,4 0 1,0 54,52",
  elephant: "M20,80 L20,55 Q20,30 40,25 L40,15 Q42,10 45,15 L48,25 Q55,22 65,25 Q82,30 82,55 L82,65 L90,75 Q92,80 88,82 L82,80 L82,85 Q82,90 75,90 L70,90 L70,80 L55,80 L55,90 L50,90 Q42,90 42,85 L42,80 L30,80 L30,90 Q25,90 20,85 Z M35,45 A4,4 0 1,0 43,45",
  butterfly: "M50,15 L50,90 M50,30 Q20,10 15,35 Q10,55 35,50 Q25,55 20,75 Q25,90 50,70 M50,30 Q80,10 85,35 Q90,55 65,50 Q75,55 80,75 Q75,90 50,70",
  fish: "M15,50 Q15,25 40,25 Q65,25 75,40 L90,30 L85,50 L90,70 L75,60 Q65,75 40,75 Q15,75 15,50 Z M30,45 A4,4 0 1,0 38,45 A4,4 0 1,0 30,45",
  flower: "M50,55 A18,18 0 1,1 50,19 A18,18 0 1,1 82,37 A18,18 0 1,1 68,73 A18,18 0 1,1 32,73 A18,18 0 1,1 18,37 A18,18 0 1,1 50,55 Z M50,70 L50,95 M40,80 L50,75 M60,85 L50,78",
  tulip: "M42,45 Q35,20 50,10 Q65,20 58,45 Z M50,45 L50,90 M35,70 Q50,60 50,75 M65,75 Q50,65 50,78",
  candle: "M45,40 L55,40 L58,85 L42,85 Z M50,40 Q45,25 50,15 Q55,25 50,40 M42,85 L58,85 Q60,90 40,90 Z",
  santa: "M30,90 Q30,60 50,55 Q70,60 70,90 Z M35,55 Q35,35 50,30 Q65,35 65,55 Z M50,30 Q40,25 42,18 Q50,10 58,18 Q60,25 50,30 M40,45 A3,3 0 1,0 46,45 M54,45 A3,3 0 1,0 60,45",
  house: "M15,55 L50,20 L85,55 L85,90 L15,90 Z M40,90 L40,65 L60,65 L60,90 M30,70 L30,60 L38,60 L38,70 Z M62,70 L62,60 L70,60 L70,70 Z",
  tree: "M50,15 L20,50 L30,50 L10,80 L90,80 L70,50 L80,50 Z M45,80 L45,95 L55,95 L55,80",
  sun: "M50,30 A20,20 0 1,0 50,70 A20,20 0 1,0 50,30 M50,10 L50,20 M50,80 L50,90 M10,50 L20,50 M80,50 L90,50 M22,22 L30,30 M70,30 L78,22 M22,78 L30,70 M70,70 L78,78",
  vase: "M35,25 L30,25 Q25,25 28,40 L32,60 Q28,80 35,90 L65,90 Q72,80 68,60 L72,40 Q75,25 70,25 L65,25 Q60,15 50,15 Q40,15 35,25 Z",
  star5: "M50,5 L61,35 L95,35 L68,55 L79,90 L50,68 L21,90 L32,55 L5,35 L39,35 Z",
  apple: "M50,15 Q55,5 60,12 Q75,18 80,35 Q85,60 70,80 Q55,95 50,90 Q45,95 30,80 Q15,60 20,35 Q25,18 40,12 Q45,5 50,15 Z M50,15 L55,5",
  heart: "M50,85 Q15,60 15,35 Q15,15 30,15 Q45,15 50,30 Q55,15 70,15 Q85,15 85,35 Q85,60 50,85 Z",
};

/* ── Scene Layouts ── */
const SCENES = {
  default: [
    { name:'Sky', path:'M0,0 L100,0 L100,50 L0,50 Z', x:0, y:0, w:100, h:50 },
    { name:'Sun', path:SVG_PATHS.sun, x:70, y:5, w:25, h:25 },
    { name:'House', path:SVG_PATHS.house, x:10, y:30, w:35, h:35 },
    { name:'Tree', path:SVG_PATHS.tree, x:55, y:28, w:22, h:30 },
    { name:'Grass', path:'M0,58 L100,58 L100,100 L0,100 Z', x:0, y:58, w:100, h:42 },
    { name:'Flower', path:SVG_PATHS.flower, x:82, y:55, w:15, h:20 },
  ],
  classroom: [
    { name:'Wall', path:'M0,0 L100,0 L100,65 L0,65 Z', x:0, y:0, w:100, h:65 },
    { name:'Board', path:'M20,8 L80,8 L80,35 L20,35 Z', x:20, y:8, w:60, h:27 },
    { name:'Desk', path:'M10,65 L90,65 L90,78 L10,78 Z', x:10, y:65, w:80, h:13 },
    { name:'Chair', path:'M30,78 L40,78 L40,95 L30,95 Z', x:30, y:78, w:10, h:17 },
    { name:'Book', path:'M55,68 L70,68 L70,76 L55,76 Z', x:55, y:68, w:15, h:8 },
    { name:'Floor', path:'M0,78 L100,78 L100,100 L0,100 Z', x:0, y:78, w:100, h:22 },
  ],
  park: [
    { name:'Sky', path:'M0,0 L100,0 L100,40 L0,40 Z', x:0, y:0, w:100, h:40 },
    { name:'Sun', path:SVG_PATHS.sun, x:75, y:3, w:20, h:20 },
    { name:'Tree', path:SVG_PATHS.tree, x:5, y:20, w:25, h:30 },
    { name:'Bench', path:'M40,52 L65,52 L65,60 L40,60 Z', x:40, y:52, w:25, h:8 },
    { name:'Pond', path:'M60,70 A18,10 0 1,0 96,70 A18,10 0 1,0 60,70', x:60, y:62, w:36, h:16 },
    { name:'Grass', path:'M0,55 L100,55 L100,100 L0,100 Z', x:0, y:55, w:100, h:45 },
    { name:'Flower', path:SVG_PATHS.flower, x:32, y:60, w:12, h:16 },
  ],
};

/* ═══ ACTIVITY DATA GENERATORS ═══ */

function getAnimalZones(title, diff) {
  const t = title.toLowerCase();
  const animals = ['cat','dog','rabbit','elephant','butterfly','fish'];
  const count = diff === 'beginner' ? 4 : diff === 'medium' ? 5 : 6;
  const numC = diff === 'beginner' ? 4 : 6;
  const s = seed(title);
  return animals.slice(0, count).map((a, i) => {
    const ci = Math.floor(rng(s, i) * numC);
    return { id: i, svgPath: SVG_PATHS[a], icon: {cat:'🐱',dog:'🐶',rabbit:'🐰',elephant:'🐘',butterfly:'🦋',fish:'🐟'}[a], name: a.charAt(0).toUpperCase()+a.slice(1), targetColor: COLORS[ci], targetName: CNAMES[ci], filled: false, userColor: null, isFree: t.includes('free') };
  });
}

function getOutlineZones(title, diff) {
  const t = title.toLowerCase();
  let items;
  if (t.includes('candle') || t.includes('santa') || t.includes('flower')) {
    items = [
      { path: SVG_PATHS.candle, name: 'Candle', icon: '🕯️' },
      { path: SVG_PATHS.santa, name: 'Santa', icon: '🎅' },
      { path: SVG_PATHS.flower, name: 'Flower', icon: '🌸' },
      { path: SVG_PATHS.star5, name: 'Star', icon: '⭐' },
    ];
  } else {
    items = [
      { path: SVG_PATHS.heart, name: 'Heart', icon: '❤️' },
      { path: SVG_PATHS.star5, name: 'Star', icon: '⭐' },
      { path: SVG_PATHS.apple, name: 'Apple', icon: '🍎' },
      { path: SVG_PATHS.tulip, name: 'Tulip', icon: '🌷' },
      { path: SVG_PATHS.vase, name: 'Vase', icon: '🏺' },
      { path: SVG_PATHS.fish, name: 'Fish', icon: '🐟' },
    ];
  }
  const count = diff === 'beginner' ? 4 : diff === 'medium' ? 5 : 6;
  const numC = diff === 'beginner' ? 4 : 6;
  const s = seed(title);
  const isFree = t.includes('free') || t.includes('bold') || t.includes('outline');
  return items.slice(0, count).map((it, i) => {
    const ci = Math.floor(rng(s, i) * numC);
    return { id: i, svgPath: it.path, icon: it.icon, name: it.name, targetColor: isFree ? null : COLORS[ci], targetName: isFree ? null : CNAMES[ci], filled: false, userColor: null, isFree };
  });
}

function getShapeZones(title, diff) {
  const shapes = [
    { path: 'M50,10 A40,40 0 1,0 50,90 A40,40 0 1,0 50,10', name: 'Circle', icon: '⭕' },
    { path: 'M10,10 L90,10 L90,90 L10,90 Z', name: 'Square', icon: '⬜' },
    { path: 'M50,10 L90,90 L10,90 Z', name: 'Triangle', icon: '🔺' },
    { path: SVG_PATHS.star5, name: 'Star', icon: '⭐' },
    { path: SVG_PATHS.heart, name: 'Heart', icon: '❤️' },
    { path: 'M50,10 L90,50 L50,90 L10,50 Z', name: 'Diamond', icon: '💎' },
  ];
  const count = diff === 'beginner' ? 4 : diff === 'medium' ? 5 : 6;
  const numC = diff === 'beginner' ? 4 : 6;
  const s = seed(title);
  return shapes.slice(0, count).map((sh, i) => {
    const ci = Math.floor(rng(s, i) * numC);
    return { id: i, svgPath: sh.path, icon: sh.icon, name: sh.name, targetColor: COLORS[ci], targetName: CNAMES[ci], filled: false, userColor: null };
  });
}

function getSymmetryZones(title, diff) {
  const t = title.toLowerCase();
  let thingPath = SVG_PATHS.apple, thingName = 'Apple', thingIcon = '🍎';
  if (t.includes('banana')) { thingPath = "M30,80 Q20,50 35,25 Q50,5 70,20 Q65,25 55,30 Q40,40 35,75 Z"; thingName = 'Banana'; thingIcon = '🍌'; }
  if (t.includes('pepper')) { thingPath = "M45,10 Q50,5 55,10 L55,15 Q70,20 75,40 Q80,65 65,85 Q50,95 35,85 Q20,65 25,40 Q30,20 45,15 Z"; thingName = 'Pepper'; thingIcon = '🌶️'; }
  const size = diff === 'advanced' ? 4 : 3;
  const numC = diff === 'beginner' ? 3 : 5;
  const s = seed(title);
  const isMulti = t.includes('multi');
  const zones = [];
  if (isMulti) {
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
      const refR = r < size/2 ? r : size-1-r, refC = c < size/2 ? c : size-1-c;
      const ci = Math.floor(rng(s, refR*size+refC) * numC);
      const isRef = r < size/2 && c < size/2;
      zones.push({ id: r*size+c, targetColor: COLORS[ci], targetName: CNAMES[ci], filled: isRef, userColor: isRef ? COLORS[ci] : null, isReference: isRef, row: r, col: c });
    }
  } else {
    for (let r = 0; r < size; r++) for (let c = 0; c < 2; c++) {
      const ci = Math.floor(rng(s, r) * numC);
      const isRef = c === 0;
      zones.push({ id: r*2+c, targetColor: COLORS[ci], targetName: CNAMES[ci], filled: isRef, userColor: isRef ? COLORS[ci] : null, isReference: isRef, row: r, col: c });
    }
  }
  return { zones, cols: isMulti ? size : 2, thingPath, thingName, thingIcon };
}

function getMathZones(title, diff) {
  const t = title.toLowerCase();
  const count = diff === 'beginner' ? 4 : diff === 'medium' ? 6 : 8;
  const numC = diff === 'beginner' ? 3 : diff === 'medium' ? 4 : 6;
  const s = seed(title);
  const legend = [];
  for (let i = 0; i < numC; i++) legend.push({ ans: i+2, color: COLORS[i], name: CNAMES[i] });
  const zones = [];
  for (let i = 0; i < count; i++) {
    const tAns = Math.floor(rng(s,i)*numC)+2;
    let label;
    if (t.includes('fraction')) { const d=2+Math.floor(rng(s,i+50)*3); label=`${tAns*d}÷${d}`; }
    else if (t.includes('multi')) { const b=2+Math.floor(rng(s,i+50)*3); label=`${Math.max(1,Math.round(tAns/b))}×${b}`; }
    else { const a=Math.floor(rng(s,i+50)*tAns); label=`${a}+${tAns-a}`; }
    zones.push({ id: i, targetColor: COLORS[tAns-2], targetName: CNAMES[tAns-2], label, filled: false, userColor: null });
  }
  return { zones, legend };
}

function getCodeZones(title, diff) {
  const t = title.toLowerCase();
  const count = diff === 'beginner' ? 4 : diff === 'medium' ? 6 : 8;
  const numC = diff === 'beginner' ? 3 : diff === 'medium' ? 4 : 6;
  const s = seed(title);
  const symbols = t.includes('cipher') ? ['★','◆','▲','■','●','♦'] : t.includes('word') ? ['Sky','Leaf','Sun','Rose','Sea','Gem'] : ['A','B','C','D','E','F'];
  const codeMap = [];
  for (let i = 0; i < numC; i++) codeMap.push({ code: symbols[i], color: COLORS[i], name: CNAMES[i] });
  const zones = [];
  for (let i = 0; i < count; i++) {
    const ci = Math.floor(rng(s,i)*numC);
    zones.push({ id: i, targetColor: codeMap[ci].color, targetName: codeMap[ci].name, label: codeMap[ci].code, filled: false, userColor: null });
  }
  return { zones, codeMap };
}

/* ═══ DETECT VARIANT ═══ */
function detect(title) {
  const t = title.toLowerCase();
  if (t.includes('rainbow')) return 'rainbow';
  if (t.includes('symmetry') || t.includes('multi-layer')) return 'symmetry';
  if (t.includes('scene') || t.includes('classroom') || t.includes('park') || t.includes('multi-zone')) return 'scene';
  if (t.includes('mosaic') || t.includes('mandala') || t.includes('stained') || t.includes('pointillism')) return 'mosaic';
  if (t.includes('gradient') || t.includes('shade') || t.includes('shading') || t.includes('theory') || t.includes('mixing')) return 'gradient';
  if (t.includes('map') || t.includes('complex illustration')) return 'map';
  if (t.includes('cipher') || t.includes('decod') || t.includes('letter code') || t.includes('word instruction')) return 'code';
  if (t.includes('addition') || t.includes('multiplication') || t.includes('fraction')) return 'math';
  if (t.includes('copy') || t.includes('reference') || t.includes('vase') || t.includes('matching from') || t.includes('matching basic')) return 'copyref';
  if (t.includes('pattern') || t.includes('brick') || t.includes('sequence')) return 'pattern';
  if (t.includes('grid')) return 'grid';
  if (t.includes('animal') || t.includes('free')) return 'animal';
  if (t.includes('candle') || t.includes('santa') || t.includes('flower') || t.includes('outline') || t.includes('bold')) return 'outline';
  if (t.includes('shape') || t.includes('basic')) return 'shape';
  if (t.includes('dot')) return 'dot';
  return 'shape';
}

/* ═══════════════════════════════════════════════════════════
   🎮 MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function ColouringGame({ activity, difficulty, title, onComplete, onCorrect, onWrong, paused }) {
  const variant = useMemo(() => detect(title), [title]);
  const [zones, setZones] = useState([]);
  const [selColor, setSelColor] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [done, setDone] = useState(false);
  const [rainbowIdx, setRainbowIdx] = useState(0);
  const [extraData, setExtraData] = useState({});

  // Generate data
  useEffect(() => {
    const s = seed(title);
    let z = [], extra = {};
    switch (variant) {
      case 'animal': z = getAnimalZones(title, difficulty); break;
      case 'outline': z = getOutlineZones(title, difficulty); break;
      case 'shape': z = getShapeZones(title, difficulty); break;
      case 'dot': z = getShapeZones(title, difficulty).map(zn => ({ ...zn, isDot: true })); break;
      case 'scene': { const t2 = title.toLowerCase(); const key = t2.includes('class') ? 'classroom' : t2.includes('park') ? 'park' : 'default'; const sc = SCENES[key]; const numC = difficulty==='beginner'?4:6; z = sc.map((s2,i) => ({ id:i, scenePart:s2, name:s2.name, targetColor:COLORS[Math.floor(rng(s,i)*numC)], targetName:CNAMES[Math.floor(rng(s,i)*numC)], filled:false, userColor:null })); break; }
      case 'rainbow': z = RAINBOW.map((r,i) => ({ id:i, targetColor:r.c, targetName:r.n, filled:false, userColor:null })); break;
      case 'symmetry': { const d = getSymmetryZones(title, difficulty); z = d.zones; extra = { cols: d.cols, thingIcon: d.thingIcon, thingName: d.thingName }; break; }
      case 'math': { const d = getMathZones(title, difficulty); z = d.zones; extra = { legend: d.legend }; break; }
      case 'code': { const d = getCodeZones(title, difficulty); z = d.zones; extra = { codeMap: d.codeMap }; break; }
      case 'copyref': {
        const count = difficulty==='beginner'?4:6;
        const numC = difficulty==='beginner'?3:5;
        const ref = [], blank = [];
        for (let i=0;i<count;i++) { const ci=Math.floor(rng(s,i)*numC); ref.push({id:i,targetColor:COLORS[ci],targetName:CNAMES[ci],filled:true,userColor:COLORS[ci],isReference:true,label:`${i+1}`}); blank.push({id:count+i,targetColor:COLORS[ci],targetName:CNAMES[ci],filled:false,userColor:null,isReference:false,label:`${i+1}`}); }
        z = [...ref,...blank]; extra = { refCount: count }; break;
      }
      case 'pattern': {
        const patLen = difficulty==='beginner'?2:3;
        const reps = 3; const numC = patLen+1;
        const pat = []; for(let i=0;i<patLen;i++) pat.push(Math.floor(rng(s,i)*numC));
        z = []; for(let i=0;i<patLen*reps;i++) { const ci=pat[i%patLen]; const isGap=i>=patLen*(reps-1); z.push({id:i,targetColor:COLORS[ci],targetName:CNAMES[ci],filled:!isGap,userColor:isGap?null:COLORS[ci],isReference:!isGap,label:isGap?'?':CNAMES[ci]}); }
        break;
      }
      case 'grid': {
        const sz = difficulty==='beginner'?3:4; const numC=difficulty==='beginner'?4:6;
        z=[]; for(let r=0;r<sz;r++) for(let c=0;c<sz;c++){const i=r*sz+c;const ci=Math.floor(rng(s,i)*numC);z.push({id:i,targetColor:COLORS[ci],targetName:CNAMES[ci],filled:false,userColor:null,label:CNAMES[ci]});}
        extra={cols:sz}; break;
      }
      case 'mosaic': {
        const sz = difficulty==='beginner'?4:5; const numC=difficulty==='beginner'?3:5;
        const t2=title.toLowerCase(); const isMandala=t2.includes('mandala');
        z=[]; for(let r=0;r<sz;r++) for(let c=0;c<sz;c++){const i=r*sz+c; let ci; if(isMandala){const dr=Math.abs(r-(sz-1)/2);const dc=Math.abs(c-(sz-1)/2);ci=Math.floor((dr+dc))%numC;}else{ci=Math.floor(rng(s,i)*numC);} z.push({id:i,targetColor:COLORS[ci],targetName:CNAMES[ci],filled:false,userColor:null,label:CNAMES[ci].charAt(0)});}
        extra={cols:sz}; break;
      }
      case 'gradient': {
        const t2=title.toLowerCase();
        if(t2.includes('theory')||t2.includes('mixing')){
          const mixes=[{a:'Red',b:'Yellow',r:'Orange',rc:'#f97316'},{a:'Blue',b:'Yellow',r:'Green',rc:'#22c55e'},{a:'Red',b:'Blue',r:'Purple',rc:'#8b5cf6'}];
          z=mixes.map((m,i)=>({id:i,targetColor:m.rc,targetName:m.r,label:`${m.a} + ${m.b} = ?`,filled:false,userColor:null}));
          extra={subType:'mixing'}; break;
        }
        const steps=difficulty==='beginner'?3:4; const bases=difficulty==='beginner'?2:3;
        z=[]; let id=0; const hues=[0,220,160];
        for(let b=0;b<bases;b++) for(let st=0;st<steps;st++){const l=25+(st/(steps-1))*50;const c=`hsl(${hues[b]},75%,${l}%)`;z.push({id:id++,targetColor:c,targetName:`Shade ${st+1}`,filled:false,userColor:null,label:`S${st+1}`,row:b,col:st});}
        extra={cols:steps,subType:'shading'}; break;
      }
      case 'map': {
        const regions=['North','South','East','West','Central','Coast','Forest','Hills','Lake'];
        const count=difficulty==='beginner'?4:difficulty==='medium'?6:8;
        const numC=difficulty==='beginner'?4:6;
        z=regions.slice(0,count).map((n,i)=>({id:i,targetColor:COLORS[Math.floor(rng(s,i)*numC)],targetName:CNAMES[Math.floor(rng(s,i)*numC)],filled:false,userColor:null,name:n}));
        break;
      }
      default: z = getShapeZones(title, difficulty);
    }
    setZones(z); setExtraData(extra); setSelColor(null); setCorrect(0); setWrong(0); setDone(false); setRainbowIdx(0);
  }, [title, difficulty, variant]);

  const fillable = useMemo(() => zones.filter(z => !z.isReference), [zones]);

  const handleClick = useCallback((id) => {
    if (paused || done || !selColor) return;
    setZones(prev => prev.map(z => {
      if (z.id !== id || z.filled || z.isReference) return z;
      if (z.isFree) { onCorrect?.(); setCorrect(p=>p+1); return {...z,filled:true,userColor:selColor}; }
      if (variant === 'rainbow') {
        if (id !== rainbowIdx || selColor !== RAINBOW[rainbowIdx].c) { onWrong?.(); setWrong(p=>p+1); return z; }
        onCorrect?.(); setCorrect(p=>p+1); setRainbowIdx(p=>p+1); return {...z,filled:true,userColor:selColor};
      }
      if (z.targetColor === selColor) { onCorrect?.(); setCorrect(p=>p+1); return {...z,filled:true,userColor:selColor}; }
      onWrong?.(); setWrong(p=>p+1); return z;
    }));
  }, [paused, done, selColor, onCorrect, onWrong, variant, rainbowIdx]);

  // Completion check
  useEffect(() => {
    if (zones.length === 0) return;
    const allFilled = zones.every(z => z.filled);
    if (allFilled && !done) {
      setDone(true);
      const total = fillable.length;
      const acc = Math.round((total / Math.max(1, total + wrong)) * 100);
      setTimeout(() => onComplete?.({ accuracy: acc, correct: total, total, completionRate: 100 }), 600);
    }
  }, [zones, done, fillable.length, wrong, onComplete]);

  // Palette
  const palette = useMemo(() => {
    if (variant === 'animal' || variant === 'outline') return COLORS.slice(0, 8);
    if (variant === 'rainbow') return RAINBOW.map(r => r.c);
    if (variant === 'gradient' && extraData.subType === 'mixing') return ['#f97316','#22c55e','#8b5cf6','#ef4444','#3b82f6','#facc15'];
    if (variant === 'gradient') return [...new Set(zones.map(z => z.targetColor))];
    return [...new Set(zones.filter(z=>!z.isReference).map(z=>z.targetColor))];
  }, [zones, variant, extraData]);

  const legend = useMemo(() => {
    if (variant === 'animal' || variant === 'outline') return null;
    if (extraData.codeMap) return null;
    if (extraData.legend) return null;
    if (variant === 'rainbow') return RAINBOW.map(r => ({ name: r.n, color: r.c }));
    const u = [...new Set(zones.filter(z=>!z.isReference&&!z.isFree).map(z=>z.targetName))].filter(Boolean);
    return u.length > 0 ? u.map(n => ({ name: n, color: COLORS[CNAMES.indexOf(n)] })) : null;
  }, [zones, variant, extraData]);

  /* ═══ RENDER ═══ */
  return (
    <div style={{ width:'100%', height:'100%', display:'flex', flexDirection:'column', overflow:'hidden', padding:'8px 12px', boxSizing:'border-box' }}>
      {/* Legend/Code Map — BIG for kids */}
      {extraData.codeMap && (
        <div style={{ display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap', marginBottom:8, flexShrink:0 }}>
          {extraData.codeMap.map(c => (
            <div key={c.code} style={{ display:'flex', alignItems:'center', gap:8, background:'rgba(255,255,255,.08)', borderRadius:14, padding:'8px 16px', fontSize:18, color:'#fff', fontWeight:800 }}>
              <span style={{ fontWeight:900, color:'#fbbf24', fontSize:22 }}>{c.code}</span><span style={{ fontSize:16 }}>=</span>
              <span style={{ width:28,height:28,borderRadius:8,background:c.color,display:'inline-block',border:'2.5px solid rgba(255,255,255,.2)',boxShadow:`0 0 8px ${c.color}40` }}/>
              <span style={{ fontWeight:900, fontSize:16 }}>{c.name}</span>
            </div>
          ))}
        </div>
      )}
      {extraData.legend && (
        <div style={{ display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap', marginBottom:8, flexShrink:0 }}>
          {extraData.legend.map(l => (
            <div key={l.ans} style={{ display:'flex', alignItems:'center', gap:8, background:'rgba(255,255,255,.08)', borderRadius:14, padding:'8px 16px', fontSize:18, color:'#fff', fontWeight:800 }}>
              <span style={{ fontWeight:900, color:'#fbbf24', fontSize:20 }}>={l.ans}</span><span style={{ fontSize:16 }}>→</span>
              <span style={{ width:28,height:28,borderRadius:8,background:l.color,display:'inline-block',border:'2.5px solid rgba(255,255,255,.2)' }}/>
              <span style={{ fontWeight:900, fontSize:16 }}>{l.name}</span>
            </div>
          ))}
        </div>
      )}
      {legend && (
        <div style={{ display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap', marginBottom:8, flexShrink:0 }}>
          {legend.map(l => (
            <div key={l.name} style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(255,255,255,.08)', borderRadius:12, padding:'6px 14px', fontSize:16, color:'#fff', fontWeight:800 }}>
              <span style={{ width:24,height:24,borderRadius:6,background:l.color,display:'inline-block',border:'2px solid rgba(255,255,255,.2)',boxShadow:`0 0 6px ${l.color}40` }}/>
              <span style={{ fontWeight:900 }}>{l.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Colour Palette — BIG buttons for easy tapping */}
      <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap', marginBottom:8, flexShrink:0 }}>
        {palette.map(c => (
          <motion.button key={c} whileHover={{scale:1.15,y:-3}} whileTap={{scale:0.88}}
            onClick={() => setSelColor(c)}
            style={{ width:52,height:52,borderRadius:14, border:selColor===c?'4px solid #fff':'2.5px solid rgba(255,255,255,.15)', background:c, cursor:'pointer', boxShadow:selColor===c?`0 0 22px ${c}88`:`0 2px 8px ${c}30`, position:'relative' }}>
            {selColor===c && <motion.div initial={{scale:0}} animate={{scale:1}} style={{ position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,color:'#fff',textShadow:'0 2px 6px rgba(0,0,0,.6)' }}>✓</motion.div>}
          </motion.button>
        ))}
      </div>
      {selColor && <div style={{ textAlign:'center', fontSize:18, color:'#fff', fontWeight:900, marginBottom:6, flexShrink:0 }}>🎨 {CNAMES[COLORS.indexOf(selColor)] || 'Selected'}</div>}

      {/* ═══ GAME AREA — Fills remaining space, no scroll ═══ */}
      <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', minHeight:0 }}>

        {/* ANIMAL / OUTLINE / SHAPE / DOT — SVG card layout */}
        {(variant==='animal'||variant==='outline'||variant==='shape'||variant==='dot') && (
          <div style={{ display:'grid', gridTemplateColumns:`repeat(${zones.length <= 4 ? 2 : 3}, 1fr)`, gap:12, width:'100%', maxWidth:520, alignContent:'center' }}>
            {zones.map(z => (
              <motion.div key={z.id} whileHover={!z.filled?{scale:1.06,y:-4}:{}} whileTap={!z.filled?{scale:0.93}:{}}
                onClick={() => handleClick(z.id)}
                style={{ aspectRatio:'1', borderRadius:20, background:z.filled?z.userColor:'rgba(255,255,255,.04)', border:`3px ${z.filled?'solid':'dashed'} ${z.filled?z.userColor+'aa':'rgba(255,255,255,.12)'}`, cursor:z.filled?'default':'pointer', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', position:'relative', boxShadow:z.filled?`0 6px 20px ${z.userColor}50`:'none', transition:'all .3s', overflow:'hidden', minHeight:0 }}>
                {!z.filled && z.svgPath && (
                  <svg viewBox="0 0 100 100" style={{ width:'55%', height:'55%' }}>
                    <path d={z.svgPath} fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
                {!z.filled && !z.svgPath && <div style={{ fontSize:44 }}>{z.icon||'⬜'}</div>}
                {!z.filled && <div style={{ fontSize:16, fontWeight:900, color:'rgba(255,255,255,.6)', marginTop:4, textAlign:'center', lineHeight:1.1 }}>{z.isFree ? z.name : z.targetName}</div>}
                {z.filled && <motion.div initial={{scale:0,rotate:-180}} animate={{scale:1,rotate:0}} style={{ fontSize:40 }}>✨</motion.div>}
                {z.filled && <div style={{ fontSize:14, fontWeight:900, color:'rgba(255,255,255,.8)', marginTop:2 }}>{z.name}</div>}
              </motion.div>
            ))}
          </div>
        )}

        {/* SCENE — Full SVG scene illustration */}
        {variant==='scene' && (
          <svg viewBox="0 0 100 100" style={{ width:'100%', maxWidth:550, height:'auto', maxHeight:'100%' }}>
            {zones.map(z => (
              <g key={z.id} onClick={() => handleClick(z.id)} style={{ cursor:z.filled?'default':'pointer' }}>
                <path d={z.scenePart.path} fill={z.filled?z.userColor:'rgba(255,255,255,.06)'} stroke={z.filled?z.userColor+'88':'rgba(255,255,255,.2)'} strokeWidth="0.8" style={{ transition:'fill .3s' }}/>
                {!z.filled && (
                  <>
                    <text x={z.scenePart.x+z.scenePart.w/2} y={z.scenePart.y+z.scenePart.h/2-2.5} textAnchor="middle" dominantBaseline="central" fill="rgba(255,255,255,.8)" fontSize="5" fontWeight="900" fontFamily="Fredoka One, cursive">{z.name}</text>
                    <text x={z.scenePart.x+z.scenePart.w/2} y={z.scenePart.y+z.scenePart.h/2+3} textAnchor="middle" dominantBaseline="central" fill="#fbbf24" fontSize="4.5" fontWeight="900">🎨 {z.targetName}</text>
                  </>
                )}
                {z.filled && (
                  <text x={z.scenePart.x+z.scenePart.w/2} y={z.scenePart.y+z.scenePart.h/2} textAnchor="middle" dominantBaseline="central" fill="rgba(255,255,255,.9)" fontSize="5" fontWeight="900">✅ {z.name}</text>
                )}
              </g>
            ))}
          </svg>
        )}

        {/* RAINBOW — Big arc strips */}
        {variant==='rainbow' && (
          <div style={{ display:'flex', gap:8, alignItems:'flex-end', justifyContent:'center', height:'80%' }}>
            {zones.map((z,i) => (
              <motion.div key={z.id} whileHover={!z.filled?{scale:1.06,y:-6}:{}} whileTap={!z.filled?{scale:0.92}:{}}
                onClick={() => handleClick(z.id)}
                style={{ width:70, height:`${50+i*7}%`, borderRadius:'40px 40px 8px 8px', background:z.filled?z.userColor:'rgba(255,255,255,.06)', border:`3px ${z.filled?'solid':'dashed'} ${z.filled?z.userColor:(i===rainbowIdx?'#fbbf24':'rgba(255,255,255,.1)')}`, cursor:z.filled?'default':'pointer', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', boxShadow:z.filled?`0 4px 16px ${z.userColor}50`:(i===rainbowIdx?'0 0 14px rgba(251,191,36,.3)':'none'), transition:'all .3s' }}>
                {!z.filled && <div style={{ fontSize:16, fontWeight:900, color:i===rainbowIdx?'#fbbf24':'rgba(255,255,255,.5)', textShadow:i===rainbowIdx?'0 0 8px rgba(251,191,36,.4)':'none' }}>{z.targetName}</div>}
                {z.filled && <motion.div initial={{scale:0}} animate={{scale:1}} style={{fontSize:32}}>✨</motion.div>}
              </motion.div>
            ))}
          </div>
        )}

        {/* SYMMETRY — Split with reference */}
        {variant==='symmetry' && (
          <div style={{ display:'grid', gridTemplateColumns:`repeat(${extraData.cols||2}, 1fr)`, gap:10, width:'100%', maxWidth:400 }}>
            {zones.map(z => (
              <motion.div key={z.id} whileHover={!z.filled&&!z.isReference?{scale:1.06}:{}} whileTap={!z.filled&&!z.isReference?{scale:0.92}:{}}
                onClick={() => handleClick(z.id)}
                style={{ aspectRatio:'1', borderRadius:16, background:z.filled?z.userColor:'rgba(255,255,255,.06)', border:`3px ${z.filled||z.isReference?'solid':'dashed'} ${z.isReference?z.userColor+'60':z.filled?z.userColor:'rgba(255,255,255,.12)'}`, cursor:z.filled||z.isReference?'default':'pointer', display:'flex', alignItems:'center', justifyContent:'center', position:'relative', boxShadow:z.filled?`0 4px 14px ${z.userColor}40`:'none' }}>
                {z.isReference && <div style={{ position:'absolute',top:4,right:4,fontSize:12,background:'rgba(16,185,129,.3)',borderRadius:6,padding:'2px 8px',color:'#34d399',fontWeight:900 }}>REF</div>}
                {!z.filled&&!z.isReference && <div style={{ fontSize:36, color:'rgba(255,255,255,.25)' }}>?</div>}
                {z.filled && <motion.div initial={{scale:0}} animate={{scale:1}} style={{fontSize:32}}>✨</motion.div>}
              </motion.div>
            ))}
          </div>
        )}

        {/* COPY-REF — Top reference, bottom blank */}
        {variant==='copyref' && (
          <div style={{ width:'100%', maxWidth:420 }}>
            <div style={{ fontSize:16, fontWeight:900, color:'rgba(255,255,255,.5)', textAlign:'center', marginBottom:6, letterSpacing:1.5 }}>📋 REFERENCE</div>
            <div style={{ display:'grid', gridTemplateColumns:`repeat(${Math.min(extraData.refCount||4,4)}, 1fr)`, gap:10, padding:10, background:'rgba(16,185,129,.06)', borderRadius:16, border:'2px dashed rgba(16,185,129,.25)', marginBottom:10 }}>
              {zones.filter(z=>z.isReference).map(z => (
                <div key={z.id} style={{ aspectRatio:'1', borderRadius:14, background:z.userColor, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:900, color:'#fff', border:'2.5px solid rgba(255,255,255,.2)', boxShadow:`0 4px 12px ${z.userColor}40` }}>{z.label}</div>
              ))}
            </div>
            <div style={{ fontSize:16, fontWeight:900, color:'rgba(255,255,255,.5)', textAlign:'center', marginBottom:6, letterSpacing:1.5 }}>🎨 YOUR COPY</div>
            <div style={{ display:'grid', gridTemplateColumns:`repeat(${Math.min(extraData.refCount||4,4)}, 1fr)`, gap:10 }}>
              {zones.filter(z=>!z.isReference).map(z => (
                <motion.div key={z.id} whileHover={!z.filled?{scale:1.06}:{}} whileTap={!z.filled?{scale:0.92}:{}}
                  onClick={() => handleClick(z.id)}
                  style={{ aspectRatio:'1', borderRadius:14, background:z.filled?z.userColor:'rgba(255,255,255,.06)', border:`3px ${z.filled?'solid':'dashed'} ${z.filled?z.userColor:'rgba(255,255,255,.12)'}`, cursor:z.filled?'default':'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  {!z.filled && <div style={{ fontSize:24, fontWeight:900, color:'rgba(255,255,255,.35)' }}>{z.label}</div>}
                  {z.filled && <motion.div initial={{scale:0}} animate={{scale:1}} style={{fontSize:28}}>✨</motion.div>}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* GRID / MOSAIC / PATTERN / MATH / CODE / MAP / GRADIENT — Compact grid */}
        {['grid','mosaic','pattern','math','code','map','gradient'].includes(variant) && (
          <div style={{ display:'grid', gridTemplateColumns:`repeat(${extraData.cols || (zones.length<=4?2:zones.length<=9?3:4)}, 1fr)`, gap:variant==='mosaic'?4:10, width:'100%', maxWidth:variant==='mosaic'?400:480, alignContent:'center' }}>
            {zones.filter(z=>!z.isReference).map(z => (
              <motion.div key={z.id} whileHover={!z.filled?{scale:1.06,y:-3}:{}} whileTap={!z.filled?{scale:0.92}:{}}
                onClick={() => handleClick(z.id)}
                style={{ aspectRatio:'1', borderRadius:variant==='mosaic'?8:18, background:z.filled?z.userColor:'rgba(255,255,255,.05)', border:`${variant==='mosaic'?2:3}px ${z.filled?'solid':'dashed'} ${z.filled?z.userColor+'aa':'rgba(255,255,255,.12)'}`, cursor:z.filled?'default':'pointer', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', boxShadow:z.filled?`0 4px 14px ${z.userColor}40`:'none', transition:'all .3s' }}>
                {!z.filled && <div style={{ fontSize:variant==='mosaic'?14:18, fontWeight:900, color:'rgba(255,255,255,.6)', textAlign:'center', padding:4, lineHeight:1.2, wordBreak:'break-word' }}>{z.label || z.name || z.targetName}</div>}
                {!z.filled && variant==='map' && <div style={{ fontSize:26, marginBottom:2 }}>🗺️</div>}
                {z.filled && <motion.div initial={{scale:0,rotate:-180}} animate={{scale:1,rotate:0}} style={{fontSize:variant==='mosaic'?20:28}}>✨</motion.div>}
              </motion.div>
            ))}
            {/* Pattern reference */}
            {variant==='pattern' && zones.filter(z=>z.isReference).length > 0 && (
              <>
                {zones.filter(z=>z.isReference).map(z => (
                  <div key={z.id} style={{ aspectRatio:'1', borderRadius:18, background:z.userColor, border:`2.5px solid ${z.userColor}60`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, fontWeight:900, color:'rgba(255,255,255,.7)' }}>{z.label}</div>
                ))}
              </>
            )}
          </div>
        )}
      </div>

      {/* No colour selected prompt */}
      {!selColor && !done && (
        <motion.div animate={{scale:[1,1.04,1]}} transition={{duration:2,repeat:Infinity}}
          style={{ textAlign:'center', marginTop:8, fontSize:20, color:'#fbbf24', fontWeight:900, padding:'10px 18px', background:'rgba(251,191,36,.08)', borderRadius:14, border:'2px solid rgba(251,191,36,.15)', flexShrink:0, fontFamily:"'Fredoka One', cursive" }}>
          👆 Pick a colour above to start!
        </motion.div>
      )}
    </div>
  );
}
