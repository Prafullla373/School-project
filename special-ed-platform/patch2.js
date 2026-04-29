const fs = require('fs');
const file = 'server/controllers/teacherController.js';
let content = fs.readFileSync(file, 'utf8');

const regex1 = /const createFeedback = asyncHandler\(async \(req, res\) => \{\s+const \{ studentId, progressId = null, feedbackText, improvementSuggestions = '', cognitiveRating, behavioralNotes = '' \} =\s+req\.body;/g;
const r1 = `const createFeedback = asyncHandler(async (req, res) => {
  const { studentId, progressId, feedbackText, improvementSuggestions, cognitiveRating, behavioralNotes } = req.body;`;

const regex2 = /const feedback = await Feedback\.create\(\{\s+teacherId: req\.user\._id,\s+studentId,\s+progressId,\s+feedbackText,\s+improvementSuggestions,\s+cognitiveRating,\s+behavioralNotes\s+\}\);/g;
const r2 = `const payload = { teacherId: req.user._id, studentId, feedbackText };
  if (progressId) payload.progressId = progressId;
  if (improvementSuggestions) payload.improvementSuggestions = Array.isArray(improvementSuggestions) ? improvementSuggestions : [improvementSuggestions];
  if (cognitiveRating) payload.cognitiveRating = cognitiveRating;
  if (behavioralNotes) payload.behavioralNotes = behavioralNotes;
  const feedback = await Feedback.create(payload);`;

const match1 = content.match(regex1);
const match2 = content.match(regex2);

if(match1 && match2) {
    content = content.replace(regex1, r1).replace(regex2, r2);
    fs.writeFileSync(file, content, 'utf8');
    console.log('Successfully patched with regex.');
} else {
    console.log('Regex matched? 1:', !!match1, '2:', !!match2);
}
