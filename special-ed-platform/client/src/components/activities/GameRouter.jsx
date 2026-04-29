import ColouringGame from './games/ColouringGame.jsx';
import MatchSortGame from './games/MatchSortGame.jsx';
import TracingGame from './games/TracingGame.jsx';
import WordGame from './games/WordGame.jsx';
import MathGame from './games/MathGame.jsx';
import KnowledgeGame from './games/KnowledgeGame.jsx';
import SELGame from './games/SELGame.jsx';
import MindfulnessGame from './games/MindfulnessGame.jsx';

/* ════════════════════════════════════════════════════════════════
   🗺️ GAME ROUTER — Maps category to the correct game engine
════════════════════════════════════════════════════════════════ */

const CATEGORY_MAP = {
  'Colouring Section': 'colouring',
  'Cognitive Skills (Matching & Sorting)': 'matchsort',
  'Counting & Find the Odd One': 'matchsort',
  'Writing & Tracing': 'tracing',
  'Sensory, Motor & Dot-to-Dot': 'tracing',
  'Vocabulary & Word Building': 'word',
  'Phonics & Reading (Dyslexia-Friendly)': 'word',
  'Numbers & Maths': 'math',
  'Time & Clock Reading': 'math',
  'Shapes & Geometry': 'math',
  'General Knowledge & Life Skills': 'knowledge',
  'Science & Nature': 'knowledge',
  'Social & Emotional Learning (SEL)': 'sel',
  'Thinking & Reasoning': 'mindfulness',
  'Movement & Mindfulness (ADHD Focus)': 'mindfulness',
};

const ENGINE_MAP = {
  colouring: ColouringGame,
  matchsort: MatchSortGame,
  tracing: TracingGame,
  word: WordGame,
  math: MathGame,
  knowledge: KnowledgeGame,
  sel: SELGame,
  mindfulness: MindfulnessGame,
};

export default function GameRouter({ activity, difficulty, onComplete, onCorrect, onWrong, paused, darkMode }) {
  const cat = activity.category || activity.type || '';
  const engineKey = CATEGORY_MAP[cat] || guessEngine(cat);
  const Engine = ENGINE_MAP[engineKey] || MatchSortGame;

  return (
    <Engine
      activity={activity}
      difficulty={difficulty}
      category={cat}
      title={activity.title || ''}
      onComplete={onComplete}
      onCorrect={onCorrect}
      onWrong={onWrong}
      paused={paused}
      darkMode={darkMode}
    />
  );
}

/* ── Fuzzy fallback matching ── */
function guessEngine(cat) {
  const c = cat.toLowerCase();
  if (c.includes('colour') || c.includes('color')) return 'colouring';
  if (c.includes('match') || c.includes('sort') || c.includes('cognitive') || c.includes('count') || c.includes('odd')) return 'matchsort';
  if (c.includes('writ') || c.includes('trac') || c.includes('motor') || c.includes('dot') || c.includes('sensory')) return 'tracing';
  if (c.includes('vocab') || c.includes('word') || c.includes('phonic') || c.includes('read')) return 'word';
  if (c.includes('math') || c.includes('number') || c.includes('time') || c.includes('clock') || c.includes('shape') || c.includes('geometry')) return 'math';
  if (c.includes('knowledge') || c.includes('science') || c.includes('nature') || c.includes('life')) return 'knowledge';
  if (c.includes('social') || c.includes('emotion') || c.includes('sel')) return 'sel';
  if (c.includes('think') || c.includes('reason') || c.includes('mindful') || c.includes('movement')) return 'mindfulness';
  return 'matchsort';
}
