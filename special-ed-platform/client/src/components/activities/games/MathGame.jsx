import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ════════════════════════════════════════════════════════════════
   🔢 MATH ENGINE v2 — Unique visuals per activity
   Covers: Numbers & Maths + Time & Clock + Shapes & Geometry
   Each activity name → distinct look, feel, and mechanic
════════════════════════════════════════════════════════════════ */

function rng(s){let x=s;return()=>{x=(x*9301+49297)%233280;return x/233280}}
function shuf(a,r){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}

const S2D=[{n:'Circle',e:'⭕',s:0,c:0},{n:'Triangle',e:'🔺',s:3,c:3},{n:'Square',e:'⬜',s:4,c:4},{n:'Rectangle',e:'▬',s:4,c:4},{n:'Pentagon',e:'⬠',s:5,c:5},{n:'Hexagon',e:'⬡',s:6,c:6},{n:'Star',e:'⭐',s:10,c:5},{n:'Diamond',e:'🔷',s:4,c:4}];
const S3D=[{n:'Cube',e:'🧊'},{n:'Sphere',e:'🏀'},{n:'Cylinder',e:'🥫'},{n:'Cone',e:'🍦'},{n:'Pyramid',e:'🔺'}];
const CLK=['🕐','🕑','🕒','🕓','🕔','🕕','🕖','🕗','🕘','🕙','🕚','🕛'];
const ITEMS=['🍎','🌟','🐝','🍒','🦋','🎈','🌺','🐟','🍄','🎵'];
const COINS=[{v:1,e:'🪙'},{v:2,e:'🪙'},{v:5,e:'🪙'},{v:10,e:'💰'}];

/* ── EXPLICIT TITLE → THEME mapping ── */
const THEMES={
  // Numbers & Maths — Beginner
  'count apples in bowls':{v:'count',it:'🍎',q:'Count the apples in the bowl! 🥣'},
  'count & match group to number':{v:'count',it:'🌟',q:'Count the group and match!'},
  'number tracing 1-20':{v:'seq',q:'Fill in the missing number!'},
  'count objects circle correct number':{v:'count',it:'🔵',q:'Circle the correct number!'},
  'more or less circle bigger group':{v:'compare',q:'Which group has MORE?'},
  'number sequencing fill the blank':{v:'seq',q:'What number comes next?'},
  'count & colour':{v:'count',it:'🎨',q:'Count and colour!'},
  'match number to dots':{v:'count',it:'🔵',q:'How many dots? Match the number!'},
  'before & after what comes next':{v:'seq',q:'What comes before & after?'},
  'count large object grids':{v:'count',it:'⬜',q:'Count all objects in the grid!'},
  // Numbers & Maths — Medium
  'picture addition count two groups':{v:'picadd',q:'Count both groups and add!'},
  'addition up to 50':{v:'add',q:'Solve the addition!'},
  'subtraction up to 50':{v:'sub',q:'Solve the subtraction!'},
  'number bonds to 10 and 20':{v:'bond',q:'Complete the number bond!'},
  'skip counting 2s/5s/10s':{v:'skip',q:'Skip count to find the missing number!'},
  'odd & even number sorting':{v:'oddeven',q:'Is this number odd or even?'},
  'simple word problem with picture':{v:'wordprob',q:'Read and solve!'},
  'pattern colouring red/yellow sequence':{v:'pattern',q:'What comes next in the pattern?'},
  'greater than/less than':{v:'compare',q:'Greater than, less than, or equal?'},
  'place value tens and ones':{v:'place',q:'What digit is in this place?'},
  'number line fill-in':{v:'numline',q:'Fill in the number line!'},
  '2-digit addition with carrying':{v:'add',q:'Add with carrying!'},
  // Numbers & Maths — Advanced
  'multiplication tables 2-10':{v:'mult',q:'Solve the multiplication!'},
  'division basics':{v:'div',q:'Solve the division!'},
  'fractions half and quarter':{v:'fraction',q:'What fraction is shaded?'},
  'place value hundreds/tens/ones':{v:'place',q:'Identify the place value!'},
  'math story problems multi-step':{v:'wordprob',q:'Read the story and solve!'},
  'area & perimeter basics':{v:'area',q:'Calculate the area or perimeter!'},
  'measurement cm & mm':{v:'measure',q:'How long is this object?'},
  'data reading simple bar graph':{v:'graph',q:'Read the bar graph!'},
  'money count coins & notes':{v:'money',q:'Count all the coins & notes!'},
  'missing number puzzles':{v:'algebra',q:'Find the missing number!'},
  'number patterns extend the rule':{v:'seq',q:'What comes next in the pattern?'},
  'roman numerals basics':{v:'roman',q:'Convert the Roman numeral!'},
  'simple algebra find the value':{v:'algebra',q:'Find the value of x!'},
  // Time — Beginner (each unique)
  "draw clock hands o'clock times":{v:'clock',q:'What time does this clock show?'},
  'read clock write the time':{v:'clock',q:'Read the clock and write the time!'},
  'match clock to digital time':{v:'clockmatch',q:'Match the clock to digital time!'},
  'morning/afternoon/evening sorting':{v:'time-sort',q:'Morning, afternoon, or evening?'},
  'parts of a clock label':{v:'clocklabel',q:'What part of the clock is this?'},
  'match daily activity to time of day':{v:'acttime',q:'When do you do this activity?'},
  "which clock shows 3 o'clock":{v:'clockpick',q:'Which clock shows the right time?'},
  'draw hour hand only':{v:'clock',q:'What time does this show?'},
  'am or pm before or after noon':{v:'ampm',q:'Is this time AM or PM?'},
  'daily routine timeline':{v:'routine',q:'Put the daily routine in order!'},
  // Time — Medium (each unique)
  'read & write time half hours':{v:'clock-adv',q:'Read the half-hour time!'},
  'read time with both hands':{v:'clock-adv',q:'Read the time shown!'},
  'draw hands for given time':{v:'clock-adv',q:'What time is shown?'},
  'write the time shown':{v:'clock-adv',q:'Write the time!'},
  'quarter past/quarter to':{v:'quarter',q:'Read the quarter time!'},
  'digital to analogue matching':{v:'clockmatch',q:'Match digital to analogue!'},
  'am vs pm in daily schedule':{v:'ampm',q:'Is this AM or PM?'},
  'order events by time':{v:'eventorder',q:'Put events in time order!'},
  'how long does it take duration':{v:'duration',q:'How long does it take?'},
  'time word problems simple':{v:'timeword',q:'Read and solve!'},
  'days of week in order':{v:'dayorder',q:'What day comes next?'},
  'calendar reading months':{v:'monthorder',q:'What month comes after?'},
  // Time — Advanced (each unique)
  '5-minute interval clock reading':{v:'clock5min',q:'Read to the nearest 5 minutes!'},
  'calculate time difference':{v:'duration',q:'What is the time difference?'},
  '24-hour clock conversion':{v:'24hr',q:'Convert to 24-hour time!'},
  'timetable reading':{v:'timetable',q:'Read the timetable!'},
  'how many minutes between two times':{v:'mindiff',q:'How many minutes between?'},
  'time word problems multi-step':{v:'timeword',q:'Solve the time problem!'},
  'seconds/minutes/hours conversion':{v:'timeconv',q:'Convert the time units!'},
  'elapsed time challenges':{v:'duration',q:'How much time has passed?'},
  'clock puzzle what time in 2.5 hours':{v:'clockpuzzle',q:'What time will it be?'},
  'calendar maths how many days until':{v:'calmath',q:'How many days until?'},
  'create a daily timetable':{v:'buildtt',q:'Build your timetable! 📋'},
  // Shapes — Beginner
  'identify & colour shapes':{v:'shape-id',q:'What shape is this?'},
  'match shape name to shape':{v:'shape-id',q:'Match the name to the shape!'},
  'sort shapes by type':{v:'shape-id',q:'What type of shape is this?'},
  'count shapes':{v:'shape-prop',q:'How many shapes do you see?'},
  'shapes in real life':{v:'shape-id',q:'What shape is this real object?'},
  // Shapes — Medium
  '2d vs 3d shapes':{v:'2d3d',q:'Is this shape 2D or 3D?'},
  'count sides & corners':{v:'shape-prop',q:'Count the sides and corners!'},
  'perimeter of simple shapes':{v:'area',q:'Calculate the perimeter!'},
  // Shapes — Advanced
  'area & perimeter calculations':{v:'area',q:'Calculate area or perimeter!'},
  'angles right/acute/obtuse':{v:'angle',q:'What type of angle?'},
  'coordinate geometry plot points':{v:'coord',q:'What are the coordinates?'},
  'lines of symmetry':{v:'symmetry',q:'Does this shape have symmetry?'},
};

function getTheme(title){
  const t=title.toLowerCase();
  for(const[k,v]of Object.entries(THEMES)){if(t.includes(k))return v}
  return null;
}

