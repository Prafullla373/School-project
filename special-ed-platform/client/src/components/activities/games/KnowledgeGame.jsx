import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ════════════════════════════════════════════════════════════════
   🌍 KNOWLEDGE ENGINE v2 — Title-matched, unique per activity
   Covers: General Knowledge & Life Skills + Science & Nature
════════════════════════════════════════════════════════════════ */

function rng(s){let x=s;return()=>{x=(x*9301+49297)%233280;return x/233280}}
function shuf(a,r){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}

const DB={
  obj:[{n:'Fan',e:'🌀'},{n:'Chair',e:'🪑'},{n:'Table',e:'🪵'},{n:'Book',e:'📚'},{n:'Clock',e:'🕐'},{n:'Lamp',e:'💡'},{n:'Phone',e:'📱'},{n:'Bag',e:'🎒'},{n:'Cup',e:'☕'}],
  fruits:[{n:'Apple',e:'🍎'},{n:'Banana',e:'🍌'},{n:'Grapes',e:'🍇'},{n:'Orange',e:'🍊'},{n:'Mango',e:'🥭'},{n:'Watermelon',e:'🍉'}],
  vegs:[{n:'Carrot',e:'🥕'},{n:'Tomato',e:'🍅'},{n:'Broccoli',e:'🥦'},{n:'Corn',e:'🌽'},{n:'Potato',e:'🥔'},{n:'Onion',e:'🧅'}],
  school:[{n:'Pencil',e:'✏️'},{n:'Eraser',e:'🧽'},{n:'Ruler',e:'📏'},{n:'Scissors',e:'✂️'},{n:'Bag',e:'🎒'},{n:'Book',e:'📖'}],
  house:[{n:'Fan',e:'🌀'},{n:'Door',e:'🚪'},{n:'Window',e:'🪟'},{n:'Bed',e:'🛏️'},{n:'Sofa',e:'🛋️'},{n:'TV',e:'📺'}],
  body:[{n:'Eyes',e:'👀',u:'See'},{n:'Ears',e:'👂',u:'Hear'},{n:'Nose',e:'👃',u:'Smell'},{n:'Mouth',e:'👄',u:'Taste'},{n:'Hands',e:'✋',u:'Touch'},{n:'Legs',e:'🦵',u:'Walk'}],
  farm:[{n:'Cow',e:'🐮',p:'Milk 🥛'},{n:'Hen',e:'🐔',p:'Eggs 🥚'},{n:'Sheep',e:'🐑',p:'Wool 🧶'},{n:'Horse',e:'🐴',p:'Ride 🏇'},{n:'Dog',e:'🐶',p:'Guard 🛡️'}],
  transport:[{n:'Car',e:'🚗',t:'Land'},{n:'Bus',e:'🚌',t:'Land'},{n:'Plane',e:'✈️',t:'Air'},{n:'Ship',e:'🚢',t:'Water'},{n:'Train',e:'🚂',t:'Land'},{n:'Helicopter',e:'🚁',t:'Air'},{n:'Boat',e:'⛵',t:'Water'}],
  weather:[{n:'Sunny',e:'☀️',s:'Summer'},{n:'Rainy',e:'🌧️',s:'Monsoon'},{n:'Snowy',e:'❄️',s:'Winter'},{n:'Windy',e:'💨',s:'Autumn'}],
  food:[{n:'Pizza',e:'🍕',t:'Junk'},{n:'Salad',e:'🥗',t:'Healthy'},{n:'Apple',e:'🍎',t:'Healthy'},{n:'Burger',e:'🍔',t:'Junk'},{n:'Carrot',e:'🥕',t:'Healthy'},{n:'Chips',e:'🍟',t:'Junk'},{n:'Rice',e:'🍚',t:'Healthy'},{n:'Candy',e:'🍬',t:'Junk'},{n:'Milk',e:'🥛',t:'Healthy'},{n:'Soda',e:'🥤',t:'Junk'},{n:'Egg',e:'🥚',t:'Healthy'},{n:'Donut',e:'🍩',t:'Junk'},{n:'Banana',e:'🍌',t:'Healthy'},{n:'Ice Cream',e:'🍦',t:'Junk'}],
  meals:[{n:'Dal Rice',e:'🍛'},{n:'Roti Sabzi',e:'🫓'},{n:'Idli Sambar',e:'🥣'},{n:'Fruit Bowl',e:'🍇'},{n:'Khichdi',e:'🥘'},{n:'Poha',e:'🫕'},{n:'Dosa',e:'🥞'}],
  living:[{n:'Dog',e:'🐶',t:'Living'},{n:'Tree',e:'🌲',t:'Living'},{n:'Rock',e:'🪨',t:'Non-living'},{n:'Bird',e:'🐦',t:'Living'},{n:'Chair',e:'🪑',t:'Non-living'},{n:'Fish',e:'🐟',t:'Living'},{n:'Book',e:'📚',t:'Non-living'},{n:'Flower',e:'🌸',t:'Living'},{n:'Car',e:'🚗',t:'Non-living'}],
  plant:[{n:'Root',e:'🌱',r:'Absorbs water'},{n:'Stem',e:'🌿',r:'Supports plant'},{n:'Leaf',e:'🍃',r:'Makes food'},{n:'Flower',e:'🌸',r:'Reproduction'},{n:'Fruit',e:'🍎',r:'Has seeds'}],
  habitat:[{a:'🐟 Fish',h:'Water 💧'},{a:'🐪 Camel',h:'Desert 🏜️'},{a:'🐧 Penguin',h:'Arctic ❄️'},{a:'🐒 Monkey',h:'Forest 🌳'},{a:'🦅 Eagle',h:'Mountain ⛰️'}],
  senses:[{s:'See',o:'Eyes 👀'},{s:'Hear',o:'Ears 👂'},{s:'Smell',o:'Nose 👃'},{s:'Taste',o:'Tongue 👅'},{s:'Touch',o:'Skin ✋'}],
  safety:[{a:'Look both ways before crossing 🚶',t:'Safe'},{a:'Talk to strangers online 💻',t:'Unsafe'},{a:'Wear seatbelt in car 🚗',t:'Safe'},{a:'Run with scissors ✂️',t:'Unsafe'},{a:'Wash hands before eating 🧼',t:'Safe'},{a:'Share passwords 🔑',t:'Unsafe'},{a:'Tell parents where you go 👨‍👩‍👧',t:'Safe'},{a:'Play with fire 🔥',t:'Unsafe'},{a:'Eat fruits and vegetables 🥕',t:'Safe'},{a:'Touch electrical wires ⚡',t:'Unsafe'},{a:'Wear helmet while cycling 🚴',t:'Safe'},{a:'Swim alone without adults 🏊',t:'Unsafe'},{a:'Sleep 8 hours every night 😴',t:'Safe'},{a:'Open door for strangers 🚪',t:'Unsafe'}],
  recycle:[{i:'Paper',e:'📄',b:'Blue 🔵'},{i:'Plastic',e:'🧴',b:'Yellow 🟡'},{i:'Banana Peel',e:'🍌',b:'Green 🟢'},{i:'Glass',e:'🥃',b:'White ⚪'},{i:'Food Waste',e:'🍂',b:'Green 🟢'}],
  hygiene:[{i:'Brush teeth',e:'🪥',w:'Morning & Night'},{i:'Wash hands',e:'🧼',w:'Before eating'},{i:'Bath',e:'🛁',w:'Daily'},{i:'Comb hair',e:'💇',w:'Morning'},{i:'Cut nails',e:'💅',w:'Weekly'}],
  helpers:[{n:'Doctor',e:'👨‍⚕️',d:'Treats sick people'},{n:'Teacher',e:'👩‍🏫',d:'Teaches students'},{n:'Firefighter',e:'👨‍🚒',d:'Puts out fire'},{n:'Police',e:'👮',d:'Keeps us safe'},{n:'Farmer',e:'👩‍🌾',d:'Grows food'},{n:'Chef',e:'👨‍🍳',d:'Cooks food'},{n:'Pilot',e:'👨‍✈️',d:'Flies aeroplanes'},{n:'Nurse',e:'👩‍⚕️',d:'Cares for patients'},{n:'Postman',e:'📬',d:'Delivers letters'},{n:'Dentist',e:'🦷',d:'Fixes teeth'}],
  days:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
  months:['January','February','March','April','May','June','July','August','September','October','November','December'],
  family:[{r:'Mother',e:'👩'},{r:'Father',e:'👨'},{r:'Brother',e:'👦'},{r:'Sister',e:'👧'},{r:'Grandmother',e:'👵'},{r:'Grandfather',e:'👴'}],
  festivals:[{n:'Diwali',e:'🪔',d:'Festival of lights'},{n:'Holi',e:'🎨',d:'Festival of colours'},{n:'Eid',e:'🌙',d:'Festival after fasting'},{n:'Christmas',e:'🎄',d:'Birth of Jesus'}],
  india:[{q:'National animal?',a:'Tiger 🐅',o:['Tiger 🐅','Lion 🦁','Elephant 🐘','Peacock 🦚']},{q:'National bird?',a:'Peacock 🦚',o:['Peacock 🦚','Eagle 🦅','Parrot 🦜','Sparrow 🐦']},{q:'National flower?',a:'Lotus 🪷',o:['Lotus 🪷','Rose 🌹','Sunflower 🌻','Lily 🌺']},{q:'Capital of India?',a:'New Delhi',o:['New Delhi','Mumbai','Kolkata','Chennai']},{q:'National fruit?',a:'Mango 🥭',o:['Mango 🥭','Apple 🍎','Banana 🍌','Orange 🍊']}],
  lifecycle:['🥚 Egg','🐛 Caterpillar','🫘 Chrysalis','🦋 Butterfly'],
  foodchain:['🌿 Plant','🐛 Insect','🐸 Frog','🐍 Snake','🦅 Eagle'],
  watercycle:['☀️ Evaporation','☁️ Condensation','🌧️ Precipitation','💧 Collection'],
  states:[{n:'Solid',e:'🧊',x:'Ice'},{n:'Liquid',e:'💧',x:'Water'},{n:'Gas',e:'💨',x:'Steam'}],
  planets:['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune'],
  young:[{a:'Cat 🐱',y:'Kitten'},{a:'Dog 🐶',y:'Puppy'},{a:'Cow 🐮',y:'Calf'},{a:'Horse 🐴',y:'Foal'},{a:'Hen 🐔',y:'Chick'},{a:'Frog 🐸',y:'Tadpole'}],
  float:[{n:'Wood',e:'🪵',t:'Float'},{n:'Stone',e:'🪨',t:'Sink'},{n:'Leaf',e:'🍃',t:'Float'},{n:'Coin',e:'🪙',t:'Sink'},{n:'Ball',e:'🏀',t:'Float'},{n:'Key',e:'🔑',t:'Sink'}],
  hotcold:[{n:'Ice',e:'🧊',t:'Cold'},{n:'Fire',e:'🔥',t:'Hot'},{n:'Sun',e:'☀️',t:'Hot'},{n:'Snow',e:'❄️',t:'Cold'},{n:'Tea',e:'☕',t:'Hot'},{n:'Ice Cream',e:'🍦',t:'Cold'}],
  herbi:[{n:'Cow',e:'🐮',t:'Herbivore'},{n:'Lion',e:'🦁',t:'Carnivore'},{n:'Bear',e:'🐻',t:'Omnivore'},{n:'Rabbit',e:'🐰',t:'Herbivore'},{n:'Tiger',e:'🐯',t:'Carnivore'},{n:'Human',e:'🧑',t:'Omnivore'}],
  machines:[{n:'Scissors',e:'✂️',t:'Lever'},{n:'Ramp',e:'📐',t:'Inclined Plane'},{n:'Wheel',e:'🛞',t:'Wheel & Axle'},{n:'Screw',e:'🔩',t:'Screw'}],
  materials:[{n:'Glass',e:'🥃',p:'Hard & Smooth'},{n:'Sponge',e:'🧽',p:'Soft & Rough'},{n:'Wood',e:'🪵',p:'Hard & Rough'},{n:'Silk',e:'🧣',p:'Soft & Smooth'}],
};

