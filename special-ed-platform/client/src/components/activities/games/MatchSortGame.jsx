import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ════════════════════════════════════════════════════════════════
   🧠 MATCH & SORT GAME ENGINE v2 — Premium, Activity-Specific
   Covers: Cognitive Skills (Matching & Sorting) — 37 activities
           Counting & Find the Odd One — 37 activities
   Big text, no scroll, unique visuals per activity title
════════════════════════════════════════════════════════════════ */

const SETS = {
  fruits: [
    {e:'🍎',n:'Apple'},{e:'🍌',n:'Banana'},{e:'🍇',n:'Grapes'},{e:'🍊',n:'Orange'},
    {e:'🍓',n:'Strawberry'},{e:'🍑',n:'Peach'},{e:'🍒',n:'Cherry'},{e:'🥝',n:'Kiwi'},
    {e:'🍍',n:'Pineapple'},{e:'🍋',n:'Lemon'},{e:'🥭',n:'Mango'},{e:'🫐',n:'Blueberry'},
  ],
  vegetables: [
    {e:'🥕',n:'Carrot'},{e:'🥦',n:'Broccoli'},{e:'🌽',n:'Corn'},{e:'🥒',n:'Cucumber'},
    {e:'🍅',n:'Tomato'},{e:'🧅',n:'Onion'},{e:'🥬',n:'Lettuce'},{e:'🫑',n:'Pepper'},
  ],
  animals: [
    {e:'🐶',n:'Dog'},{e:'🐱',n:'Cat'},{e:'🐟',n:'Fish'},{e:'🐰',n:'Rabbit'},
    {e:'🐘',n:'Elephant'},{e:'🦁',n:'Lion'},{e:'🐢',n:'Turtle'},{e:'🐦',n:'Bird'},
    {e:'🐻',n:'Bear'},{e:'🦊',n:'Fox'},{e:'🐸',n:'Frog'},{e:'🐮',n:'Cow'},
  ],
  shapes: [
    {e:'🔴',n:'Circle'},{e:'🟡',n:'Square'},{e:'🔺',n:'Triangle'},
    {e:'🔷',n:'Diamond'},{e:'⬜',n:'Rectangle'},{e:'⭐',n:'Star'},{e:'❤️',n:'Heart'},{e:'⬡',n:'Hexagon'},
  ],
  transport: [
    {e:'🚗',n:'Car'},{e:'🚌',n:'Bus'},{e:'✈️',n:'Plane'},{e:'🚢',n:'Ship'},
    {e:'🚂',n:'Train'},{e:'🚁',n:'Helicopter'},{e:'🚲',n:'Bicycle'},{e:'🏍️',n:'Motorcycle'},
  ],
  food: [
    {e:'🍕',n:'Pizza'},{e:'🍔',n:'Burger'},{e:'🌮',n:'Taco'},{e:'🍦',n:'Ice Cream'},
    {e:'🍩',n:'Donut'},{e:'🧁',n:'Cupcake'},{e:'🥗',n:'Salad'},{e:'🍝',n:'Pasta'},
  ],
  bodyParts: [
    {e:'👋',n:'Hand'},{e:'👁️',n:'Eye'},{e:'👂',n:'Ear'},{e:'👃',n:'Nose'},
    {e:'👄',n:'Mouth'},{e:'🦶',n:'Foot'},{e:'🦵',n:'Knee'},{e:'💪',n:'Arm'},
  ],
  colors: [
    {e:'🔴',n:'Red'},{e:'🔵',n:'Blue'},{e:'🟢',n:'Green'},{e:'🟡',n:'Yellow'},
    {e:'🟣',n:'Purple'},{e:'🟠',n:'Orange'},{e:'⚫',n:'Black'},{e:'⚪',n:'White'},
  ],
  objects: [
    {e:'✏️',n:'Pencil'},{e:'📚',n:'Books'},{e:'🎒',n:'Bag'},{e:'⌚',n:'Watch'},
    {e:'🔑',n:'Key'},{e:'💡',n:'Bulb'},{e:'🎵',n:'Music'},{e:'🏀',n:'Ball'},
  ],
  toys: [
    {e:'🧸',n:'Teddy'},{e:'🎮',n:'Game'},{e:'🪀',n:'Yo-yo'},{e:'🎨',n:'Art'},
    {e:'🧩',n:'Puzzle'},{e:'🎯',n:'Dart'},{e:'🪁',n:'Kite'},{e:'🎪',n:'Circus'},
  ],
};