function detect(t,c){
  const x=(t+' '+c).toLowerCase();
  if(x.includes('clock')||x.includes("o'clock"))return'clock';
  if(x.includes('half')||x.includes('quarter'))return'clock-adv';
  if(x.includes('duration')||x.includes('elapsed')||x.includes('how long')||x.includes('between'))return'duration';
  if(x.includes('am')||x.includes('pm')||x.includes('morning')||x.includes('afternoon'))return'time-sort';
  if(x.includes('calendar')||x.includes('month')||x.includes('week'))return'calendar';
  if(x.includes('daily routine')||x.includes('timetable'))return'routine';
  if(x.includes('2d')||x.includes('3d'))return'2d3d';
  if(x.includes('symmetry'))return'symmetry';
  if(x.includes('area')||x.includes('perimeter'))return'area';
  if(x.includes('angle'))return'angle';
  if(x.includes('coordinate'))return'coord';
  if(x.includes('side')||x.includes('corner'))return'shape-prop';
  if(x.includes('tessellation'))return'tess';
  if(x.includes('tangram'))return'tangram';
  if(x.includes('shape'))return'shape-id';
  if(x.includes('fraction'))return'fraction';
  if(x.includes('place value')||x.includes('hundreds'))return'place';
  if(x.includes('roman'))return'roman';
  if(x.includes('multiply')||x.includes('multiplication')||x.includes('table'))return'mult';
  if(x.includes('divis'))return'div';
  if(x.includes('add')||x.includes('carrying'))return'add';
  if(x.includes('subtract'))return'sub';
  if(x.includes('skip count'))return'skip';
  if(x.includes('odd')||x.includes('even'))return'oddeven';
  if(x.includes('word problem')||x.includes('story problem'))return'wordprob';
  if(x.includes('sequence')||x.includes('before')||x.includes('after')||x.includes('next')||x.includes('pattern'))return'seq';
  if(x.includes('more')||x.includes('less')||x.includes('greater')||x.includes('compare'))return'compare';
  if(x.includes('money')||x.includes('coin'))return'money';
  if(x.includes('measure')||x.includes('estimate'))return'measure';
  if(x.includes('bar graph')||x.includes('data'))return'graph';
  if(x.includes('algebra')||x.includes('find the value')||x.includes('missing'))return'algebra';
  if(x.includes('bond'))return'bond';
  if(x.includes('number line'))return'numline';
  if(x.includes('count'))return'count';
  if(x.includes('number'))return'numid';
  return'arith';
}

