const Student = require('../models/Student');
const Activity = require('../models/Activity');
const Worksheet = require('../models/Worksheet');
const { DIAGNOSIS_TYPES } = require('../utils/constants');

exports.getPlatformStats = async (req, res, next) => {
  try {
    const totalStudents = await Student.countDocuments();
    const [activityCount, worksheetCount] = await Promise.all([
      Activity.countDocuments(),
      Worksheet.countDocuments()
    ]);
    const totalActivities = activityCount + worksheetCount;
    
    // For supported diagnoses, we return the count of possible diagnosis types available in the platform
    const supportedDiagnoses = DIAGNOSIS_TYPES.length;

    res.json({
      success: true,
      data: {
        totalStudents,
        totalActivities,
        supportedDiagnoses
      }
    });
  } catch (error) {
    next(error);
  }
};

const COLORS = ['#7C3AED', '#EC4899', '#059669', '#D97706', '#3B82F6', '#8B5CF6', '#0EA5E9', '#F59E0B'];
const ICONS = ['🃏', '🎨', '🔤', '🔷', '🔍', '🧩', '🌀', '📖'];

exports.getFeaturedActivities = async (req, res, next) => {
  try {
    const activities = await Activity.find({ isApproved: true })
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();

    const formatted = activities.map((a, i) => ({
      id: a._id.toString(),
      title: a.title,
      desc: a.description || 'Interactive learning activity.',
      skill: a.cognitiveSkills && a.cognitiveSkills.length > 0 ? a.cognitiveSkills[0] : 'General',
      time: Math.max(1, Math.round((a.estimatedTime || 120) / 60)) + ' min',
      color: COLORS[i % COLORS.length],
      icon: ICONS[i % ICONS.length]
    }));

    res.json({
      success: true,
      data: formatted
    });
  } catch (error) {
    next(error);
  }
};
