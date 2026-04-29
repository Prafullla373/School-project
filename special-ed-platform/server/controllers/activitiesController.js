const Activity = require('../models/Activity');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const list = asyncHandler(async (req, res) => {
  const { type, ageGroup, difficultyLevel, approved } = req.query;
  const filter = {};
  if (type) filter.type = type;
  if (difficultyLevel) filter.difficultyLevel = difficultyLevel;
  if (ageGroup) filter.ageGroup = ageGroup;
  if (approved !== undefined) filter.isApproved = approved === 'true';

  const items = await Activity.find(filter).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, { activities: items }, 'OK');
});

const getById = asyncHandler(async (req, res) => {
  const item = await Activity.findById(req.params.id).lean();
  if (!item) {
    const err = new Error('Activity not found');
    err.statusCode = 404;
    throw err;
  }
  return sendSuccess(res, { activity: item }, 'OK');
});

const categories = asyncHandler(async (_req, res) => {
  const types = await Activity.distinct('type');
  return sendSuccess(res, { categories: types }, 'OK');
});

const byCognitiveSkill = asyncHandler(async (req, res) => {
  const skill = req.params.skill;
  const items = await Activity.find({ cognitiveSkills: skill, isApproved: true })
    .sort({ createdAt: -1 })
    .lean();
  return sendSuccess(res, { activities: items }, 'OK');
});

module.exports = { list, getById, categories, byCognitiveSkill };