const HOMES = {'🐶':'🏠 House','🐱':'🏡 Home','🐟':'🌊 Water','🐰':'🕳️ Burrow','🐘':'🌿 Jungle','🦁':'🏜️ Savanna','🐢':'🏝️ Beach','🐦':'🪹 Nest','🐻':'🏔️ Cave','🐮':'🏠 Farm'};
const FOOD_MAP = {'🐶':'🦴 Bone','🐱':'🐟 Fish','🐟':'🪱 Worm','🐰':'🥕 Carrot','🐘':'🥜 Peanut','🦁':'🥩 Meat','🐢':'🥬 Lettuce','🐦':'🌾 Seed','🐻':'🍯 Honey','🐮':'🌾 Hay'};
const CROSS_SECTIONS = {'🍎':'🍎→⬡','🍊':'🍊→⭕','🍌':'🍌→🟡','🥝':'🥝→🟢','🍓':'🍓→🔴','🍑':'🍑→🟠'};
const SHADOWS = {'🐶':'🐕‍🦺','🐱':'🐈‍⬛','🐰':'🐇','🐘':'🦣','🦁':'🦁','🐦':'🕊️'};
const ITEM_COLORS = {'🍎':'🔴','🍓':'🔴','🍒':'🔴','🍅':'🔴','🍌':'🟡','🍋':'🟡','☀️':'🟡','🌻':'🟡','🍏':'🟢','🐸':'🟢','🐢':'🟢','🥦':'🟢','🫐':'🔵','🐟':'🔵','💧':'🔵','🍆':'🟣','🍇':'🟣','🍊':'🟠','🥕':'🟠','🏀':'🟠','🐻':'🟤','🐵':'🟤','⚫':'⚫','🕷️':'⚫','⚪':'⚪','🐰':'⚪','☁️':'⚪'};