/* ── EXPLICIT title→config ── */
const TH={
  'identify 9 everyday objects':{v:'identify',pool:'obj',q:'What is this object?'},
  'name the fruits':{v:'identify',pool:'fruits',q:'Name this fruit!'},
  'sort school items':{v:'identify',pool:'school',q:'What school item is this?'},
  'name objects house fan':{v:'identify',pool:'house',q:'Name this household object!'},
  'label everyday objects':{v:'identify',pool:'obj',q:'Label this object!'},
  'personal hygiene match item to use':{v:'hygiene',q:'When do you use this?'},
  'body parts identification':{v:'body',q:'What body part is this?'},
  'farm animals recognition':{v:'farm',q:'Which farm animal is this?'},
  'days of week ordering':{v:'order',seq:'days',q:'What day comes next?'},
  'colours & shapes in daily life':{v:'identify',pool:'obj',q:'What is this?'},
  'community helpers who does what':{v:'helpers',q:'What does this helper do?'},
  'transport types land/sea/air sort':{v:'transport',q:'Land, Water, or Air?'},
  'weather & seasons matching':{v:'weather',q:'What weather is this?'},
  'my family tree':{v:'family',q:'Who is this family member?'},
  'months of year in order':{v:'order',seq:'months',q:'Which month comes next?'},
  'good vs bad habits sort':{v:'safety',q:'Good habit or bad habit?'},
  'food groups sorting':{v:'foodsort',q:'Healthy or junk food?'},
  'safe vs unsafe what do i do':{v:'safety',q:'Is this safe or unsafe?'},
  'indian festivals & symbols':{v:'festival',q:'Which festival is this?'},
  'label the classroom':{v:'identify',pool:'school',q:'Name this classroom item!'},
  'healthy vs junk food sort':{v:'foodsort',q:'Healthy or junk food?'},
  'daily routine sequence cards':{v:'order',seq:'routine',q:'Put in the right order!'},
  'map reading india map & states':{v:'india',q:'India quiz!'},
  'food groups & nutrition facts':{v:'foodsort',q:'Which food group?'},
  'environmental awareness':{v:'recycle',q:'Which bin does this go in?'},
  'recycling & waste sorting':{v:'recycle',q:'Sort into the right bin!'},
  'india national symbols quiz':{v:'india',q:'India national symbols!'},
  'plan a healthy weekly meal':{v:'mealplan',q:'Pick a healthy meal for each day!'},
  'identify living & non-living':{v:'living',q:'Living or non-living?'},
  'name fruits & vegetables':{v:'fruitveg',q:'Name this fruit or vegetable!'},
  'animals & their young ones':{v:'young',q:'What is the baby called?'},
  'parts of a plant label':{v:'plant',q:'Which part of the plant?'},
  'day & night sort':{v:'daynight',q:'Day or night activity?'},
  'my 5 senses match sense to organ':{v:'senses',q:'Which sense organ?'},
  'animals & their homes':{v:'habitat',q:'Where does this animal live?'},
  'floating vs sinking sort':{v:'float',q:'Float or sink?'},
  'hot vs cold objects sort':{v:'hotcold',q:'Hot or cold?'},
  'life cycle butterfly diagram':{v:'sequence',seq:'lifecycle',q:'Put the life cycle in order!'},
  'food chain basics':{v:'sequence',seq:'foodchain',q:'Order the food chain!'},
  'habitat matching':{v:'habitat',q:'Match animal to habitat!'},
  'sense organs matching':{v:'senses',q:'Match sense to organ!'},
  'plant needs sunlight water soil':{v:'plant',q:'What does a plant need?'},
  'seasons & what changes':{v:'weather',q:'Which season is this?'},
  'herbivore carnivore omnivore':{v:'herbi',q:'Herbivore, carnivore, or omnivore?'},
  'recycling which bin':{v:'recycle',q:'Which recycling bin?'},
  'simple machines identify type':{v:'machines',q:'What type of simple machine?'},
  'properties of materials hard soft rough':{v:'materials',q:'What are the properties?'},
  'water cycle label & explain':{v:'sequence',seq:'watercycle',q:'Put the water cycle in order!'},
  'states of matter':{v:'states',q:'Solid, liquid, or gas?'},
  'solar system order the planets':{v:'planets',q:'Which planet is this?'},
};

