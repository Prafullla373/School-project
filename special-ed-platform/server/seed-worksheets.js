require('dotenv').config();
const mongoose = require('mongoose');
const Worksheet = require('./models/Worksheet');
const User = require('./models/User');

const categories = [
  {
    name: 'Colouring Section',
    beginner: ['Colour by colour dot', 'Colour the shapes', 'Free colouring animals', 'Big bold outlines', 'Colour the scene', 'Colour the vase from reference', 'Colour candle/Santa/flower outlines', 'Basic shapes colouring', 'Colouring grid', 'Colour matching basic'],
    medium: ['Symmetry colouring apple half', 'Symmetry colouring banana half', 'Symmetry colouring pepper half', 'Copy-and-colour fruit basket', 'Colour by pattern brick wall', 'Rainbow in order', 'Colour matching from reference', 'Pattern colouring sequence', 'Colour by letter code', 'Colour by simple addition answer', 'Colour scene classroom', 'Colour scene park'],
    advanced: ['Mosaic colouring tulip stained-glass', 'Mandala colouring', 'Colour by word instruction', 'Colour map/complex illustration', 'Colour by multiplication answer', 'Multi-zone detailed scene', 'Colour by fraction result', 'Colour by decoding a cipher key', 'Multi-layer symmetry', 'Stained-glass window abstract', 'Complex shading', 'Gradient abstract', 'Colour theory mixing', 'Shade matching', 'Pointillism colouring']
  },
  {
    name: 'Cognitive Skills (Matching & Sorting)',
    beginner: ['Match shape to name', 'Match animal to colour', 'Match animal to shadow', 'Match same fruits', 'Match same vegetables', 'Match same animals', 'Match fruit to colour circle', 'Match same elements/toys', 'Match animal to home', 'Match same transport'],
    medium: ['Match shadow lanterns', 'Match shadow garden', 'Match animal to food', 'Match body part to same body part', 'Match basket to vegetables inside', 'Fruit-to-fruit crossed lines', 'Match food pairs', 'Same-or-different colour blocks', 'Match fruit cross-sections to whole fruit', 'Colour match fruit to dot', 'Match image→word→image chain', 'Category sorting food vs non-food'],
    advanced: ['Multi-category sorting', 'Abstract shape matching matrix', 'Pattern rule matching', 'Match cause to effect', 'Visual sequence logic', 'Match concept to definition', 'Multi-step sorting', 'Shadow matching with rotation', 'Analogy matching A:B::C:?', 'Abstract pattern odd one out', 'Matrix reasoning 2x2', 'Complex category sort 4+ groups', 'Spot the difference complex', 'Multi-clue association puzzle', 'Spatial relationship sorting']
  },
  {
    name: 'Counting & Find the Odd One',
    beginner: ['Find odd ice cream', 'Find odd food item', 'Find odd plant/flower', 'Count & write apples in bowls', 'Count weather items', 'Count & write fruit', 'Count & match number to group', 'Count shapes & write', 'Count school items', 'Count large groups bees tomatoes'],
    medium: ['Count & sort into categories', 'Find odd one out rule-based', 'Count & compare more/less', 'Skip counting 2s & 5s', 'Count with tally chart', 'Pattern completion what comes next', 'Odd/even sorting', 'Count & fill bar graph', 'Find 2 odd ones in large group', 'Number bonds using object groups', 'Count & add two picture groups', 'Count by colour in mixed grid'],
    advanced: ['Count large sets 20-50 systematically', 'Odd one out with abstract shapes', 'Multi-rule odd one out', 'Count & calculate percentage', 'Grouped counting 3s/4s/5s', 'Find pattern break in sequence', 'Count with missing numbers', 'Logical elimination', 'Count & create pie chart', 'Multi-criteria odd-one-out', 'Critical thinking why is this one different', 'Count & compare two scenes', 'Number pattern predict 5 steps ahead', 'Graphing from count data', 'Statistical sorting']
  },
  {
    name: 'Writing & Tracing',
    beginner: ['Straight line tracing', 'Wave line tracing', 'Zigzag line tracing', 'Shape tracing triangle/heart/circle/square', 'Trace bee path to flower', 'Spiral tracing snail shell', 'Trace animal outline fish', 'Trace squirrel path to acorn', 'Trace insect pattern rows', 'Rectangular path tracing skills'],
    medium: ['Trace & write colour words', 'Trace & write CVC words', 'Trace & write simple words Car/Bus', 'Trace & write names Apple', 'Trace animal full outline bunny', 'Trace grapes dotted outline', 'Dotted name writing', 'Trace animal help it reach food', 'Word tracing sentence copying', 'Trace picture outline + colour', 'Multi-line word tracing', 'Pattern drawing copy the pattern'],
    advanced: ['Copy and draw grid patterns', 'Draw by dot grid complex shapes', 'Paragraph copying handwriting', 'Journal entry prompt', 'Fill in the blanks', 'Story starter writing', 'Write labels for images', 'Describe picture in 3 sentences', 'Trace then write from memory', 'Write the time shown on clocks', 'Write name on lines speed drill', 'Essay starter my favourite animal', 'Diary entry', 'Copy complex dot-to-dot patterns', 'Cursive pattern loops']
  },
  {
    name: 'Vocabulary & Word Building',
    beginner: ['Word reading flash colours', 'Word reading objects', 'Match picture to word Cat/Bat', 'Match image to word Bus/Bag', 'Label the objects', 'Look and write the word', 'Word reading personal', 'Opposite word pairs', 'Colour word reading', 'Simple 3-letter word flash cards'],
    medium: ['Word families at/ag/an', 'Synonyms & antonyms pairs', 'Alphabetical ordering basic', 'Simple word search 5 words', 'Fill in the blank sentence completion', 'Match word to category', 'Compound words sunflower', 'Word scramble simple', 'Read & draw', 'Rhyming words pairs', 'Sight word recognition', 'Label body parts'],
    advanced: ['Prefix & suffix recognition', 'Vocabulary mind map', 'Idioms and meanings', 'Complex crossword puzzle', 'Vocabulary in context paragraph', 'Word classification 4 categories', 'Homophones', 'Word ladder change one letter', 'Spell and use in sentence', 'Dictionary skill alphabetical order', 'Synonym replacement in paragraph', 'Word origin exploration', 'Advanced word search 10 words', 'Cloze passage 10 blanks', 'Create your own crossword']
  },
  {
    name: 'Numbers & Maths',
    beginner: ['Count apples in bowls & write', 'Count & match group to number', 'Number tracing 1-20', 'Count objects circle correct number', 'More or less circle bigger group', 'Number sequencing fill the blank', 'Count & colour', 'Match number to dots', 'Before & after what comes next', 'Count large object grids'],
    medium: ['Picture addition count two groups', 'Addition up to 50', 'Subtraction up to 50', 'Number bonds to 10 and 20', 'Skip counting 2s/5s/10s', 'Odd & even number sorting', 'Simple word problem with picture', 'Pattern colouring red/yellow sequence', 'Greater than/less than', 'Place value tens and ones', 'Number line fill-in', '2-digit addition with carrying'],
    advanced: ['Multiplication tables 2-10', 'Division basics', 'Fractions half and quarter', 'Place value hundreds/tens/ones', 'Math story problems multi-step', 'Area & perimeter basics', 'Measurement cm & mm', 'Data reading simple bar graph', 'Money count coins & notes', 'Missing number puzzles', 'Create your own word problem', 'Number patterns extend the rule', 'Roman numerals basics', 'Estimate & measure', 'Simple algebra find the value']
  },
  {
    name: 'Time & Clock Reading',
    beginner: ["Draw clock hands o'clock times", 'Read clock write the time', 'Match clock to digital time', 'Morning/afternoon/evening sorting', 'Parts of a clock label', 'Match daily activity to time of day', "Which clock shows 3 o'clock", 'Draw hour hand only', 'AM or PM before or after noon', 'Daily routine timeline'],
    medium: ['Read & write time half hours', 'Read time with both hands', 'Draw hands for given time', 'Write the time shown', 'Quarter past/quarter to', 'Digital to analogue matching', 'AM vs PM in daily schedule', 'Order events by time', 'How long does it take duration', 'Time word problems simple', 'Days of week in order', 'Calendar reading months'],
    advanced: ['5-minute interval clock reading', 'Calculate time difference', '24-hour clock conversion', 'Timetable reading', 'Time zones India vs world', 'How many minutes between two times', 'Time word problems multi-step', 'Create a daily timetable', 'Seconds/minutes/hours conversion', 'Elapsed time challenges', 'Clock puzzle what time in 2.5 hours', 'Calendar maths how many days until', 'Stopwatch reading', 'Write morning routine with times', 'Time problem story with 3 events']
  },
  {
    name: 'Shapes & Geometry',
    beginner: ['Identify & colour shapes', 'Trace shapes', 'Match shape name to shape', 'Sort shapes by type', 'Count shapes', 'Shapes in real life', 'Big & small shape sorting', 'Colour shapes by instructions', 'Shape name tracing cards', 'Draw a house using shapes'],
    medium: ['2D vs 3D shapes', 'Symmetry drawing complete the half', 'Shape patterns AABB sequences', 'Shapes in real-life objects', 'Count sides & corners', 'Copy dot-grid shape patterns', 'Identify quadrilaterals', 'Tangram puzzle basic', 'Find shapes in a picture', 'Perimeter of simple shapes', 'Colour by shape category', 'Shapes in architecture'],
    advanced: ['Area & perimeter calculations', 'Angles right/acute/obtuse', 'Geometry word problems', 'Tessellation patterns', '3D shape nets', 'Coordinate geometry plot points', 'Lines of symmetry', 'Shape transformation flip/rotate', 'Properties chart', 'Composite shapes area breakdown', 'Geometric art with ruler', 'Shape classification tree', 'Interior angle sum rules', 'Shape riddle', 'Create your own tessellation']
  },
  {
    name: 'Sensory, Motor & Dot-to-Dot',
    beginner: ['Dot-to-dot 1-10 carrot', 'Dot-to-dot 1-18 cat face', 'Sort objects school items', 'Finger tracing paths', 'Simple maze chicken to chick', 'Big button tap the shape', 'Drag & drop sort to group', 'Tear & paste activity mock', 'Threading path follow the line', 'Stamp & dot art'],
    medium: ['Dot-to-dot 1-20 strawberry donut', 'Dot-to-dot 1-50', 'Medium maze', 'Lacing pattern cards mock', 'Cut & paste sequencing', 'Precision tracing animal outlines', 'Connect dots alphabet sequence', 'Draw the mirror image', 'Path tracing avoid obstacles', 'Fine motor copy the design', 'Colour-by-dot pattern', 'Bead pattern threading mock'],
    advanced: ['Complex dot-to-dot 1-100', 'Draw by grid reproduce image', 'Complex maze multiple paths', 'Fine motor intricate design', 'Origami step-by-step', 'Precision line drawing on dot paper', 'Mirror drawing asymmetric', 'Multi-step cutting folding mock', 'Coordinate dot-to-dot', 'Weaving pattern on grid', 'Tangram challenge specific shape', 'Construct 3D from net basic', 'Isometric dot paper drawing', 'Pixel art grid colouring', 'Paper engineering pop-up card mock']
  },
  {
    name: 'General Knowledge & Life Skills',
    beginner: ['Identify 9 everyday objects', 'Name the fruits', 'Sort school items', 'Name objects house fan', 'Label everyday objects', 'Personal hygiene match item to use', 'Body parts identification', 'Farm animals recognition', 'Days of week ordering', 'Colours & shapes in daily life'],
    medium: ['Community helpers who does what', 'Transport types land/sea/air sort', 'Weather & seasons matching', 'My family tree', 'Months of year in order', 'Good vs bad habits sort', 'Food groups sorting', 'Safe vs unsafe what do I do', 'Indian festivals & symbols', 'Label the classroom', 'Healthy vs junk food sort', 'Daily routine sequence cards'],
    advanced: ['Map reading India map & states', 'Food groups & nutrition facts', 'Basic money concepts', 'Environmental awareness', 'Time zones India vs world', 'Rights & responsibilities of a citizen', 'First aid basics', 'Digital safety safe vs unsafe online', 'Career explorer match skill to job', 'Budget planning spend 100 wisely', 'Recycling & waste sorting', 'Reading a simple newspaper extract', 'India national symbols quiz', 'First aid decision tree', 'Plan a healthy weekly meal']
  },
  {
    name: 'Social & Emotional Learning (SEL)',
    beginner: ['Feelings faces happy/sad/angry', 'Emotion matching cards', 'Morning routine chart', 'My favourite things board', 'I am special draw yourself', 'Good touch/bad touch basics', 'Colour the face how do you feel today', 'My body belongs to me', 'Who can I tell trusted adults list', 'Calm-down steps poster'],
    medium: ['How do you feel when scenario cards', 'Kindness actions sort', 'Problem vs solution cards', 'My emotions wheel', 'Scenario response what would you do', 'Friendship skills checklist', 'My feelings journal write & draw', 'Identifying triggers', 'Asking for help who & how', 'Saying sorry steps to apologise', 'Positive self-talk cards', 'Gratitude list 5 things'],
    advanced: ['Conflict resolution scenarios', 'Empathy stories', 'Self-regulation strategies plan', 'Goal setting worksheet', 'My calm plan', 'Understanding different perspectives', 'Peer pressure what would I do', 'Assertive vs aggressive vs passive', 'Strengths & growth areas reflection', 'Helping others community action plan', 'Resilience bounce back from a mistake', 'Decision making pros & cons chart', 'Letter to my future self', 'Mindful listening exercise', 'My values what matters most']
  },
  {
    name: 'Science & Nature',
    beginner: ['Identify living & non-living', 'Name fruits & vegetables', 'Animals & their young ones', 'Parts of a plant label', 'Day & night sort', 'Body parts identification', 'My 5 senses match sense to organ', 'Animals & their homes', 'Floating vs sinking sort', 'Hot vs cold objects sort'],
    medium: ['Life cycle butterfly diagram', 'Food chain basics', 'Habitat matching', 'Sense organs matching', 'Plant needs sunlight water soil', 'Seasons & what changes', 'Experiment record sheet', 'Herbivore carnivore omnivore', 'Weather chart record for a week', 'Recycling which bin', 'Simple machines identify type', 'Properties of materials hard soft rough'],
    advanced: ['Ecosystems diagram', 'Water cycle label & explain', 'States of matter', 'Simple scientific method worksheet', 'Food web complex chain', 'Adaptation activity', 'Electricity basics circuit diagram', 'Classification of living things', 'Photosynthesis steps', 'Pollution types & effects', 'Layers of the Earth', 'Force & motion', 'Hypothesis & experiment design', 'Solar system order the planets', 'Sound vs light properties comparison']
  },
  {
    name: 'Thinking & Reasoning',
    beginner: ['Copy the dot-grid pattern', 'Draw the same pattern in the box', 'Copy dot-grid shapes', 'What comes next simple sequence', 'Before & after picture cards', 'What is missing identify the gap', 'Object-use matching', 'Simple picture puzzle 4 pieces', 'Picture reading what do you see', 'Which belongs to the same group'],
    medium: ['Story sequencing 3 panels in order', 'Cause & effect picture cards', 'Pattern completion shape sequences', 'Word puzzle unscramble', 'Problem solving what should she do', 'Find the difference two pictures', 'Picture reasoning which goes with which', 'Category exclusion odd one out', 'What happened next predict the story', 'Visual maze find the correct path', 'If-then logic cards', 'Sort by 2 rules big red/small blue'],
    advanced: ['Logical thinking questions', 'Analogy cards A:B::C:?', '5-step story sequencing', 'Mystery puzzle who did it', 'Critical thinking scenarios', 'Venn diagram two overlapping sets', 'Abstract pattern rules predict step 6', 'Deductive reasoning eliminate clues', 'Multi-step word puzzle', 'Visual spatial rotate the shape', 'Number logic fill the grid', 'Inference question', 'Argue both sides agree disagree', 'Design a solution problem scenario', 'Matrix puzzle 3x3']
  },
  {
    name: 'Phonics & Reading (Dyslexia-Friendly)',
    beginner: ['Letter sound flash cards A-Z', 'Beginning sound identification', 'CVC words Cat/Bat/Bag', 'Rhyming pictures', 'Letter to picture match', 'Read & point Ball/Bus', 'Short vowel sounds a/e/i/o/u', 'Reading flash Yellow/Red', 'Sight words is/the/and/a/it', 'Find the letter in a word search'],
    medium: ['Blending sounds sh/ch/th/ph', 'Word family sort at/in/og', 'Sight word recognition 30 words', 'Read & draw', 'Short vs long vowel sort', 'Sound blending activity', 'Sentence reading one simple sentence', 'Word scramble rearrange to read', 'Rhyme completion', 'Colour the word that matches picture', 'Vowel team words ee/oa/ai', 'Reading bingo'],
    advanced: ['Long vowel patterns', 'Compound word building', 'Short reading comprehension passage', 'Syllable clapping & identification', 'Context clues what does this word mean', 'Multisyllabic word decoding', 'Reading fluency timed passage', 'Prefix/suffix word building', 'Read & answer 5 questions', 'Inference from short paragraph', 'Dictionary skills find the word', 'Homophones write both meanings', 'Phoneme manipulation change one sound', 'Reading irregular words fluently', 'Short poetry reading & comprehension']
  },
  {
    name: 'Movement & Mindfulness (ADHD Focus)',
    beginner: ['Breathing exercise 4 count in out', 'Calm-down steps poster', '5 senses grounding', 'Feelings check-in card', 'Stretch & move cards', 'Brain break jump 10 times', 'Happy place drawing activity', 'Body scan colour where you feel it', 'Star breathing visual card', 'Morning energy check-in'],
    medium: ['Yoga pose sequence cards 5 poses', 'Brain break activity cards', 'Focus exercise trace the design slowly', 'Mindful colouring simple mandala', 'My calm toolkit list 5 strategies', 'Progressive muscle relaxation steps', 'Attention check how focused am I', 'Gratitude moment 3 good things today', 'Feelings thermometer rate my calm', 'Mindful walking instructions', 'Breath counting activity', 'Positive affirmations to read aloud'],
    advanced: ['Guided meditation script kid-friendly', 'Emotion regulation workbook page', 'Mindfulness journal prompts', 'Self-talk cards replace negative thought', 'My calm plan personalised', 'Stress identification & response plan', 'Mindful eating activity', 'Visualisation exercise draw your goal', 'Understanding triggers & responses', 'Body wisdom what signals do I notice', 'Create my own calm-down card', 'Weekly wellbeing check-in journal', 'Gratitude letter write to someone', 'Flow activity design a mindful game', 'Self-compassion what would I tell a friend']
  }
];

