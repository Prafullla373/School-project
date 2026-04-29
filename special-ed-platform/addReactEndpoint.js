const fs = require('fs');

let sCtrl = fs.readFileSync('server/controllers/studentController.js', 'utf8');

const newEndpoint = `const reactToFeedback = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reaction } = req.body;
  const validReactions = ['thumbsUp', 'smile', 'star', 'heart'];
  
  if (!validReactions.includes(reaction)) {
    const err = new Error('Invalid reaction type'); err.statusCode = 400; throw err;
  }

  const Feedback = require('../models/Feedback');
  const feedback = await Feedback.findById(id);
  if (!feedback) {
    const err = new Error('Feedback not found'); err.statusCode = 404; throw err;
  }

  // Check if user already reacted
  const existingReaction = feedback.studentReactions.find(r => r.userId.toString() === req.user._id.toString());
  if (existingReaction) {
    if (existingReaction.reactionType === reaction) {
      // Toggle off
      feedback.reactions[reaction] = Math.max(0, feedback.reactions[reaction] - 1);
      feedback.studentReactions = feedback.studentReactions.filter(r => r.userId.toString() !== req.user._id.toString());
    } else {
      // Change reaction
      feedback.reactions[existingReaction.reactionType] = Math.max(0, feedback.reactions[existingReaction.reactionType] - 1);
      feedback.reactions[reaction] = (feedback.reactions[reaction] || 0) + 1;
      existingReaction.reactionType = reaction;
    }
  } else {
    // New reaction
    feedback.reactions[reaction] = (feedback.reactions[reaction] || 0) + 1;
    feedback.studentReactions.push({ userId: req.user._id, reactionType: reaction });
  }

  await feedback.save();
  return sendSuccess(res, { feedback }, 'Reaction updated');
});

module.exports = {`;

sCtrl = sCtrl.replace('module.exports = {', newEndpoint);
sCtrl = sCtrl.replace('  getStudentAnnouncements', '  getStudentAnnouncements,\n  reactToFeedback');

fs.writeFileSync('server/controllers/studentController.js', sCtrl);

let sRoutes = fs.readFileSync('server/routes/studentRoutes.js', 'utf8');
sRoutes = sRoutes.replace(
  `router.get('/feedback', controller.myFeedback);`,
  `router.get('/feedback', controller.myFeedback);\nrouter.post('/feedback/:id/react', objectId('id'), validate, controller.reactToFeedback);`
);
fs.writeFileSync('server/routes/studentRoutes.js', sRoutes);

console.log('Added react endpoint');