function gen(title,diff,cat){
  const theme=getTheme(title);
  const v=theme?theme.v:detect(title,cat);const r=rng(title.split('').reduce((a,c)=>a+c.charCodeAt(0),0));
  const n=diff==='beginner'?5:diff==='medium'?6:8;const mx=diff==='beginner'?10:diff==='medium'?50:100;
  const Q=theme?theme.q:null; // Use theme question if available
  const IT=theme?theme.it:null; // Use theme item if available
  const rounds=[];
  for(let i=0;i<n;i++){
    switch(v){
      case'count':{const it=IT||ITEMS[Math.floor(r()*ITEMS.length)];const cnt=Math.floor(r()*(diff==='beginner'?8:15))+2;const o=shuf([cnt,cnt+1,cnt-1,cnt+2].filter(x=>x>0),r).slice(0,4);if(!o.includes(cnt))o[0]=cnt;rounds.push({v:'count',it,cnt,opts:shuf(o,r),q:Q||`How many ${it} do you see?`});break}
      case'picadd':{const it1='🍎',it2='🍊';const a=Math.floor(r()*6)+1,b=Math.floor(r()*6)+1,ans=a+b;const o=shuf([ans,ans+1,ans-1,ans+2].filter(x=>x>0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'picadd',it1,it2,a,b,ans,opts:shuf(o,r),q:Q||'Count both groups and add!'});break}
      case'wordprob':{const probs=[{t:'Sam has 3 🍎 and gets 2 more. How many now?',a:5},{t:'There are 7 🐦 on a tree. 3 fly away. How many left?',a:4},{t:'Mom baked 4 🧁. Dad baked 3. How many total?',a:7},{t:'You have 6 🖍️. You give 2 to a friend. How many left?',a:4},{t:'5 🐸 are on a log. 3 more jump on. How many now?',a:8},{t:'There are 9 ⭐. 4 disappear. How many remain?',a:5}];const p=probs[i%probs.length];const o=shuf([p.a,p.a+1,p.a-1,p.a+2].filter(x=>x>=0),r).slice(0,4);if(!o.includes(p.a))o[0]=p.a;rounds.push({v:'wordprob',text:p.t,ans:p.a,opts:shuf(o,r),q:Q||'Read and solve!'});break}
      case'pattern':{const pats=[{seq:['🔴','🟡','🔴','🟡'],ans:'🔴',opts:['🔴','🟡','🔵','🟢']},{seq:['🔵','🔵','🟢','🔵','🔵'],ans:'🟢',opts:['🔴','🟡','🔵','🟢']},{seq:['⭐','🌙','⭐','🌙'],ans:'⭐',opts:['⭐','🌙','☀️','🌟']},{seq:['🍎','🍊','🍎','🍊'],ans:'🍎',opts:['🍎','🍊','🍇','🍌']}];const p=pats[i%pats.length];rounds.push({v:'pattern',seq:p.seq,ans:p.ans,opts:shuf(p.opts,r),q:Q||'What comes next?'});break}
      case'add':{const a=Math.floor(r()*mx)+1,b=Math.floor(r()*mx)+1,ans=a+b;const o=shuf([ans,ans+1,ans-1,ans+3].filter(x=>x>0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'add',a,b,ans,opts:shuf(o,r),q:`${a} + ${b} = ?`});break}
      case'sub':{const a=Math.floor(r()*mx)+5,b=Math.floor(r()*(a-1))+1,ans=a-b;const o=shuf([ans,ans+1,ans-1,ans+2].filter(x=>x>=0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'sub',a,b,ans,opts:shuf(o,r),q:`${a} − ${b} = ?`});break}
      case'mult':{const a=Math.floor(r()*10)+1,b=Math.floor(r()*10)+1,ans=a*b;const o=shuf([ans,ans+a,ans-a,ans+b].filter(x=>x>0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'mult',a,b,ans,opts:shuf(o,r),q:`${a} × ${b} = ?`});break}
      case'div':{const b=Math.floor(r()*9)+2,ans=Math.floor(r()*10)+1,a=b*ans;const o=shuf([ans,ans+1,ans-1,ans+2].filter(x=>x>0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'div',a,b,ans,opts:shuf(o,r),q:`${a} ÷ ${b} = ?`});break}
      case'compare':{const a=Math.floor(r()*mx)+1,b=Math.floor(r()*mx)+1;const ans=a>b?'>':a<b?'<':'=';rounds.push({v:'compare',a,b,ans,q:`Which is correct?`});break}
      case'oddeven':{const num=Math.floor(r()*mx)+1;rounds.push({v:'oddeven',num,ans:num%2===0?'Even':'Odd',q:`Is ${num} odd or even?`});break}
      case'seq':{const st=Math.floor(r()*10)+1;const s=[st,st+1,st+2,st+3,st+4];const mi=1+Math.floor(r()*3);const ans=s[mi];const o=shuf([ans,ans+1,ans-1,ans+2].filter(x=>x>0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'seq',seq:s,mi,ans,opts:shuf(o,r),q:"What's the missing number?"});break}
      case'fraction':{const fs=[{n:'½',val:.5,vis:2},{n:'¼',val:.25,vis:4},{n:'¾',val:.75,vis:4},{n:'⅓',val:.33,vis:3}];const f=fs[Math.floor(r()*fs.length)];const o=shuf(fs.map(x=>x.n),r).slice(0,4);if(!o.includes(f.n))o[0]=f.n;rounds.push({v:'fraction',f,opts:shuf(o,r),q:'What fraction is shaded?'});break}
      case'place':{const num=Math.floor(r()*900)+100;const h=Math.floor(num/100),t=Math.floor((num%100)/10),u=num%10;const ask=['hundreds','tens','ones'][Math.floor(r()*3)];const ans=ask==='hundreds'?h:ask==='tens'?t:u;const o=shuf([h,t,u,ans+1].filter((v,i,a)=>a.indexOf(v)===i),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'place',num,ask,ans,opts:shuf(o,r),q:`What is the ${ask} digit in ${num}?`});break}
      case'money':{const sel=Array.from({length:3+Math.floor(r()*3)},()=>COINS[Math.floor(r()*COINS.length)]);const tot=sel.reduce((s,c)=>s+c.v,0);const o=shuf([tot,tot+5,tot-2,tot+1].filter(x=>x>0),r).slice(0,4);if(!o.includes(tot))o[0]=tot;rounds.push({v:'money',coins:sel,tot,opts:shuf(o,r),q:'Count the total!'});break}
      case'clock':{const hrs=shuf([1,2,3,4,5,6,7,8,9,10,11,12],r);const hr=hrs[i%12];const ce=CLK[(hr-1)%12];const ans=`${hr}:00`;const o=shuf([ans,`${(hr%12)+1}:00`,`${hr>2?hr-2:10}:00`,`${hr>1?hr-1:11}:00`],r);if(!o.includes(ans))o[0]=ans;rounds.push({v:'clock',hr,ce,ans,opts:shuf(o,r),q:Q||'What time is it?'});break}
      case'clockmatch':{const hrs=shuf([1,2,3,4,5,6,7,8,9,10,11,12],r);const hr=hrs[i%12];const ce=CLK[(hr-1)%12];const ans=`${hr}:00`;const wrongs=[`${(hr%12)+1}:00`,`${hr>2?hr-2:10}:00`,`${hr>1?hr-1:11}:00`];const o=shuf([ans,...wrongs],r);if(!o.includes(ans))o[0]=ans;rounds.push({v:'clockmatch',hr,ce,ans,opts:shuf(o,r),q:Q||'Match the clock!'});break}
      case'clocklabel':{const parts=shuf([{n:'Hour Hand',d:'The SHORT thick hand',c:'gold'},{n:'Minute Hand',d:'The LONG thin hand',c:'white'},{n:'Number 12',d:'The number at the very TOP',c:'top'},{n:'Number 6',d:'The number at the very BOTTOM',c:'bottom'},{n:'Number 3',d:'The number on the RIGHT side',c:'right'},{n:'Number 9',d:'The number on the LEFT side',c:'left'},{n:'Centre Pin',d:'The small dot in the MIDDLE where hands meet',c:'center'},{n:'Clock Face',d:'The round white CIRCLE behind the numbers',c:'circle'},{n:'Tick Marks',d:'The small LINES between the numbers',c:'marks'},{n:'Numbers',d:'The 1 to 12 labels around the EDGE',c:'nums'}],r);const p=parts[i%parts.length];const o=shuf(parts.map(x=>x.n),r).slice(0,4);if(!o.includes(p.n))o[0]=p.n;rounds.push({v:'clocklabel',it:p,opts:shuf(o,r),q:`"${p.d}" — What is this called?`});break}
      case'clockpick':{const target=shuf([1,2,3,4,5,6,7,8,9,10,11,12],r)[i%12];const tce=CLK[(target-1)%12];const wrongHrs=shuf([1,2,3,4,5,6,7,8,9,10,11,12].filter(x=>x!==target),r).slice(0,3);const clocks=[{hr:target,ce:tce,correct:true},...wrongHrs.map(h=>({hr:h,ce:CLK[(h-1)%12],correct:false}))];rounds.push({v:'clockpick',target,clocks:shuf(clocks,r),q:`Which clock shows ${target}:00?`});break}
      case'ampm':{const acts=shuf([{t:'7:00',p:'AM',why:'Morning wake up ⏰'},{t:'12:00',p:'PM',why:'Lunch time 🍽️'},{t:'3:00',p:'PM',why:'After school 🏫'},{t:'8:00',p:'PM',why:'Dinner time 🌆'},{t:'6:00',p:'AM',why:'Early sunrise 🌅'},{t:'9:00',p:'PM',why:'Bedtime 🌙'},{t:'10:00',p:'AM',why:'School time 📚'},{t:'11:00',p:'PM',why:'Late night ⭐'}],r);const it=acts[i%acts.length];rounds.push({v:'ampm',it,q:`${it.t} — "${it.why}" is AM or PM?`});break}
      case'acttime':{const acts=shuf([{n:'Brush Teeth',e:'🪥',t:'7:00 AM'},{n:'Go to School',e:'🏫',t:'8:30 AM'},{n:'Eat Lunch',e:'🍽️',t:'12:30 PM'},{n:'Play Outside',e:'⚽',t:'4:00 PM'},{n:'Do Homework',e:'📚',t:'5:00 PM'},{n:'Eat Dinner',e:'🍛',t:'7:30 PM'},{n:'Sleep',e:'😴',t:'9:00 PM'},{n:'Wake Up',e:'⏰',t:'6:30 AM'}],r);const it=acts[i%acts.length];const o=shuf(acts.map(x=>x.t),r).slice(0,4);if(!o.includes(it.t))o[0]=it.t;rounds.push({v:'acttime',it,opts:shuf(o,r),q:`When do you "${it.n}" ${it.e}?`});break}
      case'clock-adv':{const hrs=shuf([1,2,3,4,5,6,7,8,9,10,11,12],r);const hr=hrs[i%12];const mn=[0,15,30,45][i%4];const ans=`${hr}:${String(mn).padStart(2,'0')}`;const o=shuf([ans,`${hr}:${String((mn+15)%60).padStart(2,'0')}`,`${(hr%12)+1}:${String(mn).padStart(2,'0')}`,`${hr}:${String((mn+30)%60).padStart(2,'0')}`],r);if(!o.includes(ans))o[0]=ans;rounds.push({v:'clock-adv',hr,mn,ans,opts:shuf(o,r),q:Q||'Read the time!'});break}
      case'quarter':{const hrs=shuf([1,2,3,4,5,6,7,8,9,10,11,12],r);const hr=hrs[i%12];const isP=r()>.5;const mn=isP?15:45;const label=isP?`Quarter past ${hr}`:`Quarter to ${(hr%12)+1}`;const ans=`${hr}:${mn}`;const o=shuf([ans,`${hr}:${isP?'45':'15'}`,`${(hr%12)+1}:${mn}`,`${hr>1?hr-1:12}:${mn}`],r);if(!o.includes(ans))o[0]=ans;rounds.push({v:'quarter',hr,mn,label,ans,opts:shuf(o,r),q:`What time is "${label}"?`});break}
      case'clock5min':{const hrs=shuf([1,2,3,4,5,6,7,8,9,10,11,12],r);const hr=hrs[i%12];const mn=[5,10,20,25,35,40,50,55][i%8];const ans=`${hr}:${String(mn).padStart(2,'0')}`;const o=shuf([ans,`${hr}:${String((mn+5)%60).padStart(2,'0')}`,`${hr}:${String(Math.abs(mn-5)).padStart(2,'0')}`,`${(hr%12)+1}:${String(mn).padStart(2,'0')}`],r);if(!o.includes(ans))o[0]=ans;rounds.push({v:'clock-adv',hr,mn,ans,opts:shuf(o,r),q:Q||'Read to the nearest 5 minutes!'});break}
      case'time-sort':{const acts=shuf([{n:'Wake Up',t:'Morning',e:'🌅'},{n:'Lunch',t:'Afternoon',e:'🍽️'},{n:'Dinner',t:'Evening',e:'🌆'},{n:'Brush Teeth',t:'Morning',e:'🪥'},{n:'Homework',t:'Afternoon',e:'📚'},{n:'Sleep',t:'Night',e:'🌙'},{n:'Breakfast',t:'Morning',e:'🥣'},{n:'Play',t:'Afternoon',e:'⚽'}],r);const it=acts[i%acts.length];rounds.push({v:'time-sort',act:it.n,ans:it.t,e:it.e,q:`When do you "${it.n}"?`});break}
      case'duration':{const starts=shuf([1,2,3,4,5,6,7,8,9,10],r);const st=starts[i%10],dur=(i%3)+1,ed=st+dur;const o=shuf([dur,dur+1,dur-1>0?dur-1:dur+2,dur+2].filter(x=>x>0),r).slice(0,4);if(!o.includes(dur))o[0]=dur;rounds.push({v:'duration',st:`${st}:00`,ed:`${ed}:00`,ans:dur,opts:shuf(o,r),q:Q||`From ${st}:00 to ${ed}:00 is how many hours?`});break}
      case'mindiff':{const h1=Math.floor(r()*10)+1,m1=0;const dm=(i+1)*15;const h2=h1+Math.floor(dm/60),m2=dm%60;const ans=dm;const o=shuf([ans,ans+15,ans-15>0?ans-15:ans+30,ans+5].filter(x=>x>0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'mindiff',t1:`${h1}:${String(m1).padStart(2,'0')}`,t2:`${h2}:${String(m2).padStart(2,'0')}`,ans,opts:shuf(o,r),q:`How many minutes from ${h1}:${String(m1).padStart(2,'0')} to ${h2}:${String(m2).padStart(2,'0')}?`});break}
      case'timeword':{const probs=shuf([{t:'School starts at 8:00 AM. It takes 30 min to get there. When should you leave? 🏫',a:'7:30 AM',o:['7:30 AM','7:00 AM','8:30 AM','8:00 AM']},{t:'Movie starts at 3:00 PM and is 2 hours long. When does it end? 🎬',a:'5:00 PM',o:['5:00 PM','4:00 PM','6:00 PM','3:00 PM']},{t:'You sleep at 9:00 PM and wake at 6:00 AM. How many hours of sleep? 😴',a:'9 hours',o:['9 hours','8 hours','10 hours','7 hours']},{t:'Lunch is at 12:30. Break is 45 min. When does break end? 🥪',a:'1:15 PM',o:['1:15 PM','1:00 PM','12:45 PM','1:30 PM']},{t:'Class starts at 10:00 and lasts 1 hour. When does it end? 📚',a:'11:00 AM',o:['11:00 AM','10:30 AM','12:00 PM','9:00 AM']},{t:'Bus comes at 7:45 AM. You need 15 min to get ready. When to start? ⏰',a:'7:30 AM',o:['7:30 AM','7:15 AM','7:45 AM','8:00 AM']}],r);const p=probs[i%probs.length];rounds.push({v:'timeword',text:p.t,ans:p.a,opts:shuf(p.o,r),q:Q||'Read and solve!'});break}
      case'eventorder':{const evts=shuf([{n:'Wake up ⏰',t:6},{n:'Breakfast 🥣',t:7},{n:'School 🏫',t:8},{n:'Lunch 🍽️',t:12},{n:'Play ⚽',t:4},{n:'Dinner 🍛',t:7},{n:'Sleep 😴',t:9}],r).slice(0,4);const sorted=[...evts].sort((a,b)=>a.t-b.t);rounds.push({v:'eventorder',evts,sorted,q:Q||'Put events in time order!'});break}
      case'dayorder':{const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];const idx=i%7;const ans=days[(idx+1)%7];const o=shuf(days.filter(d=>d!==days[idx]),r).slice(0,3);o.push(ans);rounds.push({v:'dayorder',cur:days[idx],ans,opts:shuf(o,r),q:`What day comes after ${days[idx]}?`});break}
      case'monthorder':{const ms=['January','February','March','April','May','June','July','August','September','October','November','December'];const idx=i%12;const ans=ms[(idx+1)%12];const o=shuf(ms.filter(m=>m!==ms[idx]&&m!==ans),r).slice(0,3);o.push(ans);rounds.push({v:'monthorder',cur:ms[idx],ans,opts:shuf(o,r),q:`What month comes after ${ms[idx]}?`});break}
      case'24hr':{const hrs=shuf([13,14,15,16,17,18,19,20,21,22,23],r);const h24=hrs[i%hrs.length];const h12=h24-12;const ans12=`${h12}:00 PM`;const o=shuf([ans12,`${h12+1}:00 PM`,`${h12}:00 AM`,`${h12-1>0?h12-1:12}:00 PM`],r);if(!o.includes(ans12))o[0]=ans12;rounds.push({v:'24hr',h24,ans:ans12,opts:shuf(o,r),q:`What is ${h24}:00 in 12-hour time?`});break}
      case'timeconv':{const convs=shuf([{q:'How many seconds in 1 minute?',a:60,o:[60,30,100,45]},{q:'How many minutes in 1 hour?',a:60,o:[60,30,100,45]},{q:'How many hours in 1 day?',a:24,o:[24,12,48,36]},{q:'How many minutes in 2 hours?',a:120,o:[120,60,90,150]},{q:'How many seconds in 2 minutes?',a:120,o:[120,60,180,90]},{q:'How many hours in 2 days?',a:48,o:[48,24,36,72]}],r);const c=convs[i%convs.length];rounds.push({v:'timeconv',text:c.q,ans:c.a,opts:shuf(c.o,r),q:c.q});break}
      case'clockpuzzle':{const st=shuf([1,2,3,4,5,6,7,8,9,10,11,12],r)[i%12];const add=[1,2,3][i%3];const ans=((st+add-1)%12)+1;const o=shuf([`${ans}:00`,`${(ans%12)+1}:00`,`${ans>1?ans-1:12}:00`,`${st}:00`],r);if(!o.includes(`${ans}:00`))o[0]=`${ans}:00`;rounds.push({v:'clockpuzzle',st,add,ans:`${ans}:00`,opts:shuf(o,r),q:`It is ${st}:00. What time in ${add} hours?`});break}
      case'calmath':{const daysInMonth=[31,28,31,30,31,30,31,31,30,31,30,31];const moNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];const mi=i%12;const d1=Math.floor(r()*(daysInMonth[mi]-5))+1;const d2=d1+Math.floor(r()*5)+2;const ans=d2-d1;const o=shuf([ans,ans+1,ans-1>0?ans-1:ans+2,ans+3].filter(x=>x>0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'calmath',mo:moNames[mi],d1,d2,ans,opts:shuf(o,r),q:`From ${moNames[mi]} ${d1} to ${moNames[mi]} ${d2} is how many days?`});break}
      case'timetable':{const subjs=shuf([{n:'Maths',e:'🔢',t:9,hr:9},{n:'English',e:'📖',t:10,hr:10},{n:'Science',e:'🔬',t:11,hr:11},{n:'Lunch',e:'🍽️',t:12,hr:12},{n:'Art',e:'🎨',t:1,hr:1},{n:'P.E.',e:'⚽',t:2,hr:2},{n:'Hindi',e:'📝',t:3,hr:3}],r);const s=subjs[i%subjs.length];const o=shuf(subjs.filter(x=>x.n!==s.n).map(x=>x.n),r).slice(0,3);o.push(s.n);rounds.push({v:'timetable',subj:s,opts:shuf(o,r),q:`Look at the clock — What class is now?`});break}
      case'buildtt':{const subjs=shuf([{n:'Maths',e:'🔢',t:'9:00 AM'},{n:'English',e:'📖',t:'10:00 AM'},{n:'Science',e:'🔬',t:'11:00 AM'},{n:'Lunch',e:'🍽️',t:'12:00 PM'},{n:'Art',e:'🎨',t:'1:00 PM'},{n:'P.E.',e:'⚽',t:'2:00 PM'},{n:'Hindi',e:'📝',t:'3:00 PM'}],r);const s=subjs[i%subjs.length];const o=shuf(subjs.map(x=>x.t),r).slice(0,4);if(!o.includes(s.t))o[0]=s.t;rounds.push({v:'buildtt',subj:s,opts:shuf(o,r),q:`When should ${s.e} ${s.n} be scheduled?`});break}
      case'routine':{const steps=shuf([{n:'Wake up',e:'⏰',o:1},{n:'Brush teeth',e:'🪥',o:2},{n:'Eat breakfast',e:'🥣',o:3},{n:'Go to school',e:'🏫',o:4},{n:'Come home',e:'🏠',o:5},{n:'Sleep',e:'🌙',o:6}],r).slice(0,4);const correct=[...steps].sort((a,b)=>a.o-b.o);rounds.push({v:'routine',steps,correct,q:'Put in the right order!'});break}
      case'calendar':{const ms=['January','February','March','April','May','June','July','August','September','October','November','December'];const idx=i%12;const nx=(idx+1)%12;const o=shuf([ms[nx],ms[(idx+2)%12],ms[(idx+3)%12],ms[(idx+5)%12]],r);if(!o.includes(ms[nx]))o[0]=ms[nx];rounds.push({v:'calendar',month:ms[idx],ans:ms[nx],opts:shuf(o,r),q:`What comes after ${ms[idx]}?`});break}
      case'shape-id':{const sh=S2D[Math.floor(r()*S2D.length)];const o=shuf(S2D.map(s=>s.n),r).slice(0,4);if(!o.includes(sh.n))o[0]=sh.n;rounds.push({v:'shape-id',sh,opts:shuf(o,r),q:`Name this shape!`});break}
      case'2d3d':{const is3=r()>.5;const it=is3?S3D[Math.floor(r()*S3D.length)]:S2D[Math.floor(r()*S2D.length)];rounds.push({v:'2d3d',it,ans:is3?'3D':'2D',q:`Is ${it.n} 2D or 3D?`});break}
      case'shape-prop':{const sh=S2D.filter(s=>s.s>0)[Math.floor(r()*6)];const askS=r()>.5;const ans=askS?sh.s:sh.c;const o=shuf([ans,ans+1,ans-1,ans+2].filter(x=>x>=0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'shape-prop',sh,askS,ans,opts:shuf(o,r),q:`How many ${askS?'sides':'corners'} does ${sh.n} have?`});break}
      case'symmetry':{const has=r()>.3;const items=has?[{n:'Circle',e:'⭕'},{n:'Square',e:'⬜'},{n:'Heart',e:'❤️'}]:[{n:'Boot',e:'🥾'},{n:'Hand',e:'✋'}];const it=items[Math.floor(r()*items.length)];rounds.push({v:'symmetry',it,ans:has?'Yes':'No',q:`Does ${it.e} ${it.n} have symmetry?`});break}
      case'area':{const w=Math.floor(r()*8)+2,h=Math.floor(r()*8)+2;const isA=r()>.5;const ans=isA?w*h:2*(w+h);const o=shuf([ans,ans+2,ans-2,w*h,2*(w+h)].filter((v,i,a)=>a.indexOf(v)===i&&v>0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'area',w,h,isA,ans,opts:shuf(o,r),q:`${isA?'Area':'Perimeter'} of ${w}×${h}?`});break}
      case'angle':{const angs=[{n:'Right',d:90,e:'📐'},{n:'Acute',d:45,e:'📐'},{n:'Obtuse',d:120,e:'📐'}];const ag=angs[Math.floor(r()*angs.length)];rounds.push({v:'angle',ag,ans:ag.n,opts:shuf(['Right','Acute','Obtuse'],r),q:`What type of angle is ${ag.d}°?`});break}
      case'roman':{const romans=[{n:1,r:'I'},{n:5,r:'V'},{n:10,r:'X'},{n:50,r:'L'},{n:4,r:'IV'},{n:9,r:'IX'},{n:7,r:'VII'},{n:3,r:'III'}];const rm=romans[Math.floor(r()*romans.length)];const o=shuf(romans.map(x=>x.n),r).slice(0,4);if(!o.includes(rm.n))o[0]=rm.n;rounds.push({v:'roman',rm,opts:shuf(o,r),q:`What is ${rm.r} in numbers?`});break}
      case'skip':{const by=[2,5,10][Math.floor(r()*3)];const st=by;const s=Array.from({length:5},(_,i)=>st+by*i);const mi=1+Math.floor(r()*3);const ans=s[mi];const o=shuf([ans,ans+by,ans-by,ans+1].filter(x=>x>0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'skip',by,seq:s,mi,ans,opts:shuf(o,r),q:`Skip counting by ${by}s!`});break}
      case'bond':{const to=r()>.5?10:20;const a=Math.floor(r()*(to-1))+1;const ans=to-a;const o=shuf([ans,ans+1,ans-1,ans+2].filter(x=>x>=0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'bond',to,a,ans,opts:shuf(o,r),q:`${a} + ? = ${to}`});break}
      case'numline':{const st=Math.floor(r()*5)*5;const s=Array.from({length:6},(_,i)=>st+i);const mi=1+Math.floor(r()*4);const ans=s[mi];const o=shuf([ans,ans+1,ans-1,ans+2].filter(x=>x>=0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'numline',seq:s,mi,ans,opts:shuf(o,r),q:'Fill the number line!'});break}
      case'graph':{const items=[{n:'🍎',v:Math.floor(r()*8)+1},{n:'🍌',v:Math.floor(r()*8)+1},{n:'🍇',v:Math.floor(r()*8)+1}];const ask=items[Math.floor(r()*items.length)];rounds.push({v:'graph',items,ask:ask.n,ans:ask.v,opts:shuf([ask.v,ask.v+1,ask.v-1,ask.v+2].filter(x=>x>0),r).slice(0,4),q:`How many ${ask.n}?`});break}
      case'algebra':{const ans=Math.floor(r()*20)+1;const b=Math.floor(r()*10)+1;const total=ans+b;const o=shuf([ans,ans+1,ans-1,ans+2].filter(x=>x>0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'algebra',b,total,ans,opts:shuf(o,r),q:`x + ${b} = ${total}. Find x!`});break}
      case'measure':{const its=[{n:'Pencil',l:15,e:'✏️'},{n:'Book',l:25,e:'📕'},{n:'Eraser',l:4,e:'🧽'},{n:'Ruler',l:30,e:'📏'}];const it=its[Math.floor(r()*its.length)];const o=shuf([it.l,it.l+5,it.l-3,it.l+10].filter(x=>x>0),r).slice(0,4);if(!o.includes(it.l))o[0]=it.l;rounds.push({v:'measure',it,opts:shuf(o,r),q:`How long is a ${it.e} ${it.n}?`});break}
      case'tess':{rounds.push({v:'shape-id',sh:S2D[Math.floor(r()*S2D.length)],opts:shuf(S2D.map(s=>s.n),r).slice(0,4),q:'Which shape tessellates?'});break}
      case'tangram':{rounds.push({v:'shape-id',sh:S2D[Math.floor(r()*S2D.length)],opts:shuf(S2D.map(s=>s.n),r).slice(0,4),q:'Name the shape!'});break}
      case'coord':{const x=Math.floor(r()*5)+1,y=Math.floor(r()*5)+1;const ans=`(${x},${y})`;const o=shuf([ans,`(${x+1},${y})`,`(${x},${y+1})`,`(${x-1},${y})`],r);rounds.push({v:'coord',x,y,ans,opts:shuf(o,r),q:'What are the coordinates of the dot?'});break}
      default:{const a=Math.floor(r()*mx)+1,b=Math.floor(r()*mx)+1;const op=r()>.5;const ans=op?a+b:Math.abs(a-b);const expr=op?`${a} + ${b}`:`${Math.max(a,b)} − ${Math.min(a,b)}`;const o=shuf([ans,ans+1,ans-1,ans+3].filter(x=>x>=0),r).slice(0,4);if(!o.includes(ans))o[0]=ans;rounds.push({v:'arith',expr,ans,opts:shuf(o,r),q:`${expr} = ?`})}
    }
  }
  return rounds;
}