function getTheme(t){const x=t.toLowerCase();for(const[k,v]of Object.entries(TH)){if(x.includes(k))return v}return null}

function detect(t,c){
  const x=(t+' '+c).toLowerCase();
  if(x.includes('living')||x.includes('non-living'))return'living';
  if(x.includes('body')||x.includes('sense')||x.includes('organ'))return'body';
  if(x.includes('plant')||x.includes('parts'))return'plant';
  if(x.includes('life cycle')||x.includes('butterfly'))return'sequence';
  if(x.includes('habitat'))return'habitat';
  if(x.includes('food chain'))return'sequence';
  if(x.includes('water cycle'))return'sequence';
  if(x.includes('state')||x.includes('matter'))return'states';
  if(x.includes('transport'))return'transport';
  if(x.includes('weather')||x.includes('season'))return'weather';
  if(x.includes('food')||x.includes('healthy')||x.includes('junk'))return'foodsort';
  if(x.includes('recycl')||x.includes('waste'))return'recycle';
  if(x.includes('safe'))return'safety';
  if(x.includes('fruit')||x.includes('vegetab'))return'fruitveg';
  if(x.includes('animal')||x.includes('farm'))return'farm';
  if(x.includes('helper')||x.includes('community'))return'helpers';
  if(x.includes('hygiene'))return'hygiene';
  if(x.includes('solar')||x.includes('planet'))return'planets';
  if(x.includes('festival')||x.includes('symbol')||x.includes('india'))return'india';
  if(x.includes('float')||x.includes('sink'))return'float';
  if(x.includes('hot')||x.includes('cold'))return'hotcold';
  if(x.includes('herbi')||x.includes('carni')||x.includes('omni'))return'herbi';
  if(x.includes('machine'))return'machines';
  if(x.includes('material')||x.includes('propert'))return'materials';
  if(x.includes('young'))return'young';
  if(x.includes('day')||x.includes('week'))return'order';
  if(x.includes('month'))return'order';
  if(x.includes('family'))return'family';
  return'identify';
}

