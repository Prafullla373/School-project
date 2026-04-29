const fs = require('fs');
const file = 'server/controllers/teacherController.js';
let content = fs.readFileSync(file, 'utf8');

const t1 = `const createFeedback = asyncHandler(async (req, res) => {
  const { studentId, progressId = null, feedbackText, improvementSuggestions = '', cognitiveRating, behavioralNotes = '' } =
    req.body;`;

const r1 = `const createFeedback = asyncHandler(async (req, res) => {
  const { studentId, progressId, feedbackText, improvementSuggestions, cognitiveRating, behavioralNotes } = req.body;`;

const t2 = `  const feedback = await Feedback.create({
    teacherId: req.user._id,
    studentId,
    progressId,
    feedbackText,
    improvementSuggestions,
    cognitiveRating,
    behavioralNotes
  });`;

const r2 = `  const payload = {
    teacherId: req.user._id,
    studentId,
    feedbackText
  };
  if (progressId) payload.progressId = progressId;
  if (improvementSuggestions) payload.improvementSuggestions = Array.isArray(improvementSuggestions) ? improvementSuggestions : [improvementSuggestions];
  if (cognitiveRating) payload.cognitiveRating = cognitiveRating;
  if (behavioralNotes) payload.behavioralNotes = behavioralNotes;

  const feedback = await Feedback.create(payload);`;

if(content.includes(t1) && content.includes(t2)) {
    content = content.replace(t1, r1).replace(t2, r2);
    fs.writeFileSync(file, content, 'utf8');
    console.log('Successfully patched.');
} else {
    console.log('Chunks not found. Checking LF...');
    const t1n = t1.replace(/\r\n/g, '\n');
    const t2n = t2.replace(/\r\n/g, '\n');
    if(content.includes(t1n) && content.includes(t2n)) {
        content = content.replace(t1n, r1.replace(/\r\n/g, '\n')).replace(t2n, r2.replace(/\r\n/g, '\n'));
        fs.writeFileSync(file, content, 'utf8');
        console.log('Successfully patched (LF).');
    } else {
        console.log('Still not found.');
    }
}
