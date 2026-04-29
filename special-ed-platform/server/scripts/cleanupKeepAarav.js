const dotenv = require('dotenv');
dotenv.config({ path: process.env.ENV_FILE || '.env' });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const Progress = require('../models/Progress');
const ActivityAssignment = require('../models/ActivityAssignment');
const Feedback = require('../models/Feedback');
const MoodLog = require('../models/MoodLog');
const Attendance = require('../models/Attendance');
const StudentBadge = require('../models/StudentBadge');
const ParentMessage = require('../models/ParentMessage');
const PlannerEvent = require('../models/PlannerEvent');
const Report = require('../models/Report');
const Worksheet = require('../models/Worksheet');
const Announcement = require('../models/Announcement');
const Notification = require('../models/Notification');

async function run() {
  await connectDB();

  const allStudents = await Student.find({})
    .populate({ path: 'userId', select: 'name role' })
    .lean();
  const keepStudent = allStudents.find((s) => /^aarav singh$/i.test(String(s.userId?.name || '')));
  if (!keepStudent) {
    throw new Error("Student profile for 'Aarav Singh' not found");
  }
  const keepUser = keepStudent.userId;

  const otherStudents = await Student.find({ _id: { $ne: keepStudent._id } }).select('_id userId parentId').lean();
  const otherStudentIds = otherStudents.map((s) => s._id);
  const otherStudentUserIds = otherStudents.map((s) => s.userId).filter(Boolean);

  const parentIdsToDelete = [...new Set(
    otherStudents
      .map((s) => s.parentId)
      .filter((id) => id && String(id) !== String(keepStudent.parentId || ''))
      .map((id) => String(id))
  )];

  const parentUsersToDelete = parentIdsToDelete.map((id) => new mongoose.Types.ObjectId(id));

  console.log('Keeping student:', keepUser.name, String(keepStudent._id));
  console.log('Deleting students:', otherStudentIds.length);
  console.log('Deleting student users:', otherStudentUserIds.length);
  console.log('Deleting parent users:', parentUsersToDelete.length);

  if (otherStudentIds.length > 0) {
    await Progress.deleteMany({ studentId: { $in: otherStudentIds } });
    await ActivityAssignment.deleteMany({ studentId: { $in: otherStudentIds } });
    await Feedback.deleteMany({ studentId: { $in: otherStudentIds } });
    await MoodLog.deleteMany({ studentId: { $in: otherStudentIds } });
    await Attendance.deleteMany({ studentId: { $in: otherStudentIds } });
    await StudentBadge.deleteMany({ studentId: { $in: otherStudentIds } });
    await ParentMessage.deleteMany({ studentId: { $in: otherStudentIds } });
    await PlannerEvent.deleteMany({ studentId: { $in: otherStudentIds } });
    await Report.deleteMany({ studentId: { $in: otherStudentIds } });

    await Worksheet.updateMany(
      {},
      {
        $pull: {
          assignedTo: { $in: otherStudentIds },
          completedBy: { studentId: { $in: otherStudentIds } }
        }
      }
    );

    await Announcement.updateMany(
      {},
      { $pull: { targetStudents: { $in: otherStudentIds } } }
    );
  }

  await Student.deleteMany({ _id: { $ne: keepStudent._id } });
  await User.deleteMany({ _id: { $in: otherStudentUserIds } });

  if (parentUsersToDelete.length > 0) {
    await Parent.deleteMany({ userId: { $in: parentUsersToDelete } });
    await User.deleteMany({ _id: { $in: parentUsersToDelete } });
    await Notification.deleteMany({ userId: { $in: parentUsersToDelete } });
  }

  await Notification.deleteMany({ userId: { $in: otherStudentUserIds } });

  console.log('Cleanup complete. Only Aarav Singh student retained.');
  await mongoose.connection.close();
}

run().catch(async (err) => {
  console.error('Cleanup failed:', err.message);
  if (mongoose.connection.readyState) {
    await mongoose.connection.close();
  }
  process.exit(1);
});