const Btn=({children,on,dis,ok,shown,style:s,...p})=>(
  <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} disabled={dis} onClick={on}
    style={{padding:'16px 20px',borderRadius:16,fontSize:22,fontWeight:900,fontFamily:"'Nunito',sans-serif",
      border:shown?`3px solid ${ok?'#10b981':'#ef4444'}`:'2px solid rgba(255,255,255,.12)',
      background:ok?'rgba(16,185,129,.15)':'rgba(255,255,255,.05)',color:'#fff',cursor:dis?'default':'pointer',...s}}
    {...p}>{children}</motion.button>
);

export default function MathGame({activity,difficulty,title,category,onComplete,onCorrect,onWrong,paused}){
  const rounds=useMemo(()=>gen(title,difficulty,category),[title,difficulty,category]);
  const[ri,setRi]=useState(0);const[cor,setCor]=useState(0);const[ans,setAns]=useState(false);const[next,setNext]=useState(false);
  const[ordered,setOrdered]=useState([]);
  const round=rounds[ri];if(!round)return null;
  const advance=()=>{if(ri+1>=rounds.length){onComplete?.({accuracy:Math.round((cor/rounds.length)*100),correct:cor,total:rounds.length})}else{setRi(p=>p+1);setAns(false);setNext(false);setOrdered([])}};
  const pick=(c,ok)=>{if(paused||ans)return;setAns(true);if(ok){setCor(p=>p+1);onCorrect?.()}else{onWrong?.()}setNext(true);if(ri+1>=rounds.length){const f=cor+(ok?1:0);setTimeout(()=>onComplete?.({accuracy:Math.round((f/rounds.length)*100),correct:f,total:rounds.length}),800)}};

  const R=()=>{const rd=round;switch(rd.v){

    // ── 1. COUNT OBJECTS: Animated emoji grid ──
    case'count':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',flexWrap:'wrap',gap:6,justifyContent:'center',marginBottom:20,maxWidth:320,margin:'0 auto 20px'}}>
          {Array.from({length:rd.cnt},(_,i)=><motion.span key={i} initial={{scale:0}} animate={{scale:1}} transition={{delay:i*0.04}} style={{fontSize:32}}>{rd.it}</motion.span>)}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.cnt)} dis={ans} ok={ans&&o===rd.cnt} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 1b. PICTURE ADDITION: Two groups of objects ──
    case'picadd':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:16,marginBottom:20}}>
          <div style={{padding:'12px 16px',background:'rgba(16,185,129,.1)',borderRadius:16,border:'2px solid rgba(16,185,129,.3)'}}>
            {Array.from({length:rd.a},(_,i)=><span key={i} style={{fontSize:28}}>{rd.it1}</span>)}
          </div>
          <div style={{fontSize:32,fontWeight:900,color:'#10b981'}}>+</div>
          <div style={{padding:'12px 16px',background:'rgba(251,191,36,.1)',borderRadius:16,border:'2px solid rgba(251,191,36,.3)'}}>
            {Array.from({length:rd.b},(_,i)=><span key={i} style={{fontSize:28}}>{rd.it2}</span>)}
          </div>
          <div style={{fontSize:32,fontWeight:900,color:'#fbbf24'}}>=</div>
          <div style={{fontSize:36,fontWeight:900,color:'#fbbf24',padding:'10px 20px',background:'rgba(251,191,36,.1)',borderRadius:16,border:'3px dashed #fbbf24'}}>?</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 1c. WORD PROBLEM: Story card ──
    case'wordprob':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:20,fontWeight:800,color:'#fff',lineHeight:1.8,padding:'20px 24px',background:'rgba(255,255,255,.04)',borderRadius:20,maxWidth:400,margin:'0 auto 20px',borderLeft:'4px solid #a855f7',textAlign:'left',fontFamily:"'Nunito',sans-serif"}}>{rd.text}</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 1d. PATTERN: Emoji sequence with ? ──
    case'pattern':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',gap:10,justifyContent:'center',alignItems:'center',marginBottom:24}}>
          {rd.seq.map((s,i)=><div key={i} style={{fontSize:40,padding:'8px 12px',background:'rgba(255,255,255,.06)',borderRadius:14,border:'2px solid rgba(255,255,255,.1)'}}>{s}</div>)}
          <div style={{fontSize:36,fontWeight:900,color:'#fbbf24',padding:'8px 16px',background:'rgba(251,191,36,.1)',borderRadius:14,border:'3px dashed #fbbf24'}}>?</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans} style={{fontSize:32}}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 2. ADDITION: Green plus themed ──
    case'add':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:12,marginBottom:24}}>
          <div style={{fontSize:42,fontWeight:900,color:'#10b981',padding:'10px 20px',background:'rgba(16,185,129,.1)',borderRadius:16}}>{rd.a}</div>
          <div style={{fontSize:36,color:'#10b981',fontWeight:900}}>+</div>
          <div style={{fontSize:42,fontWeight:900,color:'#10b981',padding:'10px 20px',background:'rgba(16,185,129,.1)',borderRadius:16}}>{rd.b}</div>
          <div style={{fontSize:36,color:'#fbbf24',fontWeight:900}}>=</div>
          <div style={{fontSize:42,fontWeight:900,color:'#fbbf24',padding:'10px 20px',background:'rgba(251,191,36,.1)',borderRadius:16,border:'3px dashed #fbbf24'}}>?</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 3. SUBTRACTION: Red minus themed ──
    case'sub':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:12,marginBottom:24}}>
          <div style={{fontSize:42,fontWeight:900,color:'#ef4444',padding:'10px 20px',background:'rgba(239,68,68,.1)',borderRadius:16}}>{rd.a}</div>
          <div style={{fontSize:36,color:'#ef4444',fontWeight:900}}>−</div>
          <div style={{fontSize:42,fontWeight:900,color:'#ef4444',padding:'10px 20px',background:'rgba(239,68,68,.1)',borderRadius:16}}>{rd.b}</div>
          <div style={{fontSize:36,color:'#fbbf24',fontWeight:900}}>=</div>
          <div style={{fontSize:42,fontWeight:900,color:'#fbbf24',padding:'10px 20px',background:'rgba(251,191,36,.1)',borderRadius:16,border:'3px dashed #fbbf24'}}>?</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 4. MULTIPLICATION: Purple star themed ──
    case'mult':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:48,marginBottom:8}}>⭐</div>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10,marginBottom:24}}>
          <span style={{fontSize:40,fontWeight:900,color:'#a855f7'}}>{rd.a}</span>
          <span style={{fontSize:32,color:'#a855f7',fontWeight:900}}>×</span>
          <span style={{fontSize:40,fontWeight:900,color:'#a855f7'}}>{rd.b}</span>
          <span style={{fontSize:32,color:'#fbbf24'}}>=</span>
          <span style={{fontSize:40,fontWeight:900,color:'#fbbf24',border:'3px dashed #fbbf24',borderRadius:14,padding:'6px 16px'}}>?</span>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 5. DIVISION: Blue divide themed ──
    case'div':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10,marginBottom:24}}>
          <span style={{fontSize:40,fontWeight:900,color:'#3b82f6'}}>{rd.a}</span>
          <span style={{fontSize:32,color:'#3b82f6',fontWeight:900}}>÷</span>
          <span style={{fontSize:40,fontWeight:900,color:'#3b82f6'}}>{rd.b}</span>
          <span style={{fontSize:32,color:'#fbbf24'}}>=</span>
          <span style={{fontSize:40,fontWeight:900,color:'#fbbf24',border:'3px dashed #fbbf24',borderRadius:14,padding:'6px 16px'}}>?</span>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 6. COMPARE: Two-sided scale ──
    case'compare':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:36,marginBottom:8}}>⚖️</div>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:16,marginBottom:24}}>
          <div style={{fontSize:48,fontWeight:900,color:'#60a5fa',padding:'10px 24px',background:'rgba(96,165,250,.1)',borderRadius:20}}>{rd.a}</div>
          <div style={{fontSize:40,color:'#fbbf24',fontWeight:900}}>?</div>
          <div style={{fontSize:48,fontWeight:900,color:'#a855f7',padding:'10px 24px',background:'rgba(168,85,247,.1)',borderRadius:20}}>{rd.b}</div>
        </div>
        <div style={{display:'flex',gap:14,justifyContent:'center'}}>
          {['>','<','='].map(o=><Btn key={o} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans} style={{fontSize:36,width:72,height:72,padding:0}}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 7. ODD/EVEN: Two-bin sorting ──
    case'oddeven':return(
      <div style={{textAlign:'center'}}>
        <motion.div animate={{scale:[1,1.15,1]}} transition={{repeat:Infinity,duration:1.2}} style={{fontSize:80,fontWeight:900,color:'#fbbf24',marginBottom:24}}>{rd.num}</motion.div>
        <div style={{display:'flex',gap:20,justifyContent:'center'}}>
          {['Odd','Even'].map(o=><Btn key={o} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans} style={{fontSize:24,padding:'20px 36px',background:o==='Odd'?'rgba(239,68,68,.08)':'rgba(59,130,246,.08)'}}>{o==='Odd'?'🔴':'🔵'} {o}</Btn>)}
        </div>
      </div>
    );

    // ── 8. SEQUENCE: Number chain ──
    case'seq':case'numline':case'skip':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',gap:8,justifyContent:'center',marginBottom:24}}>
          {(rd.seq).map((x,i)=><div key={i} style={{width:56,height:56,borderRadius:14,display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,fontWeight:900,background:i===(rd.mi)?'rgba(251,191,36,.1)':'rgba(255,255,255,.06)',border:i===(rd.mi)?'3px dashed #fbbf24':'2px solid rgba(255,255,255,.08)',color:i===(rd.mi)?'#fbbf24':'#fff'}}>{i===(rd.mi)?'?':x}</div>)}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 9. FRACTION: Pie visual ──
    case'fraction':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',justifyContent:'center',gap:6,marginBottom:24}}>
          {Array.from({length:rd.f.vis},(_,i)=><div key={i} style={{width:48,height:64,borderRadius:10,background:i<Math.round(rd.f.val*rd.f.vis)?'#7c3aed':'rgba(255,255,255,.1)',border:'3px solid rgba(255,255,255,.15)'}} />)}
        </div>
        <div style={{display:'flex',gap:12,justifyContent:'center'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.f.n)} dis={ans} ok={ans&&o===rd.f.n} shown={ans} style={{fontSize:32,width:72,height:72,padding:0}}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 10. PLACE VALUE: Stacked blocks ──
    case'place':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:56,fontWeight:900,color:'#fff',marginBottom:8,letterSpacing:12}}>{rd.num}</div>
        <div style={{fontSize:20,fontWeight:900,color:'#fbbf24',marginBottom:20}}>What is the <span style={{color:'#a855f7',textDecoration:'underline'}}>{rd.ask}</span> digit?</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 11. MONEY: Coin visual ──
    case'money':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',gap:8,justifyContent:'center',marginBottom:20,flexWrap:'wrap'}}>
          {rd.coins.map((c,i)=><motion.div key={i} initial={{scale:0}} animate={{scale:1}} transition={{delay:i*0.1}} style={{width:56,height:56,borderRadius:'50%',background:'linear-gradient(135deg,#fbbf24,#f59e0b)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,fontWeight:900,color:'#000',boxShadow:'0 4px 12px rgba(251,191,36,.3)'}}>₹{c.v}</motion.div>)}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.tot)} dis={ans} ok={ans&&o===rd.tot} shown={ans}>₹{o}</Btn>)}
        </div>
      </div>
    );

    // ── 12. CLOCK: SVG clock with digital display ──
    case'clock':return(
      <div style={{textAlign:'center'}}>
        <ClockFace hour={rd.hr} minutes={0} />
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans} style={{fontFamily:'monospace',fontSize:22}}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 13. CLOCK ADVANCED: SVG clock with minutes ──
    case'clock-adv':return(
      <div style={{textAlign:'center'}}>
        <ClockFace hour={rd.hr} minutes={rd.mn} />
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans} style={{fontFamily:'monospace',fontSize:22}}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 14. TIME SORT: Activity cards ──
    case'time-sort':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:64,marginBottom:8}}>{rd.e}</div>
        <div style={{fontSize:28,fontWeight:900,color:'#fff',marginBottom:20}}>"{rd.act}"</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:340,margin:'0 auto'}}>
          {['Morning','Afternoon','Evening','Night'].map(o=><Btn key={o} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o==='Morning'?'🌅':o==='Afternoon'?'☀️':o==='Evening'?'🌆':'🌙'} {o}</Btn>)}
        </div>
      </div>
    );

    // ── 15. DURATION: Timeline visual ──
    case'duration':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:16,marginBottom:24}}>
          <div style={{fontSize:28,fontWeight:900,color:'#10b981',padding:'12px 20px',background:'rgba(16,185,129,.1)',borderRadius:16}}>🕐 {rd.st}</div>
          <div style={{fontSize:24,color:'#fbbf24'}}>→→→</div>
          <div style={{fontSize:28,fontWeight:900,color:'#3b82f6',padding:'12px 20px',background:'rgba(59,130,246,.1)',borderRadius:16}}>🕐 {rd.ed}</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o} hrs</Btn>)}
        </div>
      </div>
    );

    // ── 16. CALENDAR: Month chain ──
    case'calendar':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:48,marginBottom:8}}>📅</div>
        <div style={{fontSize:28,fontWeight:900,color:'#a855f7',marginBottom:20}}>{rd.month} → ?</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:340,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 16b. CLOCK MATCH: SVG clock + digital matching ──
    case'clockmatch':return(
      <div style={{textAlign:'center'}}>
        <ClockFace hour={rd.hr} minutes={0} />
        <div style={{fontSize:14,color:'rgba(255,255,255,.5)',marginBottom:10}}>Match the analogue clock to digital time ⬇</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans} style={{fontFamily:'monospace',fontSize:24,letterSpacing:2}}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 16c. CLOCK LABEL: name the parts ──
    case'clocklabel':return(
      <div style={{textAlign:'center'}}>
        <ClockFace hour={3} minutes={15} />
        <div style={{fontSize:18,fontWeight:800,color:'#a78bfa',padding:'12px 20px',background:'rgba(168,85,247,.08)',borderRadius:14,display:'inline-block',marginBottom:16,maxWidth:340}}>"{rd.it.d}"</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.n)} dis={ans} ok={ans&&o===rd.it.n} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 16d. CLOCK PICK: 4 mini SVG clocks ──
    case'clockpick':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:20,fontWeight:900,color:'#fbbf24',marginBottom:14}}>Which clock shows {rd.target}:00?</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:12,maxWidth:340,margin:'0 auto'}}>
          {rd.clocks.map((c,i)=>{
            const isOk=c.correct;
            return <motion.button key={i} whileHover={{scale:1.05}} whileTap={{scale:0.95}} disabled={ans} onClick={()=>pick(c.hr,isOk)}
              style={{padding:'8px',borderRadius:16,border:ans?`3px solid ${isOk?'#10b981':'rgba(255,255,255,.08)'}`:"2px solid rgba(255,255,255,.1)",background:ans&&isOk?'rgba(16,185,129,.12)':'rgba(255,255,255,.04)',cursor:ans?'default':'pointer',display:'flex',flexDirection:'column',alignItems:'center'}}>
              <MiniClock hour={c.hr} />
            </motion.button>
          })}
        </div>
      </div>
    );

    // ── 16e. AM/PM: Time with context ──
    case'ampm':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:48,fontWeight:900,color:'#fff',marginBottom:8,fontFamily:'monospace'}}>{rd.it.t}</div>
        <div style={{fontSize:18,color:'#a78bfa',marginBottom:20}}>{rd.it.why}</div>
        <div style={{display:'flex',gap:20,justifyContent:'center'}}>
          {['AM','PM'].map(o=><Btn key={o} on={()=>pick(o,o===rd.it.p)} dis={ans} ok={ans&&o===rd.it.p} shown={ans} style={{padding:'20px 40px',fontSize:24}} accent={o==='AM'?'rgba(251,191,36,.3)':'rgba(59,130,246,.3)'}>{o==='AM'?'🌅':'🌙'} {o}</Btn>)}
        </div>
      </div>
    );

    // ── 16f. ACTIVITY TIME: Match activity to time ──
    case'acttime':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:56,marginBottom:4}}>{rd.it.e}</div>
        <div style={{fontSize:24,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.n}</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:340,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.t)} dis={ans} ok={ans&&o===rd.it.t} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 16g. QUARTER: Quarter past/to ──
    case'quarter':return(
      <div style={{textAlign:'center'}}>
        <ClockFace hour={rd.hr} minutes={rd.mn} />
        <div style={{fontSize:18,fontWeight:800,color:'#10b981',marginBottom:16}}>"{rd.label}"</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans} style={{fontFamily:'monospace'}}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 16h. TIME WORD PROBLEM: Story card ──
    case'timeword':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:18,fontWeight:800,color:'#fff',lineHeight:1.8,padding:'16px 20px',background:'rgba(255,255,255,.04)',borderRadius:18,maxWidth:400,margin:'0 auto 18px',borderLeft:'4px solid #3b82f6',textAlign:'left',fontFamily:"'Nunito',sans-serif"}}>{rd.text}</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 16i. EVENT ORDER: Tap to sort ──
    case'eventorder':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:14,color:'rgba(255,255,255,.5)',marginBottom:10}}>Tap events in time order:</div>
        <div style={{display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center',marginBottom:14}}>
          {(ans?rd.sorted:rd.evts).map((e,i)=><motion.div key={i} initial={{scale:0}} animate={{scale:1}} style={{padding:'10px 14px',borderRadius:12,background:ans?'rgba(16,185,129,.12)':'rgba(255,255,255,.06)',border:`2px solid ${ans?'#10b981':'rgba(255,255,255,.1)'}`,fontSize:16,fontWeight:800,color:'#fff'}}>{i+1}. {e.n}</motion.div>)}
        </div>
        {!ans&&<div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:340,margin:'0 auto'}}>
          {rd.evts.map((e,i)=><Btn key={i} on={()=>{const ok=rd.sorted.findIndex(x=>x.n===e.n)===0;pick(e.n,ok)}} dis={ans}>{e.n}</Btn>)}
        </div>}
      </div>
    );

    // ── 16j. DAY ORDER: What day next ──
    case'dayorder':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:24,fontWeight:900,color:'#fbbf24',padding:'12px 24px',background:'rgba(251,191,36,.08)',borderRadius:16,display:'inline-block',marginBottom:16}}>📅 {rd.cur}</div>
        <div style={{fontSize:18,color:'rgba(255,255,255,.6)',marginBottom:16}}>→ What day comes next?</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:340,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 16k. MONTH ORDER: What month next ──
    case'monthorder':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:24,fontWeight:900,color:'#a855f7',padding:'12px 24px',background:'rgba(168,85,247,.08)',borderRadius:16,display:'inline-block',marginBottom:16}}>📅 {rd.cur}</div>
        <div style={{fontSize:18,color:'rgba(255,255,255,.6)',marginBottom:16}}>→ What month comes next?</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:340,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 16l. 24-HOUR: Conversion card ──
    case'24hr':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:48,fontWeight:900,color:'#3b82f6',fontFamily:'monospace',padding:'16px 28px',background:'rgba(59,130,246,.1)',borderRadius:18,display:'inline-block',marginBottom:20}}>{rd.h24}:00</div>
        <div style={{fontSize:16,color:'rgba(255,255,255,.5)',marginBottom:14}}>Convert to 12-hour time ⬇</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 16m. TIME CONVERSION: Unit convert ──
    case'timeconv':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:20,fontWeight:800,color:'#fff',padding:'16px 24px',background:'rgba(255,255,255,.04)',borderRadius:16,maxWidth:360,margin:'0 auto 20px',borderLeft:'4px solid #10b981',textAlign:'left'}}>{rd.text}</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 16n. CLOCK PUZZLE: Time + add hours ──
    case'clockpuzzle':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:14,marginBottom:20}}>
          <div style={{fontSize:28,fontWeight:900,color:'#10b981',padding:'12px 20px',background:'rgba(16,185,129,.1)',borderRadius:16,fontFamily:'monospace'}}>🕐 {rd.st}:00</div>
          <div style={{fontSize:22,color:'#fbbf24',fontWeight:900}}>+ {rd.add}h</div>
          <div style={{fontSize:28,fontWeight:900,color:'#fbbf24',padding:'12px 20px',background:'rgba(251,191,36,.1)',borderRadius:16,border:'3px dashed #fbbf24'}}>?</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 16o. CALENDAR MATH: Days between dates ──
    case'calmath':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:14,marginBottom:20}}>
          <div style={{fontSize:22,fontWeight:900,color:'#a855f7',padding:'10px 18px',background:'rgba(168,85,247,.1)',borderRadius:14}}>📅 {rd.mo} {rd.d1}</div>
          <div style={{fontSize:20,color:'#fbbf24'}}>→</div>
          <div style={{fontSize:22,fontWeight:900,color:'#3b82f6',padding:'10px 18px',background:'rgba(59,130,246,.1)',borderRadius:14}}>📅 {rd.mo} {rd.d2}</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o} days</Btn>)}
        </div>
      </div>
    );

    // ── 16p. MINUTE DIFF: Timeline with minutes ──
    case'mindiff':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:14,marginBottom:20}}>
          <div style={{fontSize:24,fontWeight:900,color:'#10b981',padding:'10px 18px',background:'rgba(16,185,129,.1)',borderRadius:14,fontFamily:'monospace'}}>🕐 {rd.t1}</div>
          <div style={{fontSize:20,color:'#fbbf24'}}>→→→</div>
          <div style={{fontSize:24,fontWeight:900,color:'#3b82f6',padding:'10px 18px',background:'rgba(59,130,246,.1)',borderRadius:14,fontFamily:'monospace'}}>🕐 {rd.t2}</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o} min</Btn>)}
        </div>
      </div>
    );

    // ── 16q. TIMETABLE: Show clock → guess subject ──
    case'timetable':return(
      <div style={{textAlign:'center'}}>
        <ClockFace hour={rd.subj.hr} minutes={0} size={160} />
        <div style={{fontSize:14,color:'rgba(255,255,255,.5)',marginBottom:12}}>The clock shows {rd.subj.hr>12?rd.subj.hr-12:rd.subj.hr}:00 — What class is this?</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:340,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.subj.n)} dis={ans} ok={ans&&o===rd.subj.n} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 16r. BUILD TIMETABLE: Subject → schedule time ──
    case'buildtt':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:56,marginBottom:4}}>{rd.subj.e}</div>
        <div style={{fontSize:24,fontWeight:900,color:'#fff',marginBottom:6}}>{rd.subj.n}</div>
        <div style={{fontSize:14,color:'rgba(255,255,255,.5)',marginBottom:14}}>Schedule this class at the right time 📋</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.subj.t)} dis={ans} ok={ans&&o===rd.subj.t} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 17. SHAPE ID: Big emoji shape ──
    case'shape-id':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:88,marginBottom:16}}>{rd.sh.e}</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:340,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.sh.n)} dis={ans} ok={ans&&o===rd.sh.n} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 18. 2D vs 3D: Two-door choice ──
    case'2d3d':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:80,marginBottom:8}}>{rd.it.e}</div>
        <div style={{fontSize:24,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.n}</div>
        <div style={{display:'flex',gap:20,justifyContent:'center'}}>
          {['2D','3D'].map(o=><Btn key={o} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans} style={{fontSize:28,padding:'20px 40px',background:o==='2D'?'rgba(59,130,246,.08)':'rgba(168,85,247,.08)'}}>{o==='2D'?'📄':'📦'} {o}</Btn>)}
        </div>
      </div>
    );

    // ── 19. SHAPE PROPERTIES: Sides/corners ──
    case'shape-prop':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:80,marginBottom:8}}>{rd.sh.e}</div>
        <div style={{fontSize:22,fontWeight:900,color:'#fbbf24',marginBottom:20}}>How many {rd.askS?'sides':'corners'}?</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:260,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans} style={{fontSize:28}}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 20. SYMMETRY: Mirror visual ──
    case'symmetry':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:80,marginBottom:8}}>{rd.it.e}</div>
        <div style={{fontSize:24,fontWeight:900,color:'#fff',marginBottom:8}}>{rd.it.n}</div>
        <div style={{fontSize:18,color:'#a78bfa',marginBottom:20}}>🪞 Does it have a line of symmetry?</div>
        <div style={{display:'flex',gap:20,justifyContent:'center'}}>
          {['Yes','No'].map(o=><Btn key={o} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans} style={{fontSize:24,padding:'20px 40px'}}>{o==='Yes'?'✅':'❌'} {o}</Btn>)}
        </div>
      </div>
    );

    // ── 21. AREA/PERIMETER: Grid rectangle ──
    case'area':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'inline-grid',gridTemplateColumns:`repeat(${rd.w},1fr)`,gap:2,marginBottom:16}}>
          {Array.from({length:rd.w*rd.h},(_,i)=><div key={i} style={{width:20,height:20,background:rd.isA?'#7c3aed':'transparent',border:'2px solid #7c3aed',borderRadius:3}} />)}
        </div>
        <div style={{fontSize:18,color:'#fbbf24',fontWeight:900,marginBottom:16}}>{rd.w} × {rd.h} → {rd.isA?'Area':'Perimeter'} = ?</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 22. ANGLE: Protractor visual ──
    case'angle':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:64,marginBottom:8}}>📐</div>
        <div style={{fontSize:48,fontWeight:900,color:'#fbbf24',marginBottom:20}}>{rd.ag.d}°</div>
        <div style={{display:'flex',gap:12,justifyContent:'center'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 23. ROMAN NUMERALS: Scroll themed ──
    case'roman':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:48,marginBottom:8}}>📜</div>
        <div style={{fontSize:56,fontWeight:900,color:'#fbbf24',marginBottom:20,fontFamily:"serif",letterSpacing:8}}>{rd.rm.r}</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.rm.n)} dis={ans} ok={ans&&o===rd.rm.n} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 24. NUMBER BONDS: Heart connection ──
    case'bond':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10,marginBottom:24}}>
          <div style={{fontSize:40,fontWeight:900,color:'#10b981',padding:'10px 20px',background:'rgba(16,185,129,.1)',borderRadius:16}}>{rd.a}</div>
          <div style={{fontSize:32,color:'#fff',fontWeight:900}}>+</div>
          <div style={{fontSize:40,fontWeight:900,color:'#fbbf24',padding:'10px 20px',background:'rgba(251,191,36,.1)',borderRadius:16,border:'3px dashed #fbbf24'}}>?</div>
          <div style={{fontSize:32,color:'#fff',fontWeight:900}}>=</div>
          <div style={{fontSize:40,fontWeight:900,color:'#a855f7',padding:'10px 20px',background:'rgba(168,85,247,.1)',borderRadius:16}}>{rd.to}</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 25. BAR GRAPH: Visual bars ──
    case'graph':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',gap:20,justifyContent:'center',alignItems:'flex-end',marginBottom:24,height:120}}>
          {rd.items.map((it,i)=><div key={i} style={{textAlign:'center'}}>
            <div style={{width:48,height:it.v*14,background:it.n===rd.ask?'#fbbf24':'rgba(255,255,255,.15)',borderRadius:'8px 8px 0 0',transition:'height .3s'}} />
            <div style={{fontSize:28,marginTop:4}}>{it.n}</div>
          </div>)}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── 26. ALGEBRA: Mystery box ──
    case'algebra':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10,marginBottom:24}}>
          <div style={{fontSize:40,fontWeight:900,color:'#ef4444',padding:'10px 20px',background:'rgba(239,68,68,.1)',borderRadius:16,border:'3px dashed #ef4444'}}>x</div>
          <span style={{fontSize:32,color:'#fff',fontWeight:900}}>+</span>
          <span style={{fontSize:40,fontWeight:900,color:'#3b82f6'}}>{rd.b}</span>
          <span style={{fontSize:32,color:'#fbbf24'}}>=</span>
          <span style={{fontSize:40,fontWeight:900,color:'#10b981'}}>{rd.total}</span>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>x = {o}</Btn>)}
        </div>
      </div>
    );

    // ── 27. MEASUREMENT: Ruler visual ──
    case'measure':return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:64,marginBottom:8}}>{rd.it.e}</div>
        <div style={{fontSize:24,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.n}</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.l)} dis={ans} ok={ans&&o===rd.it.l} shown={ans}>{o} cm</Btn>)}
        </div>
      </div>
    );

    // ── 28. COORDINATE: Dot grid ──
    case'coord':return(
      <div style={{textAlign:'center'}}>
        <div style={{display:'inline-grid',gridTemplateColumns:'repeat(6,1fr)',gap:4,marginBottom:20}}>
          {Array.from({length:36},(_,i)=>{const row=5-Math.floor(i/6),col=i%6;const isDot=col===rd.x&&row===rd.y;return<div key={i} style={{width:32,height:32,borderRadius:'50%',background:isDot?'#fbbf24':'rgba(255,255,255,.06)',border:'1px solid rgba(255,255,255,.1)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:isDot?14:8,fontWeight:900,color:isDot?'#000':'rgba(255,255,255,.3)'}}>{isDot?'⭐':''}</div>})}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );

    // ── DEFAULT: Generic arithmetic ──
    default:return(
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:40,fontWeight:900,color:'#fbbf24',marginBottom:24}}>{rd.expr} = ?</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10,maxWidth:300,margin:'0 auto'}}>
          {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
        </div>
      </div>
    );
  }};

  return(
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',boxSizing:'border-box',overflow:'hidden',padding:'8px 12px'}}>
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:8,flexShrink:0}}>
        <div style={{flex:1,height:10,background:'rgba(255,255,255,.08)',borderRadius:99,overflow:'hidden'}}>
          <motion.div animate={{width:`${((ri+1)/rounds.length)*100}%`}} style={{height:'100%',borderRadius:99,background:'linear-gradient(90deg,#3b82f6,#7c3aed)'}} />
        </div>
        <div style={{fontSize:16,fontWeight:900,color:'rgba(255,255,255,.6)'}}>{ri+1}/{rounds.length}</div>
      </div>
      <div style={{fontSize:26,fontWeight:900,color:'#fff',textAlign:'center',marginBottom:16,fontFamily:"'Nunito',sans-serif",flexShrink:0}}>{round.q}</div>
      <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',minHeight:0}}>
        <AnimatePresence mode="wait">
          <motion.div key={ri} initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}} style={{width:'100%',display:'flex',justifyContent:'center'}}>{R()}</motion.div>
        </AnimatePresence>
      </div>
      {next&&ri+1<rounds.length&&<motion.button initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} onClick={advance} style={{marginTop:10,padding:'14px 36px',borderRadius:18,border:'none',background:'linear-gradient(135deg,#3b82f6,#7c3aed)',color:'#fff',fontSize:18,fontWeight:900,cursor:'pointer',boxShadow:'0 4px 16px rgba(59,130,246,.4)',alignSelf:'center',flexShrink:0}}>Next →</motion.button>}
    </div>
  );
}

