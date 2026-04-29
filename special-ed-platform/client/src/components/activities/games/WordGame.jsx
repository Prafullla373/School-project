import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ════════════════════════════════════════════════════════════════
   📚 WORD & PHONICS ENGINE v2 — Unique per activity
   Covers: Vocabulary & Word Building + Phonics & Reading
   Each activity name maps to a distinct visual + mechanic
════════════════════════════════════════════════════════════════ */

const D = {
  cvc: [
    {w:'CAT',e:'🐱'},{w:'BAT',e:'🦇'},{w:'DOG',e:'🐶'},{w:'SUN',e:'☀️'},
    {w:'CUP',e:'☕'},{w:'BUS',e:'🚌'},{w:'HAT',e:'🎩'},{w:'PIG',e:'🐷'},
    {w:'BED',e:'🛏️'},{w:'MAP',e:'🗺️'},{w:'PEN',e:'🖊️'},{w:'BOX',e:'📦'},
    {w:'RED',e:'🔴'},{w:'RUN',e:'🏃'},{w:'BIG',e:'🐘'},{w:'FAN',e:'🌀'},
  ],
  obj: [
    {w:'BALL',e:'🏀'},{w:'BOOK',e:'📚'},{w:'TREE',e:'🌲'},{w:'FISH',e:'🐟'},
    {w:'MOON',e:'🌙'},{w:'STAR',e:'⭐'},{w:'BIRD',e:'🐦'},{w:'CAKE',e:'🎂'},
    {w:'RAIN',e:'🌧️'},{w:'DOOR',e:'🚪'},{w:'LAMP',e:'💡'},{w:'FROG',e:'🐸'},
  ],
  body: [{w:'HEAD',e:'👤'},{w:'HAND',e:'✋'},{w:'FOOT',e:'🦶'},{w:'EYES',e:'👀'},{w:'NOSE',e:'👃'},{w:'LEGS',e:'🦵'},{w:'EARS',e:'👂'},{w:'ARMS',e:'💪'}],
  col: [{w:'RED',e:'🔴'},{w:'BLUE',e:'🔵'},{w:'GREEN',e:'🟢'},{w:'YELLOW',e:'🟡'},{w:'PINK',e:'💖'},{w:'ORANGE',e:'🟠'}],
  rhymes: [['cat','bat','hat','mat'],['dog','log','fog','hog'],['sun','run','fun','bun'],['bed','red','fed','led'],['ball','call','fall','tall'],['cake','lake','make','take'],['ring','sing','king','wing']],
  wordEmoji: {cat:'🐱',bat:'🦇',hat:'🎩',mat:'🧹',dog:'🐶',log:'🪵',fog:'🌫️',hog:'🐗',sun:'☀️',run:'🏃',fun:'🎉',bun:'🍞',bed:'🛏️',red:'🔴',fed:'🍽️',led:'💡',ball:'🏀',call:'📞',fall:'🍂',tall:'📏',cake:'🎂',lake:'🏞️',make:'🔨',take:'🤲',ring:'💍',sing:'🎤',king:'🤴',wing:'🪶',cup:'☕',bus:'🚌',pig:'🐷',pen:'🖊️',box:'📦',fan:'🌀',map:'🗺️',big:'🐘'},
  opp: [['hot','cold'],['big','small'],['up','down'],['fast','slow'],['happy','sad'],['day','night'],['tall','short'],['open','close'],['light','dark'],['new','old'],['soft','hard'],['wet','dry']],
  comp: [['sun','flower','🌻'],['rain','bow','🌈'],['cup','cake','🧁'],['foot','ball','⚽'],['snow','man','⛄'],['butter','fly','🦋'],['tooth','brush','🪥'],['pan','cake','🥞'],['fire','truck','🚒'],['bed','room','🛏️']],
  sent: [
    {s:'The ___ is red.',a:'apple',o:['apple','sky','grass','milk']},
    {s:'I can see the ___.',a:'moon',o:['moon','table','chair','book']},
    {s:'The cat sat on the ___.',a:'mat',o:['mat','bat','hat','rat']},
    {s:'Birds can ___ in the sky.',a:'fly',o:['fly','swim','dig','sit']},
    {s:'We drink ___ every day.',a:'water',o:['water','sand','rock','wood']},
    {s:'She went to ___ a book.',a:'read',o:['read','eat','sing','run']},
  ],
  sight: ['the','and','is','it','to','in','I','a','you','he','she','was','for','on','are','but','not','my','we','can','do','has','his','her','how','all','so','if','or','go'],
  wf: {'at':['cat','bat','hat','mat','rat','sat'],'in':['bin','din','fin','pin','tin','win'],'og':['dog','log','fog','hog','jog','bog'],'an':['can','fan','man','pan','ran','van'],'ig':['big','dig','fig','jig','pig','wig']},
  pre: [{p:'un',b:'happy',r:'unhappy',m:'not happy'},{p:'re',b:'do',r:'redo',m:'do again'},{p:'pre',b:'view',r:'preview',m:'view before'},{p:'dis',b:'like',r:'dislike',m:'not like'},{p:'mis',b:'spell',r:'misspell',m:'spell wrongly'}],
  suf: [{s:'ful',b:'help',r:'helpful',m:'full of help'},{s:'less',b:'care',r:'careless',m:'without care'},{s:'ness',b:'kind',r:'kindness',m:'state of kind'},{s:'ly',b:'quick',r:'quickly',m:'in a quick way'},{s:'er',b:'teach',r:'teacher',m:'one who teaches'}],
  homo: [{w1:'there',w2:'their',s1:'Put it over ___.',s2:'___ dog is cute.'},{w1:'to',w2:'two',s1:'I am going ___ school.',s2:'I have ___ books.'},{w1:'see',w2:'sea',s1:'I can ___ you.',s2:'The ___ is blue.'},{w1:'here',w2:'hear',s1:'Come ___ please.',s2:'I can ___ music.'},{w1:'right',w2:'write',s1:'Turn ___.',s2:'___ your name.'}],
  blends: [{b:'sh',ws:['ship','shop','shoe','shell']},{b:'ch',ws:['chair','chest','chin','cheese']},{b:'th',ws:['this','that','think','three']},{b:'ph',ws:['phone','photo']}],
  passages: [
    {t:'The dog ran to the park. It played with a ball. Then it was tired.',q:'Where did the dog go?',a:'Park',o:['Park','School','Home','Shop']},
    {t:'Sara has a red hat. She wears it every day. It keeps her head warm.',q:'What colour is the hat?',a:'Red',o:['Red','Blue','Green','Yellow']},
    {t:'The sun was shining. Tom went outside. He played with his friends.',q:'How was the weather?',a:'Sunny',o:['Sunny','Rainy','Snowy','Cloudy']},
    {t:'The cat sat on the mat. It was a fat cat. The cat liked milk.',q:'What did the cat like?',a:'Milk',o:['Milk','Water','Juice','Tea']},
  ],
  idioms: [{i:'Piece of cake',m:'Very easy',o:['Very easy','A dessert','Baking','Hard work']},{i:'Break a leg',m:'Good luck',o:['Good luck','Get hurt','Dance','Run fast']},{i:'Raining cats and dogs',m:'Heavy rain',o:['Heavy rain','Animals falling','Pet store','Light rain']},{i:'Under the weather',m:'Feeling sick',o:['Feeling sick','Outside','Cold day','Happy']}],
  ladder: [{start:'CAT',end:'COT',steps:['CAT','COT']},{start:'DOG',end:'DIG',steps:['DOG','DIG']},{start:'HAT',end:'HOT',steps:['HAT','HOT']},{start:'PEN',end:'PIN',steps:['PEN','PIN']}],
};

