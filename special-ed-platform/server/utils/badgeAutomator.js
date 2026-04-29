const Badge = require('../models/Badge');
const StudentBadge = require('../models/StudentBadge');
const Student = require('../models/Student');
const Progress = require('../models/Progress');
const Notification = require('../models/Notification');
const User = require('../models/User');

/**
 * Automatically checks and awards badges to a student based on their progress.
 * Called after every activity/worksheet completion.
 * @param {string} studentId - The ID of the student to check.
 */
async function checkAndAwardBadges(studentId) {
  try {
    const student = await Student.findById(studentId);
    if (!student) return;

    // Resolve student name for notifications
    const studentUser = await User.findById(student.userId).select('name').lean();
    const studentName = studentUser?.name || 'A student';

    // 1. Get total worksheets completed from Progress
    const worksheetsCount = await Progress.countDocuments({ 
      studentId: student._id, 
      worksheetId: { $ne: null } 
    });

    // 2. Get total activities completed from Progress
    const activitiesCount = await Progress.countDocuments({
      studentId: student._id,
      activityId: { $ne: null }
    });

    const totalCompleted = worksheetsCount + activitiesCount;

    // 3. Get all badges student ALREADY has
    const earnedBadges = await StudentBadge.find({ studentId: student._id }).select('badgeId');
    const earnedBadgeIds = earnedBadges.map(b => b.badgeId.toString());

    // 4. Calculate average accuracy across all sessions
    const accuracyAgg = await Progress.aggregate([
      { $match: { studentId: student._id } },
      { $group: { _id: null, avg: { $avg: '$accuracy' }, count: { $sum: 1 } } }
    ]);
    const avgAccuracy = accuracyAgg[0]?.avg || 0;
    const totalSessions = accuracyAgg[0]?.count || 0;

    // 5. Define the milestones logic
    const milestones = [
      // Completion milestones
      { name: 'First Step', type: 'completion', check: () => totalCompleted >= 1 },
      { name: 'Explorer Badge', type: 'milestone', check: () => totalCompleted >= 15 },
      { name: 'Thinker Badge', type: 'milestone', check: () => totalCompleted >= 30 },
      { name: 'Solver Badge', type: 'milestone', check: () => totalCompleted >= 45 },
      { name: 'Champion Trophy', type: 'milestone', check: () => totalCompleted >= 60 },

      // Star milestones
      { name: 'Star Gatherer', type: 'accuracy', check: () => student.totalStars >= 50 },
      { name: 'Elite 100', type: 'accuracy', check: () => student.totalStars >= 250 },
      { name: 'Legendary Learner', type: 'milestone', check: () => student.totalStars >= 500 },

      // Streak milestones
      { name: 'Streak Starter', type: 'streak', check: () => (student.streakDays || 0) >= 3 },
      { name: 'Streak Champion', type: 'streak', check: () => (student.streakDays || 0) >= 7 },
      { name: 'Streak Legend', type: 'streak', check: () => (student.bestStreak || 0) >= 14 },

      // Accuracy milestones
      { name: 'Accuracy Pro', type: 'accuracy', check: () => totalSessions >= 10 && avgAccuracy >= 85 },
    ];

    // 6. Check each milestone
    let badgesAwarded = 0;
    for (const m of milestones) {
      if (m.check()) {
        // Find the badge in the DB by name
        const badge = await Badge.findOne({ name: m.name });
        if (badge && !earnedBadgeIds.includes(badge._id.toString())) {
          // Award the badge!
          await StudentBadge.create({
            studentId: student._id,
            badgeId: badge._id,
            note: `Automatically awarded for reaching ${m.name} milestone!`
          });

          badgesAwarded++;
          console.log(`Badge Awarded: ${m.name} to Student ${studentId}`);
          
          // Notify teacher
          if (student.assignedTeacher) {
            await Notification.create({
              userId: student.assignedTeacher,
              title: 'Student Earned a Badge! 🌟',
              message: `${studentName} unlocked the "${m.name}" badge!`,
              type: 'achievement'
            });
          }

          // Notify parent
          if (student.parentId) {
            await Notification.create({
              userId: student.parentId,
              title: 'Your Child Earned a Badge! 🌟',
              message: `${studentName} unlocked the "${m.name}" badge! Keep encouraging them!`,
              type: 'achievement'
            });
          }

          // Notify student
          await Notification.create({
            userId: student.userId,
            title: `Badge Unlocked: ${m.name}! 🏅`,
            message: `Congratulations! You earned the "${m.name}" badge! Keep up the amazing work!`,
            type: 'achievement'
          });
        }
      }
    }

    // 7. Special check: Perfect Start (100% accuracy on any activity)
    const hasPerfectBadge = earnedBadgeIds.some(id => {
      return false; // We'll check below by name instead
    });
    
    const perfectBadge = await Badge.findOne({ name: 'Perfect Start' });
    if (perfectBadge && !earnedBadgeIds.includes(perfectBadge._id.toString())) {
      const hasPerfect = await Progress.findOne({ studentId: student._id, accuracy: 100 });
      if (hasPerfect) {
        await StudentBadge.create({
          studentId: student._id,
          badgeId: perfectBadge._id,
          note: 'Automatically awarded for your first 100% accuracy!'
        });
        badgesAwarded++;

        if (student.assignedTeacher) {
          await Notification.create({
            userId: student.assignedTeacher,
            title: 'Student Earned a Badge! 🌟',
            message: `${studentName} unlocked the "Perfect Start" badge with 100% accuracy!`,
            type: 'achievement'
          });
        }
        if (student.parentId) {
          await Notification.create({
            userId: student.parentId,
            title: 'Your Child Earned a Badge! 🌟',
            message: `${studentName} unlocked the "Perfect Start" badge with perfect accuracy!`,
            type: 'achievement'
          });
        }
        await Notification.create({
          userId: student.userId,
          title: 'Badge Unlocked: Perfect Start! 🏅',
          message: 'Amazing! You scored 100% accuracy and earned the "Perfect Start" badge!',
          type: 'achievement'
        });
      }
    }

    // 8. Update total badges count on student if any were awarded
    if (badgesAwarded > 0) {
      const actualBadgeCount = await StudentBadge.countDocuments({ studentId: student._id });
      student.totalBadges = actualBadgeCount;
      await student.save();
    }

  } catch (error) {
    console.error('Error in badgeAutomator:', error);
  }
}

module.exports = { checkAndAwardBadges };
