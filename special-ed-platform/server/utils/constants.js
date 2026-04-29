const ROLES = Object.freeze({
  ADMIN: 'admin',
  TEACHER: 'teacher',
  STUDENT: 'student',
  PARENT: 'parent'
});

const AGE_GROUPS = Object.freeze(['3-5', '6-8', '9-12', '13+']);
const DIFFICULTY_LEVELS = Object.freeze(['beginner', 'medium', 'advanced']);
const COGNITIVE_LEVELS = Object.freeze([
  'beginner',
  'developing',
  'intermediate',
  'advanced'
]);

const ACTIVITY_TYPES = Object.freeze([
  'puzzle',
  'memory',
  'pattern',
  'matching',
  'sorting',
  'wordPuzzle',
  'pictureReasoning',
  'spatialVisual',
  'findDifference',
  'colorRecognition',
  'fineMotor'
]);

const DIAGNOSIS_TYPES = Object.freeze([
  'ADHD', 'ASD', 'LD', 'SlowLearner', 'Dyslexia', 'Dyscalculia', 'Other'
]);

const GENDERS = Object.freeze(['male', 'female', 'other']);

const ADMIN_ROLE_TYPES = Object.freeze(['admin', 'superadmin']);

const WORKSHEET_CATEGORIES = Object.freeze([
  'Colouring Section',
  'Cognitive Skills (Matching & Sorting)',
  'Counting & Find the Odd One',
  'Writing & Tracing',
  'Vocabulary & Word Building',
  'Numbers & Maths',
  'Time & Clock Reading',
  'Shapes & Geometry',
  'Sensory, Motor & Dot-to-Dot',
  'General Knowledge & Life Skills',
  'Social & Emotional Learning (SEL)',
  'Science & Nature',
  'Thinking & Reasoning',
  'Phonics & Reading (Dyslexia-Friendly)',
  'Movement & Mindfulness (ADHD Focus)'
]);

const COOKIE_NAMES = Object.freeze({
  REFRESH_TOKEN: 'sep_rt'
});

module.exports = {
  ROLES,
  AGE_GROUPS,
  DIFFICULTY_LEVELS,
  COGNITIVE_LEVELS,
  ACTIVITY_TYPES,
  DIAGNOSIS_TYPES,
  DIAGNOSIS_TYPES,
  GENDERS,
  ADMIN_ROLE_TYPES,
  WORKSHEET_CATEGORIES,
  COOKIE_NAMES
};