function rng(seed){let s=seed;return()=>{s=(s*9301+49297)%233280;return s/233280}}
function shuf(a,r){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}

function detect(title,cat){
  const t=(title+' '+cat).toLowerCase();
  if(t.includes('scramble')||t.includes('unscramble'))return'scramble';
  if(t.includes('fill')||t.includes('blank')||t.includes('cloze'))return'fill';
  if(t.includes('rhym'))return'rhyme';
  if(t.includes('opposite')||t.includes('antonym'))return'opposite';
  if(t.includes('synonym'))return'synonym';
  if(t.includes('compound'))return'compound';
  if(t.includes('sight'))return'sight';
  if(t.includes('family')||t.includes('at/')||t.includes('ag/'))return'family';
  if(t.includes('prefix')||t.includes('suffix'))return'prefix';
  if(t.includes('homophone'))return'homophone';
  if(t.includes('crossword'))return'crossword';
  if(t.includes('word search')||t.includes('find the letter'))return'findletter';
  if(t.includes('alphabetical')||t.includes('dictionary'))return'alpha';
  if(t.includes('flash')||t.includes('reading flash'))return'flash';
  if(t.includes('cvc')||t.includes('cat/bat')||t.includes('build'))return'cvc';
  if(t.includes('blend')||t.includes('sh/')||t.includes('sound'))return'blend';
  if(t.includes('comprehension')||t.includes('passage')||t.includes('answer')||t.includes('inference')||t.includes('poetry'))return'comp';
  if(t.includes('label')||t.includes('body'))return'label';
  if(t.includes('vowel'))return'vowel';
  if(t.includes('idiom'))return'idiom';
  if(t.includes('ladder'))return'ladder';
  if(t.includes('syllable')||t.includes('clap'))return'syllable';
  if(t.includes('colour word')||t.includes('color word'))return'colword';
  if(t.includes('bingo'))return'bingo';
  if(t.includes('category')||t.includes('classification'))return'classify';
  if(t.includes('context'))return'context';
  if(t.includes('match')||t.includes('picture'))return'picword';
  return'picword';
}