async function seed() {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/special-ed-platform';
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    // Assure an Admin user exists as the 'uploadedBy'
    let admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      admin = await User.create({
        name: 'System Admin',
        email: 'admin_seeder@sep.com',
        passwordHash: 'dummyhash',
        role: 'admin'
      });
      console.log('Created dummy admin for seeding.');
    }

    let insertCount = 0;

    for (const cat of categories) {
      const { name, beginner, medium, advanced } = cat;

      // Seed Beginner
      for (const title of beginner) {
        await Worksheet.findOneAndUpdate(
          { title, category: name, difficultyLevel: 'beginner' },
          {
            title,
            description: `A beginner worksheet focused on ${name}.`,
            fileType: 'image',
            fileUrl: 'https://via.placeholder.com/600x800.png?text=' + encodeURIComponent(title),
            ageGroup: '6-8',
            category: name,
            difficultyLevel: 'beginner',
            isApproved: true,
            uploadedBy: admin._id
          },
          { upsert: true, new: true }
        );
        insertCount++;
      }

      // Seed Medium
      for (const title of medium) {
        await Worksheet.findOneAndUpdate(
          { title, category: name, difficultyLevel: 'medium' },
          {
            title,
            description: `A medium worksheet focused on ${name}.`,
            fileType: 'image',
            fileUrl: 'https://via.placeholder.com/600x800.png?text=' + encodeURIComponent(title),
            ageGroup: '6-8',
            category: name,
            difficultyLevel: 'medium',
            isApproved: true,
            uploadedBy: admin._id
          },
          { upsert: true, new: true }
        );
        insertCount++;
      }

      // Seed Advanced
      for (const title of advanced) {
         await Worksheet.findOneAndUpdate(
          { title, category: name, difficultyLevel: 'advanced' },
          {
            title,
            description: `An advanced worksheet focused on ${name}.`,
            fileType: 'image',
            fileUrl: 'https://via.placeholder.com/600x800.png?text=' + encodeURIComponent(title),
            ageGroup: '9-12',
            category: name,
            difficultyLevel: 'advanced',
            isApproved: true,
            uploadedBy: admin._id
          },
          { upsert: true, new: true }
        );
        insertCount++;
      }
    }

    console.log(`Seeding completed successfully! Processed ${insertCount} distinct worksheets across 15 categories.`);
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
