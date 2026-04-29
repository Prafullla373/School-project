const fs = require('fs');

let sCtrl = fs.readFileSync('server/controllers/studentController.js', 'utf8');
sCtrl = sCtrl.replace(
  `  const announcements = await Announcement.find({
    teacherId: student.assignedTeacher,
    $or: [
      { audience: { $in: ['all', 'students'] } },
      { audience: 'specific', targetStudents: student._id }
    ]
  }).sort({ createdAt: -1 }).lean();`,
  `  const announcements = await Announcement.find({
    $or: [
      { audience: 'all' },
      { teacherId: student.assignedTeacher, audience: 'students' },
      { teacherId: student.assignedTeacher, audience: 'specific', targetStudents: student._id }
    ]
  }).sort({ createdAt: -1 }).lean();`
);
fs.writeFileSync('server/controllers/studentController.js', sCtrl);

let pCtrl = fs.readFileSync('server/controllers/parentController.js', 'utf8');
pCtrl = pCtrl.replace(
  `  const announcements = await Announcement.find({
    teacherId: student.assignedTeacher,
    $or: [
      { audience: { $in: ['all', 'parents'] } },
      { audience: 'specific', targetStudents: student._id }
    ]
  }).sort({ createdAt: -1 }).lean();`,
  `  const announcements = await Announcement.find({
    $or: [
      { audience: 'all' },
      { teacherId: student.assignedTeacher, audience: 'parents' },
      { teacherId: student.assignedTeacher, audience: 'specific', targetStudents: student._id }
    ]
  }).sort({ createdAt: -1 }).lean();`
);
fs.writeFileSync('server/controllers/parentController.js', pCtrl);

console.log('updated both controllers');