function gen(title,diff,cat){
  const v=detect(title,cat);
  const r=rng(title.split('').reduce((a,c)=>a+c.charCodeAt(0),0));
  const n=diff==='beginner'?5:diff==='medium'?6:8;
  const rounds=[];
  const pool=shuf([...D.cvc,...D.obj],r);

  for(let i=0;i<n;i++){
    switch(v){
      case'picword':{const c=pool[i%pool.length];const opts=shuf([c,...pool.filter(p=>p.w!==c.w).slice(0,3)],r);rounds.push({v:'picword',item:c,opts,q:`Which word matches ${c.e}?`});break}
      case'scramble':{const c=pool[i%pool.length];rounds.push({v:'scramble',word:c.w,scr:shuf(c.w.split(''),r).join(''),e:c.e,q:`Unscramble the letters for ${c.e}`});break}
      case'fill':{const s=D.sent[i%D.sent.length];rounds.push({v:'fill',sent:s.s,ans:s.a,opts:shuf(s.o,r),q:'Complete the sentence!'});break}
      case'rhyme':{const f=D.rhymes[Math.floor(r()*D.rhymes.length)];const w=f[0],a=f[1];const bad=shuf(D.cvc.map(c=>c.w.toLowerCase()).filter(x=>!f.includes(x)),r).slice(0,3);const allOpts=shuf([a,...bad],r);rounds.push({v:'rhyme',word:w,wordE:D.wordEmoji[w]||'🔤',ans:a,opts:allOpts.map(o=>({w:o,e:D.wordEmoji[o]||'🔤'})),q:`Which picture rhymes with ${D.wordEmoji[w]||''} "${w}"?`});break}
      case'opposite':{const p=D.opp[Math.floor(r()*D.opp.length)];const bad=shuf(D.opp.flat().filter(x=>x!==p[0]&&x!==p[1]),r).slice(0,3);rounds.push({v:'opposite',word:p[0],ans:p[1],opts:shuf([p[1],...bad],r),q:`What is the opposite of "${p[0]}"?`});break}
      case'synonym':{const p=D.opp[Math.floor(r()*D.opp.length)];rounds.push({v:'synonym',word:p[0],ans:p[1],opts:shuf([p[1],...shuf(D.opp.flat().filter(x=>x!==p[0]&&x!==p[1]),r).slice(0,3)],r),q:`Find a related word for "${p[0]}"`});break}
      case'compound':{const c=D.comp[i%D.comp.length];const bad=['moon','tree','fish','bird','water','house'].filter(x=>x!==c[1]);rounds.push({v:'compound',first:c[0],ans:c[1],e:c[2],opts:shuf([c[1],...shuf(bad,r).slice(0,3)],r),q:`${c[0]} + ___ = ?`});break}
      case'sight':{const ws=shuf(D.sight,r).slice(0,6);const t=ws[0];rounds.push({v:'sight',target:t,words:shuf(ws,r),q:`Tap the word: "${t}"`});break}
      case'family':{const fams=Object.entries(D.wf);const[end,mem]=fams[Math.floor(r()*fams.length)];const c=mem[Math.floor(r()*mem.length)];const bad=shuf(Object.values(D.wf).flat().filter(w=>!mem.includes(w)),r).slice(0,3);rounds.push({v:'family',ending:end,ans:c,opts:shuf([c,...bad],r),q:`Which word belongs to the "-${end}" family?`});break}
      case'prefix':{const isP=r()>0.5;const pl=isP?D.pre:D.suf;const it=pl[Math.floor(r()*pl.length)];const bad=pl.filter(p=>p.r!==it.r).map(p=>p.r).slice(0,3);rounds.push({v:'prefix',isP,part:isP?it.p:it.s,base:it.b||it.b,ans:it.r,meaning:it.m,opts:shuf([it.r,...bad],r),q:isP?`Add "${it.p}-" to "${it.b}"`:`Add "-${it.s}" to "${it.b}"`});break}
      case'homophone':{const h=D.homo[Math.floor(r()*D.homo.length)];const u=r()>0.5;rounds.push({v:'homophone',sent:u?h.s1:h.s2,ans:u?h.w1:h.w2,opts:shuf([h.w1,h.w2,'they','them'],r),q:'Pick the correct word!'});break}
      case'cvc':{const it=D.cvc[Math.floor(r()*D.cvc.length)];const ex='BDFGHJKLMNPQRSTVWXYZ'.split('').filter(l=>!it.w.includes(l)).slice(0,3);rounds.push({v:'cvc',word:it.w,e:it.e,letters:shuf([...it.w.split(''),...ex],r),q:`Build the word for ${it.e}`});break}
      case'blend':{const b=D.blends[Math.floor(r()*D.blends.length)];const c=b.ws[Math.floor(r()*b.ws.length)];const bad=['cat','dog','run','big','red','sun'].filter(w=>!b.ws.includes(w));rounds.push({v:'blend',blend:b.b,ans:c,opts:shuf([c,...shuf(bad,r).slice(0,3)],r),q:`Which word starts with "${b.b}"?`});break}
      case'vowel':{const vow='AEIOU'.split('');const con='BCDFGHJKLMNPQRSTVWXYZ'.split('');const t=r()>0.5?vow[Math.floor(r()*5)]:con[Math.floor(r()*con.length)];rounds.push({v:'vowel',letter:t,ans:vow.includes(t)?'Vowel':'Consonant',q:`Is "${t}" a vowel or consonant?`});break}
      case'label':{const pl=shuf([...D.body,...D.obj],r);const it=pl[i%pl.length];const bad=pl.filter(p=>p.w!==it.w).slice(0,3);rounds.push({v:'label',item:it,opts:shuf([it,...bad],r),q:`What is this? ${it.e}`});break}
      case'comp':{const p=D.passages[i%D.passages.length];rounds.push({v:'comp',text:p.t,question:p.q,ans:p.a,opts:shuf(p.o,r),q:'Read and answer!'});break}
      case'alpha':{const ws=shuf(['apple','banana','cat','dog','egg','fish','grape','hat'],r).slice(0,4);rounds.push({v:'alpha',words:shuf(ws,r),sorted:[...ws].sort(),q:'Put these in ABC order!'});break}
      case'idiom':{const id=D.idioms[i%D.idioms.length];rounds.push({v:'idiom',idiom:id.i,ans:id.m,opts:shuf(id.o,r),q:`What does "${id.i}" mean?`});break}
      case'ladder':{const l=D.ladder[i%D.ladder.length];rounds.push({v:'ladder',start:l.start,end:l.end,q:`Change "${l.start}" to "${l.end}" by changing one letter`});break}
      case'syllable':{const ws=[{w:'butterfly',s:3},{w:'elephant',s:3},{w:'banana',s:3},{w:'apple',s:2},{w:'dog',s:1},{w:'cat',s:1},{w:'computer',s:3},{w:'umbrella',s:3}];const it=ws[Math.floor(r()*ws.length)];rounds.push({v:'syllable',word:it.w,ans:it.s,opts:shuf([1,2,3,4],r),q:`How many syllables in "${it.w}"?`});break}
      case'colword':{const c=D.col[i%D.col.length];rounds.push({v:'colword',item:c,opts:shuf(D.col,r).slice(0,4),q:`Read the colour word!`});break}
      case'bingo':{const ws=shuf(D.sight,r).slice(0,9);const t=ws[Math.floor(r()*ws.length)];rounds.push({v:'bingo',target:t,grid:ws,q:`Find "${t}" on the board!`});break}
      case'classify':{const cats=[{n:'Animals',items:['dog','cat','fish','bird']},{n:'Food',items:['apple','cake','bread','milk']},{n:'School',items:['pen','book','desk','bag']}];const c=cats[Math.floor(r()*cats.length)];const bad=cats.filter(x=>x.n!==c.n).flatMap(x=>x.items);const correct=c.items[Math.floor(r()*c.items.length)];rounds.push({v:'classify',category:c.n,ans:correct,opts:shuf([correct,...shuf(bad,r).slice(0,3)],r),q:`Which word belongs to "${c.n}"?`});break}
      case'context':{rounds.push({v:'fill',sent:D.sent[i%D.sent.length].s,ans:D.sent[i%D.sent.length].a,opts:shuf(D.sent[i%D.sent.length].o,r),q:'Use context clues to fill the blank!'});break}
      case'findletter':{const word=pool[i%pool.length];const targetLetter=word.w[Math.floor(r()*word.w.length)];const filler='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(l=>l!==targetLetter);const gridLetters=shuf([targetLetter,...shuf(filler,r).slice(0,11)],r);rounds.push({v:'findletter',word:word.w,e:word.e,target:targetLetter,grid:gridLetters,q:`Find the letter "${targetLetter}" from the word ${word.e} "${word.w}"`});break}
      case'crossword':{const ws=shuf(D.cvc,r).slice(0,4);const t=ws[0];rounds.push({v:'picword',item:t,opts:shuf(ws,r),q:`Find: ${t.e}`});break}
      default:{const it=shuf(D.cvc,r)[i%D.cvc.length];rounds.push({v:'flash',item:it,q:`Read this word aloud!`})}
    }
  }
  return rounds;
}

// ── Shared Button ──
const Btn=({children,on,dis,ok,ans,style:s,...p})=>(
  <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} disabled={dis} onClick={on}
    style={{padding:'14px 20px',borderRadius:16,fontSize:20,fontWeight:900,fontFamily:"'Nunito',sans-serif",
      border:ans!==undefined?`3px solid ${ok?'#10b981':'#ef4444'}`:'2px solid rgba(255,255,255,.12)',
      background:ok?'rgba(16,185,129,.15)':'rgba(255,255,255,.05)',color:'#fff',cursor:dis?'default':'pointer',...s}}
    {...p}>{children}</motion.button>
);