function gen(title,diff,cat){
  const th=getTheme(title);const v=th?th.v:detect(title,cat);
  const r=rng(title.split('').reduce((a,c)=>a+c.charCodeAt(0),0));
  const n=diff==='beginner'?5:diff==='medium'?6:8;
  const Q=th?th.q:null;const rounds=[];
  // Pre-shuffle pools so each round gets a unique item (no repeats)
  const P={obj:shuf([...DB.obj],r),fruits:shuf([...DB.fruits],r),school:shuf([...DB.school],r),house:shuf([...DB.house],r),body:shuf([...DB.body],r),farm:shuf([...DB.farm],r),transport:shuf([...DB.transport],r),weather:shuf([...DB.weather],r),food:shuf([...DB.food],r),living:shuf([...DB.living],r),safety:shuf([...DB.safety],r),recycle:shuf([...DB.recycle],r),hygiene:shuf([...DB.hygiene],r),helpers:shuf([...DB.helpers],r),habitat:shuf([...DB.habitat],r),senses:shuf([...DB.senses],r),young:shuf([...DB.young],r),float:shuf([...DB.float],r),hotcold:shuf([...DB.hotcold],r),herbi:shuf([...DB.herbi],r),machines:shuf([...DB.machines],r),materials:shuf([...DB.materials],r)};
  for(let i=0;i<n;i++){switch(v){
    case'identify':{const pool=P[th?.pool||'obj'];const it=pool[i%pool.length];const o=shuf(pool.map(x=>x.n),r).slice(0,4);if(!o.includes(it.n))o[0]=it.n;rounds.push({v:'identify',it,opts:shuf(o,r),q:Q||`What is this?`});break}
    case'body':{const p=P.body[i%P.body.length];const o=shuf(DB.body.map(x=>x.n),r).slice(0,4);if(!o.includes(p.n))o[0]=p.n;rounds.push({v:'body',it:p,opts:shuf(o,r),q:Q||`What part do we use to ${p.u}?`});break}
    case'farm':{const a=P.farm[i%P.farm.length];const o=shuf(DB.farm.map(x=>x.n),r).slice(0,4);if(!o.includes(a.n))o[0]=a.n;rounds.push({v:'farm',it:a,opts:shuf(o,r),q:Q||`Which animal gives ${a.p}?`});break}
    case'transport':{const it=P.transport[i%P.transport.length];rounds.push({v:'transport',it,q:Q||`How does ${it.e} ${it.n} travel?`});break}
    case'weather':{const it=P.weather[i%P.weather.length];const o=shuf(DB.weather.map(x=>x.n),r).slice(0,4);if(!o.includes(it.n))o[0]=it.n;rounds.push({v:'weather',it,opts:shuf(o,r),q:Q||`What weather is ${it.e}?`});break}
    case'foodsort':{const it=P.food[i%P.food.length];rounds.push({v:'foodsort',it,q:Q||`Is ${it.e} ${it.n} healthy or junk?`});break}
    case'living':{const it=P.living[i%P.living.length];rounds.push({v:'living',it,q:Q||`Is ${it.e} ${it.n} living or non-living?`});break}
    case'safety':{const it=P.safety[i%P.safety.length];rounds.push({v:'safety',it,q:Q||'Safe or unsafe?'});break}
    case'recycle':{const it=P.recycle[i%P.recycle.length];const o=shuf([...new Set(DB.recycle.map(x=>x.b))],r);rounds.push({v:'recycle',it,opts:o,q:Q||`Which bin for ${it.e}?`});break}
    case'hygiene':{const it=P.hygiene[i%P.hygiene.length];const o=shuf(DB.hygiene.map(x=>x.w),r).slice(0,4);if(!o.includes(it.w))o[0]=it.w;rounds.push({v:'hygiene',it,opts:shuf(o,r),q:Q||`When do you ${it.i.toLowerCase()}?`});break}
    case'helpers':{const it=P.helpers[i%P.helpers.length];const o=shuf(DB.helpers.map(x=>x.d),r).slice(0,4);if(!o.includes(it.d))o[0]=it.d;rounds.push({v:'helpers',it,opts:shuf(o,r),q:Q||`What does a ${it.n} do?`});break}
    case'mealplan':{const day=DB.days[i%7];const meal=DB.meals[i%DB.meals.length];const junk=shuf(DB.food.filter(x=>x.t==='Junk'),r).slice(0,3);const opts=shuf([{n:meal.n,e:meal.e},...junk.map(j=>({n:j.n,e:j.e}))],r);rounds.push({v:'mealplan',day,meal,opts,q:`${day}: Pick a healthy meal!`});break}
    case'habitat':{const it=DB.habitat[Math.floor(r()*DB.habitat.length)];const o=shuf(DB.habitat.map(x=>x.h),r).slice(0,4);if(!o.includes(it.h))o[0]=it.h;rounds.push({v:'habitat',it,opts:shuf(o,r),q:Q||`Where does ${it.a} live?`});break}
    case'plant':{const p=DB.plant[Math.floor(r()*DB.plant.length)];const o=shuf(DB.plant.map(x=>x.n),r).slice(0,4);if(!o.includes(p.n))o[0]=p.n;rounds.push({v:'plant',it:p,opts:shuf(o,r),q:Q||`Which part ${p.r.toLowerCase()}?`});break}
    case'senses':{const s=DB.senses[Math.floor(r()*DB.senses.length)];const o=shuf(DB.senses.map(x=>x.o),r).slice(0,4);if(!o.includes(s.o))o[0]=s.o;rounds.push({v:'senses',it:s,opts:shuf(o,r),q:Q||`Which organ do we use to ${s.s.toLowerCase()}?`});break}
    case'young':{const a=DB.young[Math.floor(r()*DB.young.length)];const o=shuf(DB.young.map(x=>x.y),r).slice(0,4);if(!o.includes(a.y))o[0]=a.y;rounds.push({v:'young',it:a,opts:shuf(o,r),q:`What is the baby of ${a.a} called?`});break}
    case'float':{const it=DB.float[Math.floor(r()*DB.float.length)];rounds.push({v:'float',it,q:`Does ${it.e} ${it.n} float or sink?`});break}
    case'hotcold':{const it=DB.hotcold[Math.floor(r()*DB.hotcold.length)];rounds.push({v:'hotcold',it,q:`Is ${it.e} ${it.n} hot or cold?`});break}
    case'herbi':{const it=DB.herbi[Math.floor(r()*DB.herbi.length)];rounds.push({v:'herbi',it,q:`Is ${it.e} ${it.n} herbivore, carnivore, or omnivore?`});break}
    case'states':{const it=DB.states[Math.floor(r()*DB.states.length)];rounds.push({v:'states',it,q:`${it.e} ${it.x} is a...?`});break}
    case'machines':{const it=DB.machines[Math.floor(r()*DB.machines.length)];const o=shuf(DB.machines.map(x=>x.t),r).slice(0,4);if(!o.includes(it.t))o[0]=it.t;rounds.push({v:'machines',it,opts:shuf(o,r),q:`What type of machine is ${it.e} ${it.n}?`});break}
    case'materials':{const it=DB.materials[Math.floor(r()*DB.materials.length)];const o=shuf(DB.materials.map(x=>x.p),r).slice(0,4);if(!o.includes(it.p))o[0]=it.p;rounds.push({v:'materials',it,opts:shuf(o,r),q:`${it.e} ${it.n} is...?`});break}
    case'india':{const q=DB.india[i%DB.india.length];rounds.push({v:'india',it:q,opts:shuf(q.o,r),q:q.q});break}
    case'festival':{const f=DB.festivals[Math.floor(r()*DB.festivals.length)];const o=shuf(DB.festivals.map(x=>x.n),r).slice(0,4);if(!o.includes(f.n))o[0]=f.n;rounds.push({v:'festival',it:f,opts:shuf(o,r),q:`Which festival? "${f.d}"`});break}
    case'family':{const m=DB.family[Math.floor(r()*DB.family.length)];const o=shuf(DB.family.map(x=>x.r),r).slice(0,4);if(!o.includes(m.r))o[0]=m.r;rounds.push({v:'family',it:m,opts:shuf(o,r),q:`Who is this? ${m.e}`});break}
    case'planets':{const idx=Math.floor(r()*8);const o=shuf(DB.planets,r).slice(0,4);if(!o.includes(DB.planets[idx]))o[0]=DB.planets[idx];rounds.push({v:'planets',idx,ans:DB.planets[idx],opts:shuf(o,r),q:`Planet #${idx+1} from the Sun?`});break}
    case'fruitveg':{const pool=[...DB.fruits,...DB.vegs];const it=pool[Math.floor(r()*pool.length)];const o=shuf(pool.map(x=>x.n),r).slice(0,4);if(!o.includes(it.n))o[0]=it.n;rounds.push({v:'identify',it,opts:shuf(o,r),q:'Name this!'});break}
    case'daynight':{const acts=[{n:'Go to school',e:'🏫',t:'Day'},{n:'See stars',e:'⭐',t:'Night'},{n:'Eat lunch',e:'🍽️',t:'Day'},{n:'Sleep',e:'😴',t:'Night'},{n:'Play outside',e:'⚽',t:'Day'},{n:'Read bedtime story',e:'📖',t:'Night'}];const it=acts[Math.floor(r()*acts.length)];rounds.push({v:'daynight',it,q:`"${it.n}" — Day or night?`});break}
    case'sequence':{const key=th?.seq||'lifecycle';const seq=DB[key];rounds.push({v:'sequence',seq:[...seq],scr:shuf([...seq],r),q:Q||'Put in the right order!'});break}
    case'order':{const key=th?.seq||'days';const arr=key==='routine'?['Wake up ⏰','Brush teeth 🪥','Eat breakfast 🥣','Go to school 🏫','Come home 🏠','Sleep 🌙']:DB[key]||DB.days;const idx=Math.floor(r()*(arr.length-1));const o=shuf(arr.filter(x=>x!==arr[idx]),r).slice(0,3);o.push(arr[(idx+1)%arr.length]);rounds.push({v:'order',cur:arr[idx],ans:arr[(idx+1)%arr.length],opts:shuf(o,r),q:Q||`What comes after "${arr[idx]}"?`});break}
    default:{const pool=[...DB.obj,...DB.fruits];const it=pool[Math.floor(r()*pool.length)];const o=shuf(pool.map(x=>x.n),r).slice(0,4);if(!o.includes(it.n))o[0]=it.n;rounds.push({v:'identify',it,opts:shuf(o,r),q:'What is this?'})}
  }}
  return rounds;
}

