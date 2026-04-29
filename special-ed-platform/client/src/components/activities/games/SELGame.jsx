import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ════════════════════════════════════════════════════════════════
   😊 SEL GAME ENGINE — Social & Emotional Learning
   Covers: Social & Emotional Learning (SEL) — 37 sub-activities
   Variants: emotion-id, scenario-card, feelings-check, kindness-sort,
             morning-routine, problem-solution, friendship, self-talk,
             conflict, empathy, goal-setting, gratitude,
             perspective, journal, calm-plan
════════════════════════════════════════════════════════════════ */

function seededRandom(seed) {
  let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
function shuffle(arr, rng) {
  const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a;
}

const SEL_DATA = {
  emotions: [
    { emoji:'😊', name:'Happy' }, { emoji:'😢', name:'Sad' }, { emoji:'😠', name:'Angry' },
    { emoji:'😨', name:'Scared' }, { emoji:'😮', name:'Surprised' }, { emoji:'🤢', name:'Disgusted' },
    { emoji:'😴', name:'Tired' }, { emoji:'🥰', name:'Loved' }, { emoji:'😤', name:'Frustrated' },
    { emoji:'😰', name:'Anxious' }, { emoji:'🤗', name:'Excited' }, { emoji:'😞', name:'Disappointed' },
  ],
  scenarios: [
    { situation: 'Your friend fell and got hurt', goodResponse: 'Help them up and ask if they are okay', badResponse: 'Laugh at them', feeling: 'Concerned' },
    { situation: 'Someone took your toy without asking', goodResponse: 'Ask them nicely to give it back', badResponse: 'Hit them and grab it', feeling: 'Upset' },
    { situation: 'You got a good grade on a test', goodResponse: 'Feel proud and thank your teacher', badResponse: 'Brag to everyone', feeling: 'Proud' },
    { situation: 'A new student joins your class', goodResponse: 'Introduce yourself and be friendly', badResponse: 'Ignore them completely', feeling: 'Friendly' },
    { situation: 'Your friend shared their lunch with you', goodResponse: 'Say thank you and share next time', badResponse: 'Take it without saying anything', feeling: 'Grateful' },
    { situation: 'You made a mistake on your homework', goodResponse: 'Learn from it and try again', badResponse: 'Give up and cry', feeling: 'Determined' },
    { situation: 'Someone says something mean to you', goodResponse: 'Walk away and tell an adult', badResponse: 'Say something mean back', feeling: 'Hurt' },
    { situation: 'Your parents are arguing', goodResponse: 'Go to your room and do something calming', badResponse: 'Start yelling too', feeling: 'Worried' },
  ],
  kindActions: [
    { action: 'Hold the door for someone', type: 'Kind' },
    { action: 'Share your snack with a friend', type: 'Kind' },
    { action: 'Say "please" and "thank you"', type: 'Kind' },
    { action: 'Push someone in the queue', type: 'Not Kind' },
    { action: 'Help clean up after lunch', type: 'Kind' },
    { action: 'Make fun of someone\'s clothes', type: 'Not Kind' },
    { action: 'Include everyone in the game', type: 'Kind' },
    { action: 'Ignore someone who says hello', type: 'Not Kind' },
    { action: 'Let someone go first', type: 'Kind' },
    { action: 'Take credit for someone else\'s work', type: 'Not Kind' },
  ],
  calmSteps: ['Stop 🛑', 'Breathe deeply 🫁', 'Count to 10 🔢', 'Think 🤔', 'Choose a calm action ✨'],
  morningRoutine: ['Wake up 🌅', 'Brush teeth 🪥', 'Take a bath 🛁', 'Get dressed 👕', 'Eat breakfast 🥣', 'Go to school 🏫'],
  selfTalk: [
    { negative: 'I can\'t do this', positive: 'I can try my best' },
    { negative: 'Nobody likes me', positive: 'I have good qualities' },
    { negative: 'I always fail', positive: 'I can learn from mistakes' },
    { negative: 'I\'m not smart', positive: 'I\'m learning every day' },
    { negative: 'It\'s too hard', positive: 'I can ask for help' },
  ],
  problemSolution: [
    { problem: 'You forgot your homework at home', solutions: ['Ask the teacher for extra time', 'Tell your teacher honestly', 'Call your parents to bring it'], best: 'Tell your teacher honestly' },
    { problem: 'Two friends want you to play different games', solutions: ['Take turns playing both', 'Choose who to play with and leave other', 'Suggest a game all can play'], best: 'Suggest a game all can play' },
    { problem: 'You broke your mom\'s favourite cup', solutions: ['Hide the pieces', 'Tell mom what happened and say sorry', 'Blame your sibling'], best: 'Tell mom what happened and say sorry' },
  ],
  values: [
    { value: 'Honesty', meaning: 'Always telling the truth', emoji: '🤝' },
    { value: 'Kindness', meaning: 'Being nice to others', emoji: '💖' },
    { value: 'Respect', meaning: 'Treating others well', emoji: '🙏' },
    { value: 'Responsibility', meaning: 'Doing what you should', emoji: '✅' },
    { value: 'Courage', meaning: 'Being brave when scared', emoji: '🦁' },
  ],
  trusted: ['Parent/Guardian 👨‍👩‍👧', 'Teacher 👩‍🏫', 'School counselor 🧑‍⚕️', 'Grandparent 👴', 'Police officer 👮'],
};

function detectVariant(title) {
  const t = title.toLowerCase();
  if (t.includes('feeling') && (t.includes('face') || t.includes('match') || t.includes('card'))) return 'emotion-id';
  if (t.includes('feeling') && (t.includes('check') || t.includes('today') || t.includes('colour'))) return 'feelings-check';
  if (t.includes('routine') || t.includes('morning'))     return 'routine-order';
  if (t.includes('kind'))                                  return 'kindness-sort';
  if (t.includes('problem') || t.includes('solution'))     return 'problem-solution';
  if (t.includes('scenario') || t.includes('what would'))  return 'scenario-response';
  if (t.includes('calm') || t.includes('regulation') || t.includes('steps')) return 'calm-steps';
  if (t.includes('self-talk') || t.includes('positive') || t.includes('affirmation')) return 'self-talk';
  if (t.includes('conflict'))                              return 'conflict';
  if (t.includes('empathy') || t.includes('perspective'))  return 'empathy';
  if (t.includes('goal'))                                  return 'goal-setting';
  if (t.includes('gratitude') || t.includes('thankful'))   return 'gratitude';
  if (t.includes('journal') || t.includes('write') || t.includes('draw') || t.includes('letter') || t.includes('diary')) return 'journal';
  if (t.includes('trigger') || t.includes('stress'))       return 'triggers';
  if (t.includes('strength') || t.includes('growth') || t.includes('special')) return 'strengths';
  if (t.includes('friend'))                                return 'friendship';
  if (t.includes('sorry') || t.includes('apolog'))         return 'sorry-steps';
  if (t.includes('trust') || t.includes('who can'))        return 'trusted-adults';
  if (t.includes('touch') || t.includes('body') || t.includes('belongs')) return 'body-safety';
  if (t.includes('value') || t.includes('matters'))        return 'values';
  if (t.includes('emotion') || t.includes('wheel') || t.includes('thermometer')) return 'emotion-wheel';
  if (t.includes('assertive') || t.includes('aggressive') || t.includes('passive')) return 'assertive';
  if (t.includes('pro') && t.includes('con') || t.includes('decision')) return 'decision';
  if (t.includes('resilience') || t.includes('bounce'))    return 'resilience';
  return 'emotion-id';
}

function generateRounds(title, difficulty) {
  const variant = detectVariant(title);
  const seed = title.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const rng = seededRandom(seed);
  const count = difficulty === 'beginner' ? 5 : difficulty === 'medium' ? 6 : 8;
  const rounds = [];

  for (let r = 0; r < count; r++) {
    switch (variant) {
      case 'emotion-id': {
        const emo = SEL_DATA.emotions[Math.floor(rng() * SEL_DATA.emotions.length)];
        const opts = shuffle(SEL_DATA.emotions.map(e => e.name), rng).slice(0, 4);
        if (!opts.includes(emo.name)) opts[0] = emo.name;
        rounds.push({ type: 'multi', emoji: emo.emoji, question: `What emotion is ${emo.emoji}?`, answer: emo.name, options: shuffle(opts, rng) });
        break;
      }
      case 'feelings-check': {
        rounds.push({ type: 'feelings-check', question: 'How are you feeling right now?', emotions: shuffle(SEL_DATA.emotions.slice(0, 6), rng) });
        break;
      }
      case 'routine-order': {
        const seq = SEL_DATA.morningRoutine;
        const scrambled = shuffle([...seq], rng);
        rounds.push({ type: 'sequence', sequence: seq, scrambled, question: 'Put the morning routine in order!' });
        break;
      }
      case 'kindness-sort': {
        const item = SEL_DATA.kindActions[Math.floor(rng() * SEL_DATA.kindActions.length)];
        rounds.push({ type: 'binary', item: item.action, answer: item.type, options: ['Kind', 'Not Kind'], question: `Is this kind or not? "${item.action}"` });
        break;
      }
      case 'scenario-response':
      case 'conflict':
      case 'empathy': {
        const sc = SEL_DATA.scenarios[Math.floor(rng() * SEL_DATA.scenarios.length)];
        rounds.push({
          type: 'scenario', situation: sc.situation, 
          options: shuffle([
            { text: sc.goodResponse, isGood: true },
            { text: sc.badResponse, isGood: false },
          ], rng),
          question: sc.situation + ' — What should you do?',
        });
        break;
      }
      case 'calm-steps': {
        const seq = SEL_DATA.calmSteps;
        const scrambled = shuffle([...seq], rng);
        rounds.push({ type: 'sequence', sequence: seq, scrambled, question: 'Put the calm-down steps in order!' });
        break;
      }
      case 'self-talk': {
        const item = SEL_DATA.selfTalk[Math.floor(rng() * SEL_DATA.selfTalk.length)];
        const distractors = ['I should give up', 'Nobody cares', 'It\'s not worth trying'];
        const opts = shuffle([item.positive, ...shuffle(distractors, rng).slice(0, 2)], rng);
        rounds.push({ type: 'self-talk', negative: item.negative, answer: item.positive, options: opts, question: `Instead of saying "${item.negative}", say...` });
        break;
      }
      case 'problem-solution': {
        const p = SEL_DATA.problemSolution[Math.floor(rng() * SEL_DATA.problemSolution.length)];
        rounds.push({ type: 'multi', emoji: '🤔', question: `Problem: "${p.problem}" — Best solution?`, answer: p.best, options: shuffle(p.solutions, rng) });
        break;
      }
      case 'values': {
        const v = SEL_DATA.values[Math.floor(rng() * SEL_DATA.values.length)];
        const opts = shuffle(SEL_DATA.values.map(val => val.value), rng).slice(0, 4);
        if (!opts.includes(v.value)) opts[0] = v.value;
        rounds.push({ type: 'multi', emoji: v.emoji, question: `${v.meaning} is called...?`, answer: v.value, options: shuffle(opts, rng) });
        break;
      }
      case 'trusted-adults': {
        rounds.push({ type: 'trusted', question: 'Who can you talk to when you feel unsafe?', trusted: SEL_DATA.trusted });
        break;
      }
      case 'body-safety': {
        const qs = [
          { q: 'Your body belongs to...', a: 'You', opts: ['You', 'Everyone', 'Only adults', 'Strangers'] },
          { q: 'If someone touches you and it feels wrong, you should...', a: 'Tell a trusted adult', opts: ['Tell a trusted adult', 'Keep it secret', 'Ignore it', 'Be quiet'] },
          { q: 'Is it okay to say "no" to an adult if they make you uncomfortable?', a: 'Yes', opts: ['Yes', 'No', 'Sometimes', 'Never'] },
        ];
        const qi = qs[r % qs.length];
        rounds.push({ type: 'multi', emoji: '🛡️', question: qi.q, answer: qi.a, options: shuffle(qi.opts, rng) });
        break;
      }
      case 'gratitude':
      case 'journal':
      case 'goal-setting':
      case 'strengths': {
        const prompts = {
          gratitude: ['3 things I am thankful for...', 'Someone who makes me happy is...', 'A kind thing someone did for me...'],
          journal: ['Today I felt... because...', 'Something that made me smile today...', 'When I feel sad, I...'],
          'goal-setting': ['Something I want to learn...', 'A goal for this week is...', 'To reach my goal, I will...'],
          strengths: ['I am good at...', 'Something I improved at is...', 'I feel proud when...'],
        };
        const pool = prompts[variant] || prompts.journal;
        rounds.push({ type: 'journal', prompt: pool[r % pool.length], question: 'Write your thoughts!' });
        break;
      }
      case 'sorry-steps': {
        const seq = ['Admit what you did 🗣️', 'Say "I\'m sorry" 🙏', 'Explain why it was wrong 💡', 'Promise to do better ✅', 'Make it right 🤝'];
        rounds.push({ type: 'sequence', sequence: seq, scrambled: shuffle([...seq], rng), question: 'Steps to give a good apology:' });
        break;
      }
      case 'emotion-wheel': {
        const emo = SEL_DATA.emotions[Math.floor(rng() * SEL_DATA.emotions.length)];
        rounds.push({ type: 'feelings-check', question: `When you feel ${emo.name} ${emo.emoji}, what helps you feel better?`, emotions: shuffle(SEL_DATA.emotions.slice(0, 8), rng) });
        break;
      }
      case 'assertive': {
        const responses = [
          { text: 'I don\'t like that, please stop.', type: 'Assertive' },
          { text: 'STOP IT RIGHT NOW OR ELSE!', type: 'Aggressive' },
          { text: '...okay...whatever you say...', type: 'Passive' },
          { text: 'Could you please not do that? It bothers me.', type: 'Assertive' },
          { text: 'I\'M GOING TO TELL ON YOU!', type: 'Aggressive' },
          { text: '*says nothing and walks away sadly*', type: 'Passive' },
        ];
        const resp = responses[Math.floor(rng() * responses.length)];
        rounds.push({ type: 'multi', emoji: '💬', question: `What type of response is this? "${resp.text}"`, answer: resp.type, options: shuffle(['Assertive', 'Aggressive', 'Passive'], rng) });
        break;
      }
      case 'decision': {
        const decisions = [
          { decision: 'Should I share my toys?', pros: ['Make friends happy', 'They will share too'], cons: ['Might break them', 'Might not get them back'] },
          { decision: 'Should I stay up late?', pros: ['More playtime'], cons: ['Tired tomorrow', 'Hard to focus'] },
        ];
        const d = decisions[r % decisions.length];
        rounds.push({ type: 'decision', decision: d.decision, pros: d.pros, cons: d.cons, question: d.decision });
        break;
      }
      case 'resilience': {
        const situations = [
          { event: 'You lost a game', bounce: 'Practice more and try again', give_up: 'Never play again' },
          { event: 'You got a low score on test', bounce: 'Study harder next time', give_up: 'I\'m not smart enough' },
          { event: 'You fell while riding a bike', bounce: 'Get up and try again', give_up: 'I can never ride a bike' },
        ];
        const s = situations[r % situations.length];
        rounds.push({ type: 'binary-choice', situation: s.event, options: [
          { text: s.bounce, correct: true },
          { text: s.give_up, correct: false },
        ], question: `${s.event} — Which is the resilient response?` });
        break;
      }
      default: {
        const emo = SEL_DATA.emotions[Math.floor(rng() * SEL_DATA.emotions.length)];
        const opts = shuffle(SEL_DATA.emotions.map(e => e.name), rng).slice(0, 4);
        if (!opts.includes(emo.name)) opts[0] = emo.name;
        rounds.push({ type: 'multi', emoji: emo.emoji, question: `What emotion is ${emo.emoji}?`, answer: emo.name, options: shuffle(opts, rng) });
      }
    }
  }
  return rounds;
}

export default function SELGame({ activity, difficulty, title, category, onComplete, onCorrect, onWrong, paused }) {
  const rounds = useMemo(() => generateRounds(title, difficulty), [title, difficulty]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [orderedItems, setOrderedItems] = useState([]);
  const [journalText, setJournalText] = useState('');

  const round = rounds[roundIdx];
  if (!round) return null;

  const advance = () => { setRoundIdx(p => p + 1); setAnswered(false); setShowNext(false); setOrderedItems([]); setJournalText(''); };

  const handleChoice = (choice, isCorrect) => {
    if (paused || answered) return;
    setAnswered(true);
    if (isCorrect) { setCorrectCount(p => p + 1); onCorrect?.(); }
    else { onWrong?.(); }
    setShowNext(true);
    if (roundIdx + 1 >= rounds.length) {
      const fc = correctCount + (isCorrect ? 1 : 0);
      setTimeout(() => onComplete?.({ accuracy: Math.round((fc / rounds.length) * 100), correct: fc, total: rounds.length }), 800);
    }
  };

  const renderRound = () => {
    switch (round.type) {
      case 'multi':
        return (
          <div>
            {round.emoji && <div style={{ fontSize: 64, marginBottom: 12 }}>{round.emoji}</div>}
            <div style={{ display: 'grid', gridTemplateColumns: round.options.length <= 3 ? `repeat(${round.options.length},1fr)` : 'repeat(2,1fr)', gap: 10, maxWidth: 360, margin: '0 auto' }}>
              {round.options.map((opt, i) => {
                const isAns = opt === round.answer;
                return (
                  <motion.button key={i} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    disabled={answered} onClick={() => handleChoice(opt, isAns)}
                    style={{
                      padding: '16px', borderRadius: 14, fontSize: 14, fontWeight: 800,
                      border: answered ? `3px solid ${isAns ? '#10b981' : '#ef4444'}` : '2px solid rgba(255,255,255,.1)',
                      background: answered && isAns ? '#10b98122' : 'rgba(255,255,255,.04)',
                      color: '#fff', cursor: answered ? 'default' : 'pointer',
                    }}>{opt}</motion.button>
                );
              })}
            </div>
          </div>
        );

      case 'binary':
        return (
          <div>
            <div style={{ fontSize: 16, color: '#fbbf24', fontWeight: 700, marginBottom: 20, padding: '12px 20px', background: 'rgba(255,255,255,.04)', borderRadius: 14 }}>"{round.item}"</div>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
              {round.options.map(opt => (
                <motion.button key={opt} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  disabled={answered} onClick={() => handleChoice(opt, opt === round.answer)}
                  style={{
                    padding: '18px 36px', borderRadius: 16, fontSize: 16, fontWeight: 800,
                    border: answered ? `3px solid ${opt === round.answer ? '#10b981' : '#ef4444'}` : '2px solid rgba(255,255,255,.1)',
                    background: answered && opt === round.answer ? '#10b98122' : 'rgba(255,255,255,.04)',
                    color: '#fff', cursor: answered ? 'default' : 'pointer',
                  }}>{opt}</motion.button>
              ))}
            </div>
          </div>
        );

      case 'scenario':
        return (
          <div>
            <div style={{ fontSize: 15, color: '#fbbf24', fontWeight: 700, marginBottom: 16, padding: '14px 20px', background: '#fbbf2412', borderRadius: 14, border: '1px solid #fbbf2430' }}>
              💬 {round.situation}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 400, margin: '0 auto' }}>
              {round.options.map((opt, i) => (
                <motion.button key={i} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  disabled={answered} onClick={() => handleChoice(opt, opt.isGood)}
                  style={{
                    padding: '16px 20px', borderRadius: 14, fontSize: 14, fontWeight: 700, textAlign: 'left',
                    border: answered ? `3px solid ${opt.isGood ? '#10b981' : '#ef4444'}` : '2px solid rgba(255,255,255,.1)',
                    background: answered && opt.isGood ? '#10b98122' : 'rgba(255,255,255,.04)',
                    color: '#fff', cursor: answered ? 'default' : 'pointer',
                  }}>{opt.text}</motion.button>
              ))}
            </div>
          </div>
        );

      case 'binary-choice':
        return (
          <div>
            <div style={{ fontSize: 15, color: '#fbbf24', fontWeight: 700, marginBottom: 16, padding: '14px', background: '#fbbf2412', borderRadius: 14 }}>
              {round.situation}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 400, margin: '0 auto' }}>
              {round.options.map((opt, i) => (
                <motion.button key={i} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  disabled={answered} onClick={() => handleChoice(opt, opt.correct)}
                  style={{
                    padding: '16px', borderRadius: 14, fontSize: 14, fontWeight: 700, textAlign: 'left',
                    border: answered ? `3px solid ${opt.correct ? '#10b981' : '#ef4444'}` : '2px solid rgba(255,255,255,.1)',
                    background: answered && opt.correct ? '#10b98122' : 'rgba(255,255,255,.04)',
                    color: '#fff', cursor: answered ? 'default' : 'pointer',
                  }}>{opt.text}</motion.button>
              ))}
            </div>
          </div>
        );

      case 'self-talk':
        return (
          <div>
            <div style={{ fontSize: 18, color: '#ef4444', fontWeight: 800, marginBottom: 16, textDecoration: 'line-through' }}>"{round.negative}"</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,.5)', marginBottom: 12 }}>👆 Instead, say something POSITIVE:</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 380, margin: '0 auto' }}>
              {round.options.map((opt, i) => (
                <motion.button key={i} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  disabled={answered} onClick={() => handleChoice(opt, opt === round.answer)}
                  style={{
                    padding: '14px 20px', borderRadius: 14, fontSize: 14, fontWeight: 700,
                    border: answered ? `3px solid ${opt === round.answer ? '#10b981' : '#ef4444'}` : '2px solid rgba(255,255,255,.1)',
                    background: answered && opt === round.answer ? '#10b98122' : 'rgba(255,255,255,.04)',
                    color: '#fff', cursor: answered ? 'default' : 'pointer',
                  }}>💚 {opt}</motion.button>
              ))}
            </div>
          </div>
        );

      case 'feelings-check':
        return (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, maxWidth: 320, margin: '0 auto' }}>
              {round.emotions.map((emo, i) => (
                <motion.button key={i} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                  disabled={answered}
                  onClick={() => { setCorrectCount(p => p + 1); onCorrect?.(); setAnswered(true); setShowNext(true);
                    if (roundIdx + 1 >= rounds.length) { const fc = correctCount + 1; setTimeout(() => onComplete?.({ accuracy: Math.round((fc / rounds.length) * 100), correct: fc, total: rounds.length }), 500); }
                  }}
                  style={{
                    padding: '14px 8px', borderRadius: 16, textAlign: 'center',
                    border: '2px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.04)',
                    cursor: answered ? 'default' : 'pointer',
                  }}>
                  <div style={{ fontSize: 36 }}>{emo.emoji}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#fff', marginTop: 4 }}>{emo.name}</div>
                </motion.button>
              ))}
            </div>
          </div>
        );

      case 'sequence':
        return (
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginBottom: 14 }}>
              {orderedItems.map((item, i) => (
                <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} style={{
                  padding: '8px 14px', borderRadius: 10, background: '#10b98122', border: '2px solid #10b981',
                  fontSize: 13, fontWeight: 800, color: '#10b981',
                }}>{i + 1}. {item}</motion.div>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 360, margin: '0 auto' }}>
              {round.scrambled.filter(s => !orderedItems.includes(s)).map((item, i) => (
                <motion.button key={i} whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    const no = [...orderedItems, item];
                    setOrderedItems(no);
                    if (no.length === round.sequence.length) handleChoice(no, no.every((it, idx) => it === round.sequence[idx]));
                  }}
                  disabled={answered}
                  style={{ padding: '12px 16px', borderRadius: 12, fontSize: 13, fontWeight: 700, border: '2px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.04)', color: '#fff', cursor: 'pointer', textAlign: 'left' }}>{item}</motion.button>
              ))}
            </div>
            {orderedItems.length > 0 && !answered && (
              <button onClick={() => setOrderedItems([])} style={{ marginTop: 8, fontSize: 12, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}>↺ Reset</button>
            )}
          </div>
        );

      case 'journal':
        return (
          <div style={{ maxWidth: 400, margin: '0 auto' }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#fbbf24', marginBottom: 12 }}>{round.prompt}</div>
            <textarea value={journalText} onChange={e => setJournalText(e.target.value)} placeholder="Write your thoughts..."
              style={{ width: '100%', minHeight: 100, borderRadius: 14, padding: 14, fontSize: 15, background: 'rgba(255,255,255,.06)', border: '2px solid rgba(255,255,255,.1)', color: '#fff', resize: 'none', outline: 'none', fontFamily: "'Nunito',sans-serif" }} />
            <motion.button whileTap={{ scale: 0.95 }}
              onClick={() => { if (journalText.trim().length >= 3) { setCorrectCount(p => p + 1); onCorrect?.(); setAnswered(true); setShowNext(true);
                if (roundIdx + 1 >= rounds.length) { const fc = correctCount + 1; setTimeout(() => onComplete?.({ accuracy: Math.round((fc / rounds.length) * 100), correct: fc, total: rounds.length }), 500); }
              }}}
              disabled={journalText.trim().length < 3 || answered}
              style={{ marginTop: 12, width: '100%', padding: '14px', borderRadius: 14, border: 'none', background: journalText.trim().length >= 3 ? 'linear-gradient(135deg,#7c3aed,#a855f7)' : 'rgba(255,255,255,.06)', color: '#fff', fontSize: 15, fontWeight: 800, cursor: journalText.trim().length >= 3 ? 'pointer' : 'default' }}>✅ Done</motion.button>
          </div>
        );

      case 'decision':
        return (
          <div style={{ maxWidth: 400, margin: '0 auto' }}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div style={{ flex: 1, background: '#10b98115', border: '1px solid #10b98130', borderRadius: 14, padding: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#10b981', marginBottom: 8 }}>✅ Pros</div>
                {round.pros.map((p, i) => <div key={i} style={{ fontSize: 13, color: '#fff', marginBottom: 4 }}>• {p}</div>)}
              </div>
              <div style={{ flex: 1, background: '#ef444415', border: '1px solid #ef444430', borderRadius: 14, padding: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#ef4444', marginBottom: 8 }}>❌ Cons</div>
                {round.cons.map((c, i) => <div key={i} style={{ fontSize: 13, color: '#fff', marginBottom: 4 }}>• {c}</div>)}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              {['Yes', 'No'].map(opt => (
                <motion.button key={opt} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => { setCorrectCount(p => p + 1); onCorrect?.(); setAnswered(true); setShowNext(true);
                    if (roundIdx + 1 >= rounds.length) { const fc = correctCount + 1; setTimeout(() => onComplete?.({ accuracy: Math.round((fc / rounds.length) * 100), correct: fc, total: rounds.length }), 500); }
                  }}
                  disabled={answered}
                  style={{ padding: '16px 36px', borderRadius: 14, fontSize: 16, fontWeight: 800, border: '2px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.04)', color: '#fff', cursor: answered ? 'default' : 'pointer' }}>{opt}</motion.button>
              ))}
            </div>
          </div>
        );

      case 'trusted':
        return (
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 360, margin: '0 auto' }}>
              {round.trusted.map((person, i) => (
                <motion.button key={i} whileTap={{ scale: 0.95 }}
                  onClick={() => { setCorrectCount(p => p + 1); onCorrect?.(); setAnswered(true); setShowNext(true);
                    if (roundIdx + 1 >= rounds.length) { const fc = correctCount + 1; setTimeout(() => onComplete?.({ accuracy: Math.round((fc / rounds.length) * 100), correct: fc, total: rounds.length }), 500); }
                  }}
                  disabled={answered}
                  style={{ padding: '14px 20px', borderRadius: 14, fontSize: 15, fontWeight: 700, border: '2px solid rgba(255,255,255,.1)', background: '#10b98112', color: '#fff', cursor: answered ? 'default' : 'pointer', textAlign: 'left' }}>🛡️ {person}</motion.button>
              ))}
            </div>
          </div>
        );

      default:
        return <div style={{ color: '#fff' }}>Activity loaded!</div>;
    }
  };

  return (
    <div style={{ width: '100%', maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
      <div style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,.4)', marginBottom: 6 }}>Round {roundIdx + 1} of {rounds.length}</div>
      <div style={{ fontSize: 16, fontWeight: 800, color: '#fff', marginBottom: 16 }}>{round.question}</div>
      <AnimatePresence mode="wait">
        <motion.div key={roundIdx} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
          {renderRound()}
        </motion.div>
      </AnimatePresence>
      {showNext && roundIdx + 1 < rounds.length && (
        <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} onClick={advance}
          style={{ marginTop: 20, padding: '12px 32px', borderRadius: 14, border: 'none', background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff', fontSize: 15, fontWeight: 800, cursor: 'pointer' }}>Next →</motion.button>
      )}
    </div>
  );
}