function ClockFace({hour,minutes=0,size=180}){
  const h=((hour%12)+minutes/60)*30,m=minutes*6;
  const c=size/2,r=c-10;
  const digital=`${hour}:${String(minutes).padStart(2,'0')}`;
  return(
    <div style={{textAlign:'center',margin:'0 auto 16px'}}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{display:'block',margin:'0 auto'}}>
        <circle cx={c} cy={c} r={r} fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.15)" strokeWidth="3" />
        <circle cx={c} cy={c} r={r-4} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="1" />
        {Array.from({length:60},(_,i)=>{const a=i*6-90;const inner=i%5===0?r-12:r-6;const outer=r-2;return<line key={`t${i}`} x1={c+inner*Math.cos(a*Math.PI/180)} y1={c+inner*Math.sin(a*Math.PI/180)} x2={c+outer*Math.cos(a*Math.PI/180)} y2={c+outer*Math.sin(a*Math.PI/180)} stroke={i%5===0?'rgba(255,255,255,.5)':'rgba(255,255,255,.15)'} strokeWidth={i%5===0?2:1} />})}
        {Array.from({length:12},(_,i)=>{const a=(i+1)*30-90;const x=c+(r-24)*Math.cos(a*Math.PI/180),y=c+(r-24)*Math.sin(a*Math.PI/180);return<text key={i} x={x} y={y} fill="rgba(255,255,255,.8)" fontSize={size>140?"16":"12"} fontWeight="900" fontFamily="'Nunito',sans-serif" textAnchor="middle" dominantBaseline="middle">{i+1}</text>})}
        <line x1={c} y1={c} x2={c+(r*0.45)*Math.cos((h-90)*Math.PI/180)} y2={c+(r*0.45)*Math.sin((h-90)*Math.PI/180)} stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
        <line x1={c} y1={c} x2={c+(r*0.65)*Math.cos((m-90)*Math.PI/180)} y2={c+(r*0.65)*Math.sin((m-90)*Math.PI/180)} stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />
        <circle cx={c} cy={c} r="6" fill="#fbbf24" />
        <circle cx={c} cy={c} r="3" fill="#000" />
      </svg>
      <div style={{marginTop:6,fontSize:24,fontWeight:900,color:'#fbbf24',fontFamily:'monospace',letterSpacing:3,textShadow:'0 0 12px rgba(251,191,36,.3)'}}>{digital}</div>
    </div>
  );
}

function MiniClock({hour}){
  const h=((hour%12))*30;
  return(
    <div style={{textAlign:'center'}}>
      <svg width="80" height="80" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="35" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.15)" strokeWidth="2" />
        {Array.from({length:12},(_,i)=>{const a=(i+1)*30-90;const x=40+26*Math.cos(a*Math.PI/180),y=40+26*Math.sin(a*Math.PI/180);return<text key={i} x={x} y={y} fill="rgba(255,255,255,.6)" fontSize="9" fontWeight="800" textAnchor="middle" dominantBaseline="middle">{i+1}</text>})}
        <line x1="40" y1="40" x2={40+18*Math.cos((h-90)*Math.PI/180)} y2={40+18*Math.sin((h-90)*Math.PI/180)} stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
        <circle cx="40" cy="40" r="3" fill="#fbbf24" />
      </svg>
      <div style={{fontSize:13,fontWeight:900,color:'#fbbf24',fontFamily:'monospace',marginTop:2}}>{hour}:00</div>
    </div>
  );
}