export default function WordGame({activity,difficulty,title,category,onComplete,onCorrect,onWrong,paused}){
  const rounds=useMemo(()=>gen(title,difficulty,category),[title,difficulty,category]);
  const[ri,setRi]=useState(0);const[cor,setCor]=useState(0);const[ans,setAns]=useState(false);const[next,setNext]=useState(false);
  const[built,setBuilt]=useState([]);const[ordered,setOrdered]=useState([]);
  const round=rounds[ri];if(!round)return null;

  const advance=()=>{if(ri+1>=rounds.length){onComplete?.({accuracy:Math.round((cor/rounds.length)*100),correct:cor,total:rounds.length})}else{setRi(p=>p+1);setAns(false);setNext(false);setBuilt([]);setOrdered([])}};
  const pick=(c,ok)=>{if(paused||ans)return;setAns(true);if(ok){setCor(p=>p+1);onCorrect?.()}else{onWrong?.()}setNext(true);if(ri+1>=rounds.length){const f=cor+(ok?1:0);setTimeout(()=>onComplete?.({accuracy:Math.round((f/rounds.length)*100),correct:f,total:rounds.length}),800)}};

  const R=()=>{
    const rd=round;
    switch(rd.v){

      // ── 1. PICTURE-WORD MATCH: Big emoji + 2x2 word grid ──
      case'picword':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:80,marginBottom:16}}>{rd.item.e}</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,maxWidth:340,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o.w===rd.item.w)} dis={ans} ok={ans&&o.w===rd.item.w} ans={ans?true:undefined}>{o.w}</Btn>)}
          </div>
        </div>
      );

      // ── 2. WORD SCRAMBLE: Drag letter tiles into slots ──
      case'scramble':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:64,marginBottom:8}}>{rd.e}</div>
          <div style={{display:'flex',gap:6,justifyContent:'center',marginBottom:16}}>
            {rd.word.split('').map((_,i)=><div key={i} style={{width:48,height:56,borderRadius:14,border:built[i]?'3px solid #a855f7':'3px dashed rgba(255,255,255,.15)',background:built[i]?'rgba(168,85,247,.15)':'transparent',display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,fontWeight:900,color:'#fff'}}>{built[i]||''}</div>)}
          </div>
          <div style={{display:'flex',gap:8,justifyContent:'center',flexWrap:'wrap'}}>
            {rd.scr.split('').map((l,i)=><motion.button key={i} whileTap={{scale:0.85}} disabled={ans} onClick={()=>{const nw=[...built,l];setBuilt(nw);if(nw.length===rd.word.length)pick(nw.join(''),nw.join('')===rd.word)}} style={{width:48,height:48,borderRadius:12,fontSize:24,fontWeight:900,border:'none',background:'rgba(255,255,255,.12)',color:'#fff',cursor:'pointer'}}>{l}</motion.button>)}
          </div>
          {built.length>0&&!ans&&<button onClick={()=>setBuilt([])} style={{marginTop:10,fontSize:14,color:'#ef4444',background:'none',border:'none',cursor:'pointer',fontWeight:800}}>↺ Reset</button>}
        </div>
      );

      // ── 3. FILL IN THE BLANK: Sentence with highlighted gap ──
      case'fill':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:22,fontWeight:800,color:'#fff',marginBottom:24,lineHeight:1.8,maxWidth:400,margin:'0 auto 24px',fontFamily:"'Nunito',sans-serif"}}>{rd.sent.replace('___',<span style={{color:'#fbbf24'}}>____</span>)||rd.sent}</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,maxWidth:340,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} ans={ans?true:undefined}>{o}</Btn>)}
          </div>
        </div>
      );

      // ── 4. RHYME MATCH: Picture-based! Show emoji for each word ──
      case'rhyme':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:80,marginBottom:4}}>{rd.wordE}</div>
          <div style={{fontSize:32,fontWeight:900,color:'#fbbf24',marginBottom:20,fontFamily:"'Nunito',sans-serif"}}>{rd.word}</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,maxWidth:420,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o.w,o.w===rd.ans)} dis={ans} ok={ans&&o.w===rd.ans} ans={ans?true:undefined} style={{display:'flex',flexDirection:'row',alignItems:'center',gap:12,padding:'18px 24px'}}><span style={{fontSize:56}}>{o.e}</span><span style={{fontSize:28,fontWeight:900}}>{o.w}</span></Btn>)}
          </div>
        </div>
      );

      // ── 5. OPPOSITE PAIRS: Two-sided visual ──
      case'opposite':return(
        <div style={{textAlign:'center'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:16,marginBottom:24}}>
            <div style={{fontSize:32,fontWeight:900,color:'#3b82f6',padding:'12px 24px',background:'rgba(59,130,246,.1)',borderRadius:20}}>{rd.word}</div>
            <div style={{fontSize:28,color:'#fbbf24'}}>⇆</div>
            <div style={{fontSize:32,fontWeight:900,color:'rgba(255,255,255,.3)',padding:'12px 24px',background:'rgba(255,255,255,.05)',borderRadius:20,border:'3px dashed rgba(255,255,255,.15)'}}>?</div>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} ans={ans?true:undefined}>{o}</Btn>)}
          </div>
        </div>
      );

      // ── 6. SYNONYM: Connection themed ──
      case'synonym':return(
        <div style={{textAlign:'center'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:12,marginBottom:24}}>
            <div style={{fontSize:28,fontWeight:900,color:'#10b981',padding:'10px 20px',background:'rgba(16,185,129,.1)',borderRadius:16}}>{rd.word}</div>
            <div style={{fontSize:24,color:'#a78bfa'}}>≈</div>
            <div style={{fontSize:28,color:'rgba(255,255,255,.3)',padding:'10px 20px',background:'rgba(255,255,255,.05)',borderRadius:16,border:'2px dashed rgba(255,255,255,.15)'}}>?</div>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} ans={ans?true:undefined}>{o}</Btn>)}
          </div>
        </div>
      );

      // ── 7. COMPOUND WORD: Two-piece puzzle visual ──
      case'compound':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:64,marginBottom:12}}>{rd.e}</div>
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8,marginBottom:20}}>
            <div style={{fontSize:28,fontWeight:900,color:'#a855f7',padding:'10px 20px',background:'rgba(168,85,247,.1)',borderRadius:16,borderRight:'4px solid #a855f7'}}>{rd.first}</div>
            <div style={{fontSize:28,color:'#fbbf24',fontWeight:900}}>+</div>
            <div style={{fontSize:28,fontWeight:900,color:'rgba(255,255,255,.3)',padding:'10px 20px',background:'rgba(255,255,255,.05)',borderRadius:16,border:'3px dashed #fbbf24'}}>???</div>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} ans={ans?true:undefined}>{o}</Btn>)}
          </div>
        </div>
      );

      // ── 8. SIGHT WORD: Scattered word cloud ──
      case'sight':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:28,fontWeight:900,color:'#fbbf24',marginBottom:24,fontFamily:"'Nunito',sans-serif"}}>Find: "{rd.target}"</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:14,justifyContent:'center',maxWidth:400,margin:'0 auto'}}>
            {rd.words.map((w,i)=><Btn key={i} on={()=>pick(w,w===rd.target)} dis={ans} ok={ans&&w===rd.target} ans={ans?true:undefined} style={{fontSize:24,padding:'16px 28px',transform:`rotate(${(i%3-1)*3}deg)`}}>{w}</Btn>)}
          </div>
        </div>
      );

      // ── 9. WORD FAMILY: House themed ──
      case'family':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:48,marginBottom:4}}>🏠</div>
          <div style={{fontSize:28,fontWeight:900,color:'#fbbf24',marginBottom:20}}>The "-{rd.ending}" Family</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} ans={ans?true:undefined}>{o}</Btn>)}
          </div>
        </div>
      );

      // ── 10. PREFIX/SUFFIX: Building block visual ──
      case'prefix':return(
        <div style={{textAlign:'center'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:4,marginBottom:24}}>
            <div style={{fontSize:24,fontWeight:900,color:'#ef4444',padding:'10px 16px',background:'rgba(239,68,68,.1)',borderRadius:'16px 0 0 16px',border:'2px solid rgba(239,68,68,.3)'}}>{rd.isP?rd.part:rd.base}</div>
            <div style={{fontSize:24,fontWeight:900,color:'#3b82f6',padding:'10px 16px',background:'rgba(59,130,246,.1)',borderRadius:'0 16px 16px 0',border:'2px solid rgba(59,130,246,.3)'}}>{rd.isP?rd.base:rd.part}</div>
            <div style={{fontSize:24,color:'#fbbf24',marginLeft:8}}>=</div>
            <div style={{fontSize:24,fontWeight:900,color:'rgba(255,255,255,.3)',padding:'10px 16px',background:'rgba(255,255,255,.05)',borderRadius:16,border:'2px dashed #fbbf24'}}>?</div>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:380,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} ans={ans?true:undefined}>{o}</Btn>)}
          </div>
          {ans&&<div style={{marginTop:12,fontSize:16,color:'#a78bfa',fontWeight:700}}>💡 {rd.meaning}</div>}
        </div>
      );

      // ── 11. HOMOPHONE: Two doors visual ──
      case'homophone':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:20,fontWeight:800,color:'#fff',marginBottom:20,lineHeight:1.8,padding:'16px',background:'rgba(255,255,255,.04)',borderRadius:16,maxWidth:400,margin:'0 auto 20px',fontFamily:"'Nunito',sans-serif"}}>{rd.sent}</div>
          <div style={{display:'flex',gap:16,justifyContent:'center'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} ans={ans?true:undefined} style={{fontSize:22,padding:'16px 28px'}}>🚪 {o}</Btn>)}
          </div>
        </div>
      );

      // ── 12. CVC BUILD: Block-by-block letter builder ──
      case'cvc':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:72,marginBottom:12}}>{rd.e}</div>
          <div style={{display:'flex',gap:8,justifyContent:'center',marginBottom:20}}>
            {rd.word.split('').map((_,i)=><div key={i} style={{width:52,height:60,borderRadius:14,border:built[i]?'3px solid #a855f7':'3px dashed rgba(255,255,255,.15)',background:built[i]?'rgba(168,85,247,.15)':'transparent',display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,fontWeight:900,color:'#fff'}}>{built[i]||''}</div>)}
          </div>
          <div style={{display:'flex',gap:8,justifyContent:'center',flexWrap:'wrap'}}>
            {rd.letters.map((l,i)=><motion.button key={i} whileTap={{scale:0.85}} disabled={ans||built.length>=rd.word.length} onClick={()=>{const nw=[...built,l];setBuilt(nw);if(nw.length===rd.word.length)pick(nw.join(''),nw.join('')===rd.word)}} style={{width:48,height:48,borderRadius:12,fontSize:24,fontWeight:900,border:'none',background:'rgba(255,255,255,.12)',color:'#fff',cursor:'pointer'}}>{l}</motion.button>)}
          </div>
          {built.length>0&&!ans&&<button onClick={()=>setBuilt([])} style={{marginTop:10,fontSize:14,color:'#ef4444',background:'none',border:'none',cursor:'pointer',fontWeight:800}}>↺ Reset</button>}
        </div>
      );

      // ── 13. BLENDING: Sound wave visual ──
      case'blend':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:48,marginBottom:8}}>🔊</div>
          <div style={{display:'inline-block',fontSize:36,fontWeight:900,color:'#3b82f6',padding:'12px 32px',background:'rgba(59,130,246,.1)',borderRadius:20,marginBottom:20,letterSpacing:6}}>"{rd.blend}"</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} ans={ans?true:undefined}>{o}</Btn>)}
          </div>
        </div>
      );

      // ── 14. VOWEL SORT: Two-bin sorting visual ──
      case'vowel':return(
        <div style={{textAlign:'center'}}>
          <motion.div animate={{scale:[1,1.15,1]}} transition={{repeat:Infinity,duration:1.2}} style={{fontSize:80,fontWeight:900,color:'#fbbf24',marginBottom:24,fontFamily:"'Nunito',sans-serif"}}>{rd.letter}</motion.div>
          <div style={{display:'flex',gap:20,justifyContent:'center'}}>
            {['Vowel','Consonant'].map(o=><Btn key={o} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} ans={ans?true:undefined} style={{fontSize:22,padding:'20px 32px',background:o==='Vowel'?'rgba(251,191,36,.08)':'rgba(59,130,246,.08)'}}>{o==='Vowel'?'🅰️':'🔤'} {o}</Btn>)}
          </div>
        </div>
      );

      // ── 15. LABEL: Emoji + name reveal ──
      case'label':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:88,marginBottom:16}}>{rd.item.e}</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o.w,o.w===rd.item.w)} dis={ans} ok={ans&&o.w===rd.item.w} ans={ans?true:undefined}>{o.e} {o.w}</Btn>)}
          </div>
        </div>
      );

      // ── 16. READING COMPREHENSION: Book-style passage ──
      case'comp':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:14,color:'rgba(255,255,255,.8)',marginBottom:16,lineHeight:1.8,padding:'16px',background:'rgba(255,255,255,.04)',borderRadius:16,maxWidth:420,margin:'0 auto 16px',textAlign:'left',fontFamily:"'Nunito',sans-serif",fontSize:18,borderLeft:'4px solid #3b82f6'}}>{rd.text}</div>
          <div style={{fontSize:18,fontWeight:900,color:'#fbbf24',marginBottom:16}}>{rd.question}</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} ans={ans?true:undefined}>{o}</Btn>)}
          </div>
        </div>
      );

      // ── 17. ALPHABETICAL ORDER: Drag-to-order ──
      case'alpha':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:18,color:'rgba(255,255,255,.5)',marginBottom:16}}>Tap words in ABC order:</div>
          <div style={{display:'flex',gap:8,justifyContent:'center',marginBottom:16}}>
            {rd.sorted.map((_,i)=><div key={i} style={{width:80,height:44,borderRadius:12,border:ordered[i]?'2px solid #10b981':'2px dashed rgba(255,255,255,.15)',background:ordered[i]?'rgba(16,185,129,.1)':'transparent',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,fontWeight:900,color:'#fff'}}>{ordered[i]||`${i+1}`}</div>)}
          </div>
          <div style={{display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap'}}>
            {rd.words.filter(w=>!ordered.includes(w)).map((w,i)=><motion.button key={i} whileTap={{scale:0.9}} onClick={()=>{const nw=[...ordered,w];setOrdered(nw);if(nw.length===rd.sorted.length)pick(nw.join(),nw.join()===rd.sorted.join())}} style={{padding:'12px 20px',borderRadius:14,fontSize:18,fontWeight:900,border:'2px solid rgba(255,255,255,.12)',background:'rgba(255,255,255,.05)',color:'#fff',cursor:'pointer'}}>{w}</motion.button>)}
          </div>
          {ordered.length>0&&!ans&&<button onClick={()=>setOrdered([])} style={{marginTop:10,fontSize:14,color:'#ef4444',background:'none',border:'none',cursor:'pointer',fontWeight:800}}>↺ Reset</button>}
        </div>
      );

      // ── 18. IDIOM: Lightbulb themed ──
      case'idiom':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:48,marginBottom:8}}>💡</div>
          <div style={{fontSize:24,fontWeight:900,color:'#fbbf24',marginBottom:20,fontFamily:"'Nunito',sans-serif",fontStyle:'italic'}}>"{rd.idiom}"</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:380,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} ans={ans?true:undefined}>{o}</Btn>)}
          </div>
        </div>
      );

      // ── 19. WORD LADDER: Step visual ──
      case'ladder':return(
        <div style={{textAlign:'center'}}>
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:8,marginBottom:20}}>
            <div style={{fontSize:28,fontWeight:900,color:'#10b981',padding:'10px 24px',background:'rgba(16,185,129,.1)',borderRadius:16}}>{rd.start}</div>
            <div style={{fontSize:24,color:'#fbbf24'}}>⬇️</div>
            <div style={{fontSize:28,fontWeight:900,color:'#3b82f6',padding:'10px 24px',background:'rgba(59,130,246,.1)',borderRadius:16}}>{rd.end}</div>
          </div>
          <div style={{display:'flex',gap:8,justifyContent:'center'}}>
            {rd.start.split('').map((l,i)=>{const diff=rd.start[i]!==rd.end[i];return<motion.button key={i} whileTap={{scale:0.9}} disabled={ans} onClick={()=>{if(diff)pick(rd.end,true)}} style={{width:52,height:56,borderRadius:14,fontSize:28,fontWeight:900,border:diff?'3px solid #fbbf24':'2px solid rgba(255,255,255,.1)',background:diff?'rgba(251,191,36,.1)':'rgba(255,255,255,.05)',color:diff?'#fbbf24':'#fff',cursor:diff?'pointer':'default'}}>{ans&&diff?rd.end[i]:l}</motion.button>})}
          </div>
        </div>
      );

      // ── 20. SYLLABLE CLAP: Hands themed ──
      case'syllable':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:48,marginBottom:8}}>👏</div>
          <div style={{fontSize:32,fontWeight:900,color:'#fff',marginBottom:20,fontFamily:"'Nunito',sans-serif"}}>{rd.word}</div>
          <div style={{display:'flex',gap:14,justifyContent:'center'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} ans={ans?true:undefined} style={{width:56,height:56,fontSize:28,padding:0}}>{o}</Btn>)}
          </div>
        </div>
      );

      // ── 21. COLOUR WORD: Coloured text ──
      case'colword':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:56,marginBottom:20}}>{rd.item.e}</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o.w,o.w===rd.item.w)} dis={ans} ok={ans&&o.w===rd.item.w} ans={ans?true:undefined}>{o.e} {o.w}</Btn>)}
          </div>
        </div>
      );

      // ── 22. BINGO: 3x3 grid board ──
      case'bingo':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:24,fontWeight:900,color:'#fbbf24',marginBottom:16}}>BINGO! Find: "{rd.target}"</div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8,maxWidth:300,margin:'0 auto'}}>
            {rd.grid.map((w,i)=><Btn key={i} on={()=>pick(w,w===rd.target)} dis={ans} ok={ans&&w===rd.target} ans={ans?true:undefined} style={{fontSize:18,padding:'16px'}}>{w}</Btn>)}
          </div>
        </div>
      );

      // ── 23a. FIND THE LETTER: Letter grid search ──
      case'findletter':return(
        <div style={{textAlign:'center'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:12,marginBottom:20}}>
            <span style={{fontSize:56}}>{rd.e}</span>
            <span style={{fontSize:28,fontWeight:900,color:'#fff',fontFamily:"'Nunito',sans-serif",letterSpacing:4}}>
              {rd.word.split('').map((l,i)=><span key={i} style={{color:l===rd.target?'#fbbf24':'#fff',textDecoration:l===rd.target?'underline':'none'}}>{l}</span>)}
            </span>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10,maxWidth:320,margin:'0 auto'}}>
            {rd.grid.map((l,i)=>(
              <Btn key={i} on={()=>pick(l,l===rd.target)} dis={ans} ok={ans&&l===rd.target} ans={ans?true:undefined}
                style={{fontSize:28,padding:'16px',fontFamily:"'Nunito',sans-serif"}}>{l}</Btn>
            ))}
          </div>
        </div>
      );

      // ── 23b. CLASSIFY: Category bucket ──
      case'classify':return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:20,fontWeight:900,color:'#a855f7',padding:'10px 24px',background:'rgba(168,85,247,.1)',borderRadius:16,display:'inline-block',marginBottom:20}}>📁 {rd.category}</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
            {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} ans={ans?true:undefined}>{o}</Btn>)}
          </div>
        </div>
      );

      // ── 24. FLASH CARD: Read aloud with big text ──
      default:return(
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:72,marginBottom:12}}>{rd.item.e}</div>
          <motion.div animate={{scale:[0.9,1.05,1]}} style={{fontSize:48,fontWeight:900,color:'#fff',fontFamily:"'Nunito',sans-serif",letterSpacing:6,marginBottom:24}}>{rd.item.w}</motion.div>
          <Btn on={()=>{setCor(p=>p+1);onCorrect?.();setNext(true);setAns(true);if(ri+1>=rounds.length){setTimeout(()=>onComplete?.({accuracy:Math.round(((cor+1)/rounds.length)*100),correct:cor+1,total:rounds.length}),500)}}} dis={ans} style={{background:'linear-gradient(135deg,#7c3aed,#a855f7)',border:'none',fontSize:22,padding:'16px 40px'}}>✅ I Can Read It!</Btn>
        </div>
      );
    }
  };

  return(
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',boxSizing:'border-box',overflow:'hidden',padding:'8px 12px'}}>
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:8,flexShrink:0}}>
        <div style={{flex:1,height:10,background:'rgba(255,255,255,.08)',borderRadius:99,overflow:'hidden'}}>
          <motion.div animate={{width:`${((ri+1)/rounds.length)*100}%`}} style={{height:'100%',borderRadius:99,background:'linear-gradient(90deg,#7c3aed,#a855f7)'}} />
        </div>
        <div style={{fontSize:16,fontWeight:900,color:'rgba(255,255,255,.6)'}}>{ri+1}/{rounds.length}</div>
      </div>
      <div style={{fontSize:26,fontWeight:900,color:'#fff',textAlign:'center',marginBottom:16,fontFamily:"'Nunito',sans-serif",flexShrink:0}}>{round.q}</div>
      <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',minHeight:0}}>
        <AnimatePresence mode="wait">
          <motion.div key={ri} initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}} style={{width:'100%',display:'flex',justifyContent:'center'}}>{R()}</motion.div>
        </AnimatePresence>
      </div>
      {next&&ri+1<rounds.length&&<motion.button initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} onClick={advance} style={{marginTop:10,padding:'14px 36px',borderRadius:18,border:'none',background:'linear-gradient(135deg,#7c3aed,#a855f7)',color:'#fff',fontSize:18,fontWeight:900,cursor:'pointer',boxShadow:'0 4px 16px rgba(124,58,237,.4)',alignSelf:'center',flexShrink:0}}>Next →</motion.button>}
    </div>
  );
}