const Btn=({children,on,dis,ok,shown,accent,style:s,...p})=>(
  <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} disabled={dis} onClick={on}
    style={{padding:'16px 20px',borderRadius:16,fontSize:20,fontWeight:900,fontFamily:"'Nunito',sans-serif",
      border:shown?`3px solid ${ok?'#10b981':'#ef4444'}`:`2px solid ${accent||'rgba(255,255,255,.12)'}`,
      background:ok?'rgba(16,185,129,.15)':'rgba(255,255,255,.05)',color:'#fff',cursor:dis?'default':'pointer',...s}}
    {...p}>{children}</motion.button>
);

export default function KnowledgeGame({activity,difficulty,title,category,onComplete,onCorrect,onWrong,paused}){
  const rounds=useMemo(()=>gen(title,difficulty,category),[title,difficulty,category]);
  const[ri,setRi]=useState(0);const[cor,setCor]=useState(0);const[ans,setAns]=useState(false);const[next,setNext]=useState(false);
  const[ordered,setOrdered]=useState([]);
  const round=rounds[ri];if(!round)return null;
  const advance=()=>{if(ri+1>=rounds.length){onComplete?.({accuracy:Math.round((cor/rounds.length)*100),correct:cor,total:rounds.length})}else{setRi(p=>p+1);setAns(false);setNext(false);setOrdered([])}};
  const pick=(c,ok)=>{if(paused||ans)return;setAns(true);if(ok){setCor(p=>p+1);onCorrect?.()}else{onWrong?.()}setNext(true);if(ri+1>=rounds.length){const f=cor+(ok?1:0);setTimeout(()=>onComplete?.({accuracy:Math.round((f/rounds.length)*100),correct:f,total:rounds.length}),800)}};

  const R=()=>{const rd=round;switch(rd.v){

    // ── IDENTIFY: Big emoji + 2x2 name grid ──
    case'identify':return(<div style={{textAlign:'center'}}>
      <motion.div animate={{scale:[1,1.1,1]}} transition={{duration:.6}} style={{fontSize:88,marginBottom:16}}>{rd.it.e}</motion.div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.n)} dis={ans} ok={ans&&o===rd.it.n} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── BODY PARTS: Organ emoji + function hint ──
    case'body':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:80,marginBottom:4}}>{rd.it.e}</div>
      <div style={{fontSize:18,color:'#a78bfa',marginBottom:16}}>We use this to <b>{rd.it.u}</b></div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.n)} dis={ans} ok={ans&&o===rd.it.n} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── FARM: Animal + product hint ──
    case'farm':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:80,marginBottom:4}}>{rd.it.e}</div>
      <div style={{fontSize:18,color:'#fbbf24',marginBottom:16}}>I give: <b>{rd.it.p}</b></div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.n)} dis={ans} ok={ans&&o===rd.it.n} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── TRANSPORT: Three-way split ──
    case'transport':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:80,marginBottom:8}}>{rd.it.e}</div>
      <div style={{fontSize:24,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.n}</div>
      <div style={{display:'flex',gap:14,justifyContent:'center'}}>
        {['Land','Water','Air'].map(o=><Btn key={o} on={()=>pick(o,o===rd.it.t)} dis={ans} ok={ans&&o===rd.it.t} shown={ans} style={{padding:'18px 28px'}}>{o==='Land'?'🚗':o==='Water'?'🚢':'✈️'} {o}</Btn>)}
      </div></div>);

    // ── WEATHER: Big icon + name grid ──
    case'weather':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:88,marginBottom:16}}>{rd.it.e}</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.n)} dis={ans} ok={ans&&o===rd.it.n} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── FOOD SORT: Two-bin healthy/junk ──
    case'foodsort':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:80,marginBottom:8}}>{rd.it.e}</div>
      <div style={{fontSize:24,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.n}</div>
      <div style={{display:'flex',gap:20,justifyContent:'center'}}>
        {['Healthy','Junk'].map(o=><Btn key={o} on={()=>pick(o,o===rd.it.t)} dis={ans} ok={ans&&o===rd.it.t} shown={ans} style={{padding:'20px 36px',background:o==='Healthy'?'rgba(16,185,129,.08)':'rgba(239,68,68,.08)'}} accent={o==='Healthy'?'rgba(16,185,129,.3)':'rgba(239,68,68,.3)'}>{o==='Healthy'?'🥗':'🍟'} {o}</Btn>)}
      </div></div>);

    // ── LIVING/NON-LIVING: Two-bin sort ──
    case'living':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:80,marginBottom:8}}>{rd.it.e}</div>
      <div style={{fontSize:24,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.n}</div>
      <div style={{display:'flex',gap:20,justifyContent:'center'}}>
        {['Living','Non-living'].map(o=><Btn key={o} on={()=>pick(o,o===rd.it.t)} dis={ans} ok={ans&&o===rd.it.t} shown={ans} style={{padding:'20px 28px'}} accent={o==='Living'?'rgba(16,185,129,.3)':'rgba(156,163,175,.3)'}>{o==='Living'?'🌱':'🪨'} {o}</Btn>)}
      </div></div>);

    // ── SAFETY: Safe/Unsafe ──
    case'safety':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:20,fontWeight:800,color:'#fff',padding:'20px 24px',background:'rgba(255,255,255,.04)',borderRadius:20,maxWidth:400,margin:'0 auto 20px',borderLeft:'4px solid #fbbf24',textAlign:'left',fontFamily:"'Nunito',sans-serif",lineHeight:1.6}}>{rd.it.a}</div>
      <div style={{display:'flex',gap:20,justifyContent:'center'}}>
        {['Safe','Unsafe'].map(o=><Btn key={o} on={()=>pick(o,o===rd.it.t)} dis={ans} ok={ans&&o===rd.it.t} shown={ans} style={{padding:'20px 36px'}} accent={o==='Safe'?'rgba(16,185,129,.3)':'rgba(239,68,68,.3)'}>{o==='Safe'?'✅':'❌'} {o}</Btn>)}
      </div></div>);

    // ── RECYCLE: Bin sorting ──
    case'recycle':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:72,marginBottom:8}}>{rd.it.e}</div>
      <div style={{fontSize:22,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.i}</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.b)} dis={ans} ok={ans&&o===rd.it.b} shown={ans}>🗑️ {o}</Btn>)}
      </div></div>);

    // ── HYGIENE: When to use ──
    case'hygiene':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:72,marginBottom:8}}>{rd.it.e}</div>
      <div style={{fontSize:24,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.i}</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.w)} dis={ans} ok={ans&&o===rd.it.w} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── HELPERS: What does this person do ──
    case'helpers':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:72,marginBottom:4}}>{rd.it.e}</div>
      <div style={{fontSize:26,fontWeight:900,color:'#fbbf24',marginBottom:20}}>{rd.it.n}</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:380,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.d)} dis={ans} ok={ans&&o===rd.it.d} shown={ans} style={{fontSize:16}}>{o}</Btn>)}
      </div></div>);

    // ── HABITAT: Animal → Home ──
    case'habitat':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:56,marginBottom:8}}>{rd.it.a}</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.h)} dis={ans} ok={ans&&o===rd.it.h} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── PLANT PARTS ──
    case'plant':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:72,marginBottom:4}}>{rd.it.e}</div>
      <div style={{fontSize:18,color:'#10b981',marginBottom:16}}>This part: <b>{rd.it.r}</b></div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.n)} dis={ans} ok={ans&&o===rd.it.n} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── MEAL PLAN: Day + pick healthy meal ──
    case'mealplan':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:18,fontWeight:900,color:'#a855f7',padding:'8px 20px',background:'rgba(168,85,247,.1)',borderRadius:12,display:'inline-block',marginBottom:16}}>📅 {rd.day}</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:360,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o.n,o.n===rd.meal.n)} dis={ans} ok={ans&&o.n===rd.meal.n} shown={ans} style={{display:'flex',flexDirection:'row',alignItems:'center',gap:10}}><span style={{fontSize:36}}>{o.e}</span><span style={{fontSize:16}}>{o.n}</span></Btn>)}
      </div></div>);

    // ── SENSES ──
    case'senses':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:40,marginBottom:8}}>🧠</div>
      <div style={{fontSize:24,fontWeight:900,color:'#a78bfa',marginBottom:20}}>We use this to <b>{rd.it.s}</b></div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.o)} dis={ans} ok={ans&&o===rd.it.o} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── YOUNG ONES ──
    case'young':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:56,marginBottom:8}}>{rd.it.a}</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.y)} dis={ans} ok={ans&&o===rd.it.y} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── FLOAT/SINK ──
    case'float':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:72,marginBottom:8}}>{rd.it.e}</div>
      <div style={{fontSize:22,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.n}</div>
      <div style={{display:'flex',gap:20,justifyContent:'center'}}>
        {['Float','Sink'].map(o=><Btn key={o} on={()=>pick(o,o===rd.it.t)} dis={ans} ok={ans&&o===rd.it.t} shown={ans} style={{padding:'20px 36px'}} accent={o==='Float'?'rgba(59,130,246,.3)':'rgba(156,163,175,.3)'}>{o==='Float'?'🌊':'⬇️'} {o}</Btn>)}
      </div></div>);

    // ── HOT/COLD ──
    case'hotcold':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:72,marginBottom:8}}>{rd.it.e}</div>
      <div style={{fontSize:22,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.n}</div>
      <div style={{display:'flex',gap:20,justifyContent:'center'}}>
        {['Hot','Cold'].map(o=><Btn key={o} on={()=>pick(o,o===rd.it.t)} dis={ans} ok={ans&&o===rd.it.t} shown={ans} style={{padding:'20px 36px'}} accent={o==='Hot'?'rgba(239,68,68,.3)':'rgba(59,130,246,.3)'}>{o==='Hot'?'🔥':'❄️'} {o}</Btn>)}
      </div></div>);

    // ── HERBIVORE/CARNIVORE/OMNIVORE ──
    case'herbi':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:72,marginBottom:8}}>{rd.it.e}</div>
      <div style={{fontSize:24,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.n}</div>
      <div style={{display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap'}}>
        {['Herbivore','Carnivore','Omnivore'].map(o=><Btn key={o} on={()=>pick(o,o===rd.it.t)} dis={ans} ok={ans&&o===rd.it.t} shown={ans} style={{padding:'16px 20px'}}>{o==='Herbivore'?'🌿':o==='Carnivore'?'🥩':'🍽️'} {o}</Btn>)}
      </div></div>);

    // ── STATES OF MATTER ──
    case'states':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:80,marginBottom:8}}>{rd.it.e}</div>
      <div style={{fontSize:24,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.x}</div>
      <div style={{display:'flex',gap:14,justifyContent:'center'}}>
        {['Solid','Liquid','Gas'].map(o=><Btn key={o} on={()=>pick(o,o===rd.it.n)} dis={ans} ok={ans&&o===rd.it.n} shown={ans} style={{padding:'18px 28px'}}>{o==='Solid'?'🧊':o==='Liquid'?'💧':'💨'} {o}</Btn>)}
      </div></div>);

    // ── DAY/NIGHT ──
    case'daynight':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:72,marginBottom:8}}>{rd.it.e}</div>
      <div style={{fontSize:22,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.n}</div>
      <div style={{display:'flex',gap:20,justifyContent:'center'}}>
        {['Day','Night'].map(o=><Btn key={o} on={()=>pick(o,o===rd.it.t)} dis={ans} ok={ans&&o===rd.it.t} shown={ans} style={{padding:'20px 40px'}}>{o==='Day'?'☀️':'🌙'} {o}</Btn>)}
      </div></div>);

    // ── INDIA QUIZ ──
    case'india':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:56,marginBottom:16}}>🇮🇳</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.a)} dis={ans} ok={ans&&o===rd.it.a} shown={ans} style={{fontSize:16}}>{o}</Btn>)}
      </div></div>);

    // ── FESTIVAL ──
    case'festival':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:72,marginBottom:4}}>{rd.it.e}</div>
      <div style={{fontSize:18,color:'#fbbf24',marginBottom:16}}>"{rd.it.d}"</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.n)} dis={ans} ok={ans&&o===rd.it.n} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── FAMILY ──
    case'family':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:80,marginBottom:16}}>{rd.it.e}</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.r)} dis={ans} ok={ans&&o===rd.it.r} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── PLANETS ──
    case'planets':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:56,marginBottom:8}}>🪐</div>
      <div style={{fontSize:24,fontWeight:900,color:'#fbbf24',marginBottom:20}}>Planet #{rd.idx+1} from the Sun</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── MACHINES ──
    case'machines':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:72,marginBottom:8}}>{rd.it.e}</div>
      <div style={{fontSize:22,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.n}</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.t)} dis={ans} ok={ans&&o===rd.it.t} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── MATERIALS ──
    case'materials':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:72,marginBottom:8}}>{rd.it.e}</div>
      <div style={{fontSize:22,fontWeight:900,color:'#fff',marginBottom:20}}>{rd.it.n}</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.it.p)} dis={ans} ok={ans&&o===rd.it.p} shown={ans}>{o}</Btn>)}
      </div></div>);

    // ── SEQUENCE: Tap in order ──
    case'sequence':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:14,color:'rgba(255,255,255,.5)',marginBottom:12}}>Tap items in order:</div>
      <div style={{display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center',marginBottom:16}}>
        {ordered.map((it,i)=><motion.div key={i} initial={{scale:0}} animate={{scale:1}} style={{padding:'10px 14px',borderRadius:12,background:'rgba(16,185,129,.12)',border:'2px solid #10b981',fontSize:16,fontWeight:800,color:'#10b981'}}>{i+1}. {it}</motion.div>)}
      </div>
      <div style={{display:'flex',flexWrap:'wrap',gap:10,justifyContent:'center'}}>
        {rd.scr.filter(s=>!ordered.includes(s)).map((it,i)=><Btn key={i} on={()=>{const nw=[...ordered,it];setOrdered(nw);if(nw.length===rd.seq.length){const ok=nw.every((x,j)=>x===rd.seq[j]);pick(nw,ok)}}} dis={ans} style={{fontSize:16}}>{it}</Btn>)}
      </div>
      {ordered.length>0&&!ans&&<button onClick={()=>setOrdered([])} style={{marginTop:10,fontSize:14,color:'#ef4444',background:'none',border:'none',cursor:'pointer',fontWeight:700}}>↺ Reset</button>}
    </div>);

    // ── ORDER: What comes next ──
    case'order':return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:24,fontWeight:900,color:'#a855f7',marginBottom:20,padding:'12px 24px',background:'rgba(168,85,247,.1)',borderRadius:16,display:'inline-block'}}>{rd.cur}</div>
      <div style={{fontSize:20,color:'#fbbf24',marginBottom:16}}>→ What comes next?</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {rd.opts.map((o,i)=><Btn key={i} on={()=>pick(o,o===rd.ans)} dis={ans} ok={ans&&o===rd.ans} shown={ans}>{o}</Btn>)}
      </div></div>);

    default:return(<div style={{textAlign:'center'}}>
      <div style={{fontSize:72,marginBottom:16}}>❓</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,maxWidth:340,margin:'0 auto'}}>
        {(rd.opts||[]).map((o,i)=><Btn key={i} on={()=>pick(o,o===(rd.it?.n||rd.ans))} dis={ans} ok={ans&&o===(rd.it?.n||rd.ans)} shown={ans}>{o}</Btn>)}
      </div></div>);
  }};

  return(
    <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',boxSizing:'border-box',overflow:'hidden',padding:'8px 12px'}}>
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:8,flexShrink:0}}>
        <div style={{flex:1,height:10,background:'rgba(255,255,255,.08)',borderRadius:99,overflow:'hidden'}}>
          <motion.div animate={{width:`${((ri+1)/rounds.length)*100}%`}} style={{height:'100%',borderRadius:99,background:'linear-gradient(90deg,#10b981,#3b82f6)'}} />
        </div>
        <div style={{fontSize:16,fontWeight:900,color:'rgba(255,255,255,.6)'}}>{ri+1}/{rounds.length}</div>
      </div>
      <div style={{fontSize:24,fontWeight:900,color:'#fff',textAlign:'center',marginBottom:14,fontFamily:"'Nunito',sans-serif",flexShrink:0}}>{round.q}</div>
      <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',minHeight:0}}>
        <AnimatePresence mode="wait">
          <motion.div key={ri} initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}} style={{width:'100%',display:'flex',justifyContent:'center'}}>{R()}</motion.div>
        </AnimatePresence>
      </div>
      {next&&ri+1<rounds.length&&<motion.button initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} onClick={advance} style={{marginTop:10,padding:'14px 36px',borderRadius:18,border:'none',background:'linear-gradient(135deg,#10b981,#3b82f6)',color:'#fff',fontSize:18,fontWeight:900,cursor:'pointer',boxShadow:'0 4px 16px rgba(16,185,129,.4)',alignSelf:'center',flexShrink:0}}>Next →</motion.button>}
    </div>
  );
}