function rng(seed) { let s=seed; return()=>{s=(s*9301+49297)%233280;return s/233280;}; }
function shuf(arr,r){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function sd(t){return t.split('').reduce((a,c)=>a+c.charCodeAt(0),0);}

/* ═══ VARIANT DETECTION for all 37 Cognitive + 37 Counting activities ═══ */
function detect(title, cat) {
  const t = (title+' '+cat).toLowerCase();
  // Cognitive Skills specific
  if (t.includes('shadow')) return 'shadow';
  if (t.includes('animal to home') || t.includes('animal to food')) return 'match-context';
  if (t.includes('animal to colour') || t.includes('fruit to colour')) return 'match-color';
  if (t.includes('cross-section')) return 'cross-section';
  if (t.includes('basket') || t.includes('inside')) return 'match-container';
  if (t.includes('crossed lines')) return 'crossed-lines';
  if (t.includes('same-or-different') || t.includes('spot') || t.includes('difference')) return 'spot-diff';
  if (t.includes('image') && t.includes('word') && t.includes('chain')) return 'chain';
  if (t.includes('analogy') || t.includes('a:b')) return 'analogy';
  if (t.includes('matrix') || t.includes('2x2')) return 'matrix';
  if (t.includes('cause') && t.includes('effect')) return 'cause-effect';
  if (t.includes('concept') && t.includes('definition')) return 'concept-def';
  if (t.includes('multi-clue') || t.includes('association')) return 'association';
  if (t.includes('spatial') || t.includes('relationship')) return 'spatial';
  if (t.includes('abstract') && t.includes('odd')) return 'odd-one-out';
  if (t.includes('pattern') && t.includes('rule')) return 'pattern-rule';
  if (t.includes('visual') && t.includes('sequence')) return 'visual-seq';
  if (t.includes('multi-category') || t.includes('complex category') || t.includes('multi-step sort')) return 'multi-sort';
  if (t.includes('category') && t.includes('sort')) return 'sorting';
  if (t.includes('food vs') || t.includes('non-food')) return 'sorting';
  if (t.includes('sort')) return 'sorting';
  // Counting specific
  if (t.includes('odd') || t.includes('different')) return 'odd-one-out';
  if (t.includes('tally')) return 'tally';
  if (t.includes('skip count')) return 'skip-count';
  if (t.includes('more') || t.includes('less') || t.includes('compare')) return 'compare';
  if (t.includes('bar graph') || t.includes('pie chart') || t.includes('graph')) return 'graph';
  if (t.includes('pattern') || t.includes('next') || t.includes('sequence')) return 'pattern';
  if (t.includes('number bond') || t.includes('add')) return 'number-bond';
  if (t.includes('count')) return 'counting';
  if (t.includes('match')) return 'match-pairs';
  return 'match-pairs';
}

function pickSet(title) {
  const t = title.toLowerCase();
  if (t.includes('fruit')) return 'fruits';
  if (t.includes('vegetab')) return 'vegetables';
  if (t.includes('animal') || t.includes('shadow')) return 'animals';
  if (t.includes('shape') || t.includes('abstract')) return 'shapes';
  if (t.includes('transport') || t.includes('vehicle')) return 'transport';
  if (t.includes('food')) return 'food';
  if (t.includes('body') || t.includes('part')) return 'bodyParts';
  if (t.includes('colour') || t.includes('color')) return 'colors';
  if (t.includes('toy') || t.includes('element')) return 'toys';
  return 'objects';
}

/* ═══ ROUND GENERATORS ═══ */
function genRounds(title, diff, cat) {
  const variant = detect(title, cat);
  const setKey = pickSet(title);
  const items = SETS[setKey] || SETS.objects;
  const r = rng(sd(title));
  const cnt = diff==='beginner'?4 : diff==='medium'?6 : 8;
  const rounds = [];

  for (let i = 0; i < cnt; i++) {
    const pool = shuf(items, r);

    switch (variant) {
      case 'match-pairs': {
        const n = diff==='beginner'?3:diff==='medium'?4:5;
        const p = pool.slice(0,n);
        rounds.push({ type:'match-pairs', left:shuf(p.map((x,j)=>({...x,id:`l${i}-${j}`})),r), right:shuf(p.map((x,j)=>({...x,id:`r${i}-${j}`})),r), q:`Match each ${setKey.slice(0,-1)} to its pair!` });
        break;
      }
      case 'match-color': {
        // Only use objects that have a specific real-world color mapping
        const allColored = [].concat(...Object.values(SETS)).filter(x => ITEM_COLORS[x.e]);
        const n = diff==='beginner'?3:4;
        const chosen = shuf(allColored, r).slice(0, n);
        const left = shuf(chosen.map((x,j)=>({...x,id:`l${i}-${j}`})), r);
        const right = shuf(chosen.map((x,j)=>{
          const colHex = ITEM_COLORS[x.e];
          const colObj = SETS.colors.find(c=>c.e===colHex) || {e:colHex, n:'Color'};
          return { e:colObj.e, n:colObj.n, target:x.n, id:`r${i}-${j}` };
        }), r);
        rounds.push({ type:'match-pairs', left, right, q:'Match each item to its REAL colour!' });
        break;
      }
      case 'cross-section': {
        const valid = Object.keys(CROSS_SECTIONS);
        const n = diff==='beginner'?3:4;
        const fruits = shuf(SETS.fruits.filter(f=>valid.includes(f.e)), r).slice(0, n);
        const left = shuf(fruits.map((x,j)=>({...x,id:`l${i}-${j}`})), r);
        const right = shuf(fruits.map((x,j)=>{
          const str = CROSS_SECTIONS[x.e] || x.e;
          const crossEmoji = str.split('→')[1] || str;
          return { e:crossEmoji, n:'Inside', target:x.n, id:`r${i}-${j}` };
        }), r);
        rounds.push({ type:'match-pairs', left, right, q:'Match the fruit to its inside!' });
        break;
      }
      case 'match-context': {
        const t2 = title.toLowerCase();
        const animals = shuf(SETS.animals,r).slice(0,diff==='beginner'?3:4);
        const map = t2.includes('food') ? FOOD_MAP : HOMES;
        const left = animals.map((a,j)=>({...a,id:`l${i}-${j}`}));
        const right = shuf(animals.map((a,j)=>({e:(map[a.e]||'🏠').split(' ')[0],n:a.n,id:`r${i}-${j}`})),r);
        rounds.push({ type:'match-pairs', left, right, q:t2.includes('food')?'Match animal to its food!':'Match animal to its home!' });
        break;
      }
      case 'shadow': {
        const n = diff==='beginner'?3:4;
        const anims = pool.slice(0,n);
        const left = anims.map((a,j)=>({...a,id:`l${i}-${j}`}));
        const right = shuf(anims.map((a,j)=>({e:'⬛',n:a.n,id:`r${i}-${j}`,shadowOf:a.e})),r);
        rounds.push({ type:'shadow', left, right, q:'Match each to its shadow!' });
        break;
      }
      case 'odd-one-out': {
        const main=pool[0], odd=pool[1];
        const n = diff==='beginner'?4:diff==='medium'?5:6;
        const opts = Array(n-1).fill(null).map((_,j)=>({...main,id:`${i}-${j}`}));
        const oi = Math.floor(r()*n);
        opts.splice(oi,0,{...odd,id:`${i}-odd`,isOdd:true});
        rounds.push({ type:'odd-one-out', options:opts, correctIdx:oi, q:'🔍 Find the different one!' });
        break;
      }
      case 'counting': {
        const item=pool[0];
        const count = 2+Math.floor(r()*(diff==='beginner'?6:12));
        const choices = shuf([count,count+1,Math.max(1,count-1),count+2],r).slice(0,4);
        if(!choices.includes(count)) choices[0]=count;
        rounds.push({ type:'counting', item, count, choices:shuf(choices,r), q:`How many ${item.n}s can you count?` });
        break;
      }
      case 'sorting': {
        const s1=shuf(SETS.fruits,r).slice(0,3).map(x=>({...x,bucket:'Fruits 🍎'}));
        const s2=shuf(SETS.animals,r).slice(0,3).map(x=>({...x,bucket:'Animals 🐾'}));
        rounds.push({ type:'sorting', items:shuf([...s1,...s2],r), buckets:['Fruits 🍎','Animals 🐾'], q:'Sort each item into the right group!' });
        break;
      }
      case 'multi-sort': {
        const s1=shuf(SETS.fruits,r).slice(0,2).map(x=>({...x,bucket:'Fruits 🍎'}));
        const s2=shuf(SETS.animals,r).slice(0,2).map(x=>({...x,bucket:'Animals 🐾'}));
        const s3=shuf(SETS.transport,r).slice(0,2).map(x=>({...x,bucket:'Transport 🚗'}));
        rounds.push({ type:'sorting', items:shuf([...s1,...s2,...s3],r), buckets:['Fruits 🍎','Animals 🐾','Transport 🚗'], q:'Sort into 3 groups!' });
        break;
      }
      case 'pattern': {
        const seq=pool.slice(0,3);
        const pat=[...seq,...seq,seq[0]];
        const ans=seq[1];
        const opts=shuf([ans,pool[3],pool[4],pool[5]],r).slice(0,4);
        if(!opts.find(o=>o.n===ans.n)) opts[0]=ans;
        rounds.push({ type:'pattern', sequence:pat.slice(0,-1), answer:ans, options:shuf(opts,r), q:'What comes next? 🤔' });
        break;
      }
      case 'compare': {
        const a=1+Math.floor(r()*8), b=1+Math.floor(r()*8);
        rounds.push({ type:'compare', a, b, item:pool[0], answer:a>b?'Group A':a<b?'Group B':'Equal', q:`Which group has MORE ${pool[0].n}s?` });
        break;
      }
      case 'analogy': {
        // Logical Analogy: Animal -> Food  OR  Animal -> Home
        const maps = [HOMES, FOOD_MAP];
        const relMap = maps[Math.floor(r() * 2)];
        const relName = relMap === HOMES ? 'lives in' : 'eats';
        
        // Pick 2 distinct animals
        const validAnims = SETS.animals.filter(anim => relMap[anim.e]);
        const chosen = shuf(validAnims, r).slice(0, 2);
        const a1 = chosen[0], a2 = chosen[1];
        
        // Get their pairs
        const parseMapStr = (str) => ({ e: str.split(' ')[0], n: str.split(' ')[1] });
        const b1 = parseMapStr(relMap[a1.e]);
        const b2 = parseMapStr(relMap[a2.e]);
        
        // Distractors
        const allVals = Object.keys(relMap).map(k => parseMapStr(relMap[k]));
        const distractors = shuf(allVals.filter(v => v.e !== b2.e), r).slice(0, 3);
        const opts = shuf([b2, ...distractors], r);
        
        rounds.push({ type:'analogy', a1, b1, a2, answer:b2, options:opts, q:`${a1.e} ${relName} ${b1.e} ... so ${a2.e} ${relName} ?` });
        break;
      }
      case 'cause-effect': {
        const pairs = [{e:'🌧️',n:'Rain',eff:{e:'☂️',n:'Umbrella'}},{e:'🔥',n:'Fire',eff:{e:'💨',n:'Smoke'}},{e:'❄️',n:'Cold',eff:{e:'🧥',n:'Coat'}},{e:'☀️',n:'Sun',eff:{e:'😎',n:'Sunglasses'}}];
        const pair = pairs[i%pairs.length];
        const opts = shuf([pair.eff,{e:'🎵',n:'Music'},{e:'📚',n:'Books'},{e:'🏀',n:'Ball'}],r);
        if(!opts.find(o=>o.n===pair.eff.n)) opts[0]=pair.eff;
        rounds.push({ type:'cause-effect', cause:pair, options:opts, q:`What happens because of ${pair.e} ${pair.n}?` });
        break;
      }
      case 'spot-diff': {
        // Complex Spot the Difference: N items from one category, 1 item from a completely DIFFERENT category
        const categories = Object.keys(SETS);
        const mainCat = shuf(categories, r)[0];
        const oddCat = shuf(categories.filter(c => c !== mainCat), r)[0];
        
        const count = diff === 'beginner' ? 3 : diff === 'medium' ? 4 : 5;
        const mainItems = shuf(SETS[mainCat], r).slice(0, count);
        const oddItem = shuf(SETS[oddCat], r)[0];
        
        const diffIdx = Math.floor(r() * (count + 1));
        const optsArray = [...mainItems];
        optsArray.splice(diffIdx, 0, { ...oddItem, isDiff: true });
        
        const finalOpts = optsArray.map((opt, j) => ({ ...opt, id: `${i}-${j}` }));
        
        rounds.push({ type:'odd-one-out', options:finalOpts, correctIdx:diffIdx, q:`🔍 Spot the one that doesn't belong!` });
        break;
      }
      case 'tally': {
        const count = 3+Math.floor(r()*10);
        const opts = shuf([count,count+1,Math.max(1,count-1),count+2],r).slice(0,4);
        if(!opts.includes(count)) opts[0]=count;
        rounds.push({ type:'tally', count, options:shuf(opts,r), q:'Count the tally marks!' });
        break;
      }
      case 'skip-count': {
        const by=[2,5,10][Math.floor(r()*3)];
        const start=Math.floor(r()*5)*by;
        const seq=Array.from({length:5},(_,j)=>start+j*by);
        const mi=2+Math.floor(r()*2);
        const ans=seq[mi];
        const opts=shuf([ans,ans+by,Math.max(0,ans-by),ans+by*2],r).slice(0,4);
        if(!opts.includes(ans)) opts[0]=ans;
        rounds.push({ type:'skip-count', sequence:seq, missingIdx:mi, answer:ans, options:shuf(opts,r), q:`Skip counting by ${by}. What's missing?` });
        break;
      }
      default: {
        const n=diff==='beginner'?3:4;
        const p=pool.slice(0,n);
        rounds.push({ type:'match-pairs', left:shuf(p.map((x,j)=>({...x,id:`l${i}-${j}`})),r), right:shuf(p.map((x,j)=>({...x,id:`r${i}-${j}`})),r), q:'Match each pair!' });
      }
    }
  }
  return rounds;
}

/* ═══════════════════════════════════════════════════════════
   🎮 MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function MatchSortGame({ activity, difficulty, title, category, onComplete, onCorrect, onWrong, paused }) {
  const rounds = useMemo(() => genRounds(title, difficulty, category), [title, difficulty, category]);
  const [ri, setRi] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [showNext, setShowNext] = useState(false);

  const round = rounds[ri];
  if (!round) return null;

  const handleCorrect = useCallback(() => {
    setCorrect(p=>p+1);
    onCorrect?.();
  }, [onCorrect]);

  const handleWrong = useCallback(() => {
    setWrong(p=>p+1);
    onWrong?.();
  }, [onWrong]);

  const advance = useCallback(() => {
    if (ri+1 >= rounds.length) {
      const acc = Math.round((correct / Math.max(1, correct + wrong)) * 100);
      onComplete?.({ accuracy: acc, correct, total: correct + wrong });
    } else {
      setRi(p=>p+1); setAnswered(false); setShowNext(false);
    }
  }, [ri, rounds.length, correct, wrong, onComplete]);

  const pick = useCallback((choice, ok) => {
    if (paused || answered) return;
    setAnswered(true);
    if (ok) { handleCorrect(); } else { handleWrong(); }
    setShowNext(true);
    setTimeout(() => {
      if (ri+1 >= rounds.length) {
        const finalCor = correct + (ok ? 1 : 0);
        const finalWr = wrong + (ok ? 0 : 1);
        const acc = Math.round((finalCor / Math.max(1, finalCor + finalWr)) * 100);
        onComplete?.({ accuracy: acc, correct: finalCor, total: finalCor + finalWr });
      }
    }, 800);
  }, [paused, answered, ri, rounds.length, correct, wrong, handleCorrect, handleWrong, onComplete]);

  return (
    <div style={{ width:'100%', height:'100%', display:'flex', flexDirection:'column', overflow:'hidden', padding:'8px 12px', boxSizing:'border-box' }}>
      {/* Progress */}
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6, flexShrink:0 }}>
        <div style={{ flex:1, height:8, background:'rgba(255,255,255,.06)', borderRadius:99, overflow:'hidden' }}>
          <motion.div animate={{ width:`${((ri+1)/rounds.length)*100}%` }} style={{ height:'100%', borderRadius:99, background:'linear-gradient(90deg,#7c3aed,#a855f7)' }} />
        </div>
        <div style={{ fontSize:16, fontWeight:900, color:'rgba(255,255,255,.5)' }}>{ri+1}/{rounds.length}</div>
      </div>

      {/* Question */}
      <div style={{ fontSize:22, fontWeight:900, color:'#fff', textAlign:'center', marginBottom:10, flexShrink:0, fontFamily:"'Fredoka One', cursive" }}>
        {round.q}
      </div>

      {/* Game Area */}
      <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', minHeight:0 }}>
        <AnimatePresence mode="wait">
          <motion.div key={ri} initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}}
            style={{ width:'100%', display:'flex', justifyContent:'center' }}>
            {round.type === 'odd-one-out' && (
              <div style={{ display:'grid', gridTemplateColumns:`repeat(${Math.min(round.options.length,3)},1fr)`, gap:14, maxWidth:460, width:'100%' }}>
                {round.options.map((o,i) => (
                  <motion.button key={o.id} whileHover={{scale:1.06,y:-4}} whileTap={{scale:0.92}}
                    disabled={answered} onClick={()=>pick(i,o.isOdd||o.isDiff)}
                    style={{ padding:18, borderRadius:22, border:answered?`4px solid ${o.isOdd||o.isDiff?'#10b981':'rgba(255,255,255,.08)'}`:'3px solid rgba(255,255,255,.1)', background:answered&&(o.isOdd||o.isDiff)?'rgba(16,185,129,.12)':'rgba(255,255,255,.04)', cursor:answered?'default':'pointer', textAlign:'center' }}>
                    <div style={{ fontSize:52 }}>{o.e}</div>
                    <div style={{ fontSize:16, fontWeight:900, color:'#fff', marginTop:6 }}>{o.n}</div>
                    {answered&&(o.isOdd||o.isDiff) && <motion.div initial={{scale:0}} animate={{scale:1}} style={{ fontSize:20, marginTop:4 }}>✅</motion.div>}
                  </motion.button>
                ))}
              </div>
            )}

            {round.type === 'counting' && (
              <div style={{ textAlign:'center', maxWidth:460 }}>
                <div style={{ display:'flex', flexWrap:'wrap', gap:8, justifyContent:'center', marginBottom:20, maxWidth:360, margin:'0 auto 20px' }}>
                  {Array.from({length:round.count},(_,i) => (
                    <motion.span key={i} initial={{scale:0}} animate={{scale:1}} transition={{delay:i*0.04}}
                      style={{ fontSize:36 }}>{round.item.e}</motion.span>
                  ))}
                </div>
                <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
                  {round.choices.map((n,i) => (
                    <motion.button key={i} whileHover={{scale:1.1,y:-3}} whileTap={{scale:0.9}}
                      disabled={answered} onClick={()=>pick(n,n===round.count)}
                      style={{ width:72,height:72, borderRadius:20, fontSize:28, fontWeight:900, border:answered?`4px solid ${n===round.count?'#10b981':'#ef4444'}`:'3px solid rgba(255,255,255,.1)', background:answered&&n===round.count?'rgba(16,185,129,.12)':'rgba(255,255,255,.04)', color:'#fff', cursor:answered?'default':'pointer', fontFamily:"'Baloo 2',cursive" }}>{n}</motion.button>
                  ))}
                </div>
              </div>
            )}

            {round.type === 'pattern' && (
              <div style={{ textAlign:'center' }}>
                <div style={{ display:'flex', gap:10, justifyContent:'center', marginBottom:20, alignItems:'center', flexWrap:'wrap' }}>
                  {round.sequence.map((s,i) => (
                    <span key={i} style={{ fontSize:44, background:'rgba(255,255,255,.06)', borderRadius:16, padding:'10px 14px' }}>{s.e}</span>
                  ))}
                  <span style={{ fontSize:44, background:'rgba(251,191,36,.08)', borderRadius:16, padding:'10px 14px', border:'3px dashed #fbbf24' }}>❓</span>
                </div>
                <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
                  {round.options.map((o,i) => (
                    <motion.button key={i} whileHover={{scale:1.1}} whileTap={{scale:0.9}}
                      disabled={answered} onClick={()=>pick(o,o.n===round.answer.n)}
                      style={{ padding:'14px 20px', borderRadius:18, fontSize:38, border:answered?`4px solid ${o.n===round.answer.n?'#10b981':'#ef4444'}`:'3px solid rgba(255,255,255,.1)', background:answered&&o.n===round.answer.n?'rgba(16,185,129,.12)':'rgba(255,255,255,.04)', cursor:answered?'default':'pointer' }}>{o.e}</motion.button>
                  ))}
                </div>
              </div>
            )}

            {round.type === 'compare' && (
              <div style={{ textAlign:'center' }}>
                <div style={{ display:'flex', gap:28, justifyContent:'center', marginBottom:20, alignItems:'center' }}>
                  <div style={{ textAlign:'center' }}>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:6, justifyContent:'center', maxWidth:140 }}>
                      {Array.from({length:round.a},(_,i)=><span key={i} style={{fontSize:30}}>{round.item.e}</span>)}
                    </div>
                    <div style={{ fontSize:18, fontWeight:900, color:'#fff', marginTop:8 }}>Group A: {round.a}</div>
                  </div>
                  <div style={{ fontSize:32, color:'#fbbf24', fontWeight:900 }}>VS</div>
                  <div style={{ textAlign:'center' }}>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:6, justifyContent:'center', maxWidth:140 }}>
                      {Array.from({length:round.b},(_,i)=><span key={i} style={{fontSize:30}}>{round.item.e}</span>)}
                    </div>
                    <div style={{ fontSize:18, fontWeight:900, color:'#fff', marginTop:8 }}>Group B: {round.b}</div>
                  </div>
                </div>
                <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
                  {['Group A','Equal','Group B'].map(label => {
                    const ans = round.a>round.b?'Group A':round.a<round.b?'Group B':'Equal';
                    return (
                      <motion.button key={label} whileHover={{scale:1.06}} whileTap={{scale:0.95}}
                        disabled={answered} onClick={()=>pick(label,label===ans)}
                        style={{ padding:'14px 24px', borderRadius:18, fontSize:18, fontWeight:900, border:answered?`4px solid ${label===ans?'#10b981':'#ef4444'}`:'3px solid rgba(255,255,255,.1)', background:answered&&label===ans?'rgba(16,185,129,.12)':'rgba(255,255,255,.04)', color:'#fff', cursor:answered?'default':'pointer' }}>{label}</motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {(round.type === 'analogy' || round.type === 'cause-effect') && (
              <div style={{ textAlign:'center' }}>
                {round.type === 'analogy' && (
                  <div style={{ display:'flex', gap:8, justifyContent:'center', marginBottom:16, alignItems:'center', flexWrap:'wrap' }}>
                    <span style={{ fontSize:38, background:'rgba(255,255,255,.06)', borderRadius:16, padding:'8px 12px' }}>{round.a1.e}</span>
                    <span style={{ fontSize:20, color:'#fbbf24', fontWeight:900 }}>→</span>
                    <span style={{ fontSize:38, background:'rgba(255,255,255,.06)', borderRadius:16, padding:'8px 12px' }}>{round.b1.e}</span>
                    <span style={{ fontSize:20, color:'rgba(255,255,255,.3)', fontWeight:900 }}>::</span>
                    <span style={{ fontSize:38, background:'rgba(255,255,255,.06)', borderRadius:16, padding:'8px 12px' }}>{round.a2.e}</span>
                    <span style={{ fontSize:20, color:'#fbbf24', fontWeight:900 }}>→</span>
                    <span style={{ fontSize:38, background:'rgba(251,191,36,.08)', borderRadius:16, padding:'8px 12px', border:'2px dashed #fbbf24' }}>❓</span>
                  </div>
                )}
                {round.type === 'cause-effect' && (
                  <div style={{ display:'flex', gap:12, justifyContent:'center', marginBottom:16, alignItems:'center' }}>
                    <div style={{ fontSize:48, background:'rgba(255,255,255,.06)', borderRadius:20, padding:14 }}>{round.cause.e}</div>
                    <div style={{ fontSize:24, color:'#fbbf24', fontWeight:900 }}>→</div>
                    <div style={{ fontSize:48, background:'rgba(251,191,36,.08)', borderRadius:20, padding:14, border:'3px dashed #fbbf24' }}>❓</div>
                  </div>
                )}
                <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
                  {round.options.map((o,i) => {
                    const isAns = round.type==='analogy' ? o.n===round.answer.n : o.n===round.cause.eff.n;
                    return (
                      <motion.button key={i} whileHover={{scale:1.1}} whileTap={{scale:0.9}}
                        disabled={answered} onClick={()=>pick(o,isAns)}
                        style={{ padding:'14px 20px', borderRadius:18, fontSize:38, border:answered?`4px solid ${isAns?'#10b981':'#ef4444'}`:'3px solid rgba(255,255,255,.1)', background:answered&&isAns?'rgba(16,185,129,.12)':'rgba(255,255,255,.04)', cursor:answered?'default':'pointer' }}>{o.e}</motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {round.type === 'tally' && (
              <div style={{ textAlign:'center' }}>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6, justifyContent:'center', marginBottom:20, maxWidth:320, margin:'0 auto 20px' }}>
                  {Array.from({length:round.count},(_,i) => {
                    const cross = (i+1)%5===0;
                    return <span key={i} style={{ fontSize:34, transform:cross?'rotate(-45deg)':'none', color:cross?'#fbbf24':'#fff', display:'inline-block' }}>|</span>;
                  })}
                </div>
                <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
                  {round.options.map((n,i) => (
                    <motion.button key={i} whileHover={{scale:1.1}} whileTap={{scale:0.9}}
                      disabled={answered} onClick={()=>pick(n,n===round.count)}
                      style={{ width:72,height:72, borderRadius:20, fontSize:28, fontWeight:900, border:answered?`4px solid ${n===round.count?'#10b981':'#ef4444'}`:'3px solid rgba(255,255,255,.1)', background:answered&&n===round.count?'rgba(16,185,129,.12)':'rgba(255,255,255,.04)', color:'#fff', cursor:answered?'default':'pointer', fontFamily:"'Baloo 2',cursive" }}>{n}</motion.button>
                  ))}
                </div>
              </div>
            )}

            {round.type === 'skip-count' && (
              <div style={{ textAlign:'center' }}>
                <div style={{ display:'flex', gap:10, justifyContent:'center', marginBottom:20, flexWrap:'wrap' }}>
                  {round.sequence.map((n,i) => (
                    <div key={i} style={{ width:68,height:68, borderRadius:18, display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, fontWeight:900, fontFamily:"'Baloo 2',cursive", background:i===round.missingIdx?'rgba(251,191,36,.08)':'rgba(255,255,255,.06)', border:i===round.missingIdx?'3px dashed #fbbf24':'2px solid rgba(255,255,255,.08)', color:i===round.missingIdx?'#fbbf24':'#fff' }}>{i===round.missingIdx?'?':n}</div>
                  ))}
                </div>
                <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
                  {round.options.map((n,i) => (
                    <motion.button key={i} whileHover={{scale:1.1}} whileTap={{scale:0.9}}
                      disabled={answered} onClick={()=>pick(n,n===round.answer)}
                      style={{ width:72,height:72, borderRadius:20, fontSize:26, fontWeight:900, border:answered?`4px solid ${n===round.answer?'#10b981':'#ef4444'}`:'3px solid rgba(255,255,255,.1)', background:answered&&n===round.answer?'rgba(16,185,129,.12)':'rgba(255,255,255,.04)', color:'#fff', cursor:answered?'default':'pointer', fontFamily:"'Baloo 2',cursive" }}>{n}</motion.button>
                  ))}
                </div>
              </div>
            )}

            {round.type === 'sorting' && (
              <SortRound round={round} onCorrect={handleCorrect} onWrong={handleWrong} onDone={advance} paused={paused} />
            )}

            {(round.type === 'match-pairs' || round.type === 'shadow') && (
              <MatchRound round={round} onCorrect={handleCorrect} onWrong={handleWrong} onDone={advance} paused={paused} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Next Button */}
      {showNext && ri+1 < rounds.length && (
        <motion.button initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} onClick={advance}
          style={{ marginTop:10, padding:'14px 36px', borderRadius:18, border:'none', background:'linear-gradient(135deg,#7c3aed,#a855f7)', color:'#fff', fontSize:18, fontWeight:900, cursor:'pointer', boxShadow:'0 4px 16px rgba(124,58,237,.4)', alignSelf:'center', flexShrink:0 }}>Next →</motion.button>
      )}
    </div>
  );
}

/* ═══ SORTING SUB-COMPONENT ═══ */
function SortRound({ round, onCorrect, onWrong, onDone, paused }) {
  const [remaining, setRemaining] = useState(round.items);
  const [buckets, setBuckets] = useState(Object.fromEntries(round.buckets.map(b=>[b,[]])));
  const [activeItem, setActiveItem] = useState(null);

  useEffect(()=>{ setRemaining(round.items); setBuckets(Object.fromEntries(round.buckets.map(b=>[b,[]]))); setActiveItem(null); },[round]);

  const handleSort = (item, bucket) => {
    if (paused) return;
    if (item.bucket === bucket) {
      onCorrect?.();
      setBuckets(p=>({...p,[bucket]:[...p[bucket],item]}));
      setRemaining(p=>p.filter(i=>i!==item));
      setActiveItem(null);
    } else { onWrong?.(); }
  };

  useEffect(()=>{ if(remaining.length===0) setTimeout(onDone,600); },[remaining]);

  return (
    <div style={{ width:'100%', maxWidth:520 }}>
      {/* Items to sort */}
      <div style={{ display:'flex', flexWrap:'wrap', gap:10, justifyContent:'center', marginBottom:16 }}>
        {remaining.map((item,i) => (
          <motion.button key={i} whileHover={{scale:1.08,y:-4}} whileTap={{scale:0.92}}
            onClick={()=>setActiveItem(item)}
            style={{ fontSize:42, padding:'10px 16px', background:activeItem===item?'rgba(124,58,237,.15)':'rgba(255,255,255,.06)', borderRadius:18, border:activeItem===item?'3px solid #7c3aed':'2px solid rgba(255,255,255,.1)', cursor:'pointer' }}>
            {item.e}
          </motion.button>
        ))}
      </div>
      {/* Buckets */}
      <div style={{ display:'flex', gap:14, justifyContent:'center' }}>
        {round.buckets.map(bucket => (
          <motion.div key={bucket} whileHover={activeItem?{scale:1.03,borderColor:'#7c3aed'}:{}}
            onClick={()=>activeItem&&handleSort(activeItem,bucket)}
            style={{ flex:1, maxWidth:200, minHeight:100, background:'rgba(255,255,255,.04)', borderRadius:20, padding:14, border:'3px dashed rgba(255,255,255,.15)', textAlign:'center', cursor:activeItem?'pointer':'default', transition:'border-color .2s' }}>
            <div style={{ fontSize:18, fontWeight:900, color:'#fbbf24', marginBottom:8 }}>{bucket}</div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6, justifyContent:'center' }}>
              {buckets[bucket]?.map((item,i) => <span key={i} style={{ fontSize:30 }}>{item.e}</span>)}
            </div>
          </motion.div>
        ))}
      </div>
      {activeItem && <div style={{ textAlign:'center', marginTop:10, fontSize:16, fontWeight:900, color:'#a78bfa' }}>👆 Tap a group to place {activeItem.e}</div>}
    </div>
  );
}

/* ═══ MATCH PAIRS SUB-COMPONENT ═══ */
function MatchRound({ round, onCorrect, onWrong, onDone, paused }) {
  const [selLeft, setSelLeft] = useState(null);
  const [matched, setMatched] = useState([]);

  useEffect(()=>{ setSelLeft(null); setMatched([]); },[round]);

  const handleRight = (right) => {
    if (paused || !selLeft) return;
    const isMatch = selLeft.n === (right.target || right.n);
    if (isMatch) { onCorrect?.(); setMatched(p=>[...p,selLeft.n]); }
    else { onWrong?.(); }
    setSelLeft(null);
  };

  useEffect(()=>{ if(matched.length>=round.left.length) setTimeout(onDone,600); },[matched]);

  const isShadow = round.type === 'shadow';

  return (
    <div style={{ display:'flex', gap:28, justifyContent:'center', alignItems:'flex-start', width:'100%', maxWidth:500 }}>
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        <div style={{ fontSize:14, fontWeight:900, color:'rgba(255,255,255,.4)', textAlign:'center', letterSpacing:1 }}>SELECT</div>
        {round.left.map(item => (
          <motion.button key={item.id} whileHover={{scale:1.06}} whileTap={{scale:0.95}}
            disabled={matched.includes(item.n)}
            onClick={()=>setSelLeft(item)}
            style={{ padding:'14px 20px', borderRadius:18, fontSize:36, cursor:matched.includes(item.n)?'default':'pointer', background:matched.includes(item.n)?'rgba(16,185,129,.1)':selLeft?.id===item.id?'rgba(124,58,237,.15)':'rgba(255,255,255,.06)', border:selLeft?.id===item.id?'3px solid #7c3aed':'2px solid rgba(255,255,255,.1)', opacity:matched.includes(item.n)?0.35:1, display:'flex', alignItems:'center', gap:10 }}>
            <span>{item.e}</span>
            <span style={{ fontSize:16, fontWeight:900, color:'#fff' }}>{item.n}</span>
          </motion.button>
        ))}
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        <div style={{ fontSize:14, fontWeight:900, color:'rgba(255,255,255,.4)', textAlign:'center', letterSpacing:1 }}>MATCH</div>
        {round.right.map(item => (
          <motion.button key={item.id} whileHover={{scale:1.06}} whileTap={{scale:0.95}}
            disabled={matched.includes(item.n)}
            onClick={()=>handleRight(item)}
            style={{ padding:'14px 20px', borderRadius:18, fontSize:36, cursor:matched.includes(item.n)?'default':'pointer', background:matched.includes(item.n)?'rgba(16,185,129,.1)':'rgba(255,255,255,.06)', border:'2px solid rgba(255,255,255,.1)', opacity:matched.includes(item.n)?0.35:1, display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ filter:isShadow?'contrast(0) brightness(0)':'none' }}>{item.shadowOf||item.e}</span>
            {!isShadow && <span style={{ fontSize:16, fontWeight:900, color:'#fff' }}>{item.n}</span>}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
