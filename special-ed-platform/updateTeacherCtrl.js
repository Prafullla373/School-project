const fs = require('fs');

let c = fs.readFileSync('server/controllers/teacherController.js', 'utf8');

const regex = /if \(audience === 'all' \|\| audience === 'students' \|\| audience === 'parents'\) \{[\s\S]*?if \(notifications\.length > 0\) \{/m;

const replacement = `if (audience === 'all') {
    const students = await Student.find({}).lean();
    students.forEach(s => {
      notifications.push({ userId: s.userId, title: '📢 Announcement: ' + title, message: content.substring(0, 100), type: 'system' });
      if (s.parentId) { notifications.push({ userId: s.parentId, title: '📢 Class Announcement: ' + title, message: content.substring(0, 100), type: 'system' }); }
    });
  } else if (audience === 'students' || audience === 'parents') {
    const students = await Student.find({ assignedTeacher: req.user._id }).lean();
    students.forEach(s => {
      if (audience === 'students') {
        notifications.push({ userId: s.userId, title: '📢 Announcement: ' + title, message: content.substring(0, 100), type: 'system' });
      }
      if (s.parentId && audience === 'parents') {
        notifications.push({ userId: s.parentId, title: '📢 Class Announcement: ' + title, message: content.substring(0, 100), type: 'system' });
      }
    });
  } else if (audience === 'specific' && targetStudents.length > 0) {
    const students = await Student.find({ _id: { $in: targetStudents }, assignedTeacher: req.user._id }).lean();
    students.forEach(s => {
      notifications.push({ userId: s.userId, title: '📢 Announcement: ' + title, message: content.substring(0, 100), type: 'system' });
      if (s.parentId) notifications.push({ userId: s.parentId, title: '📢 Announcement: ' + title, message: content.substring(0, 100), type: 'system' });
    });
  }

  if (notifications.length > 0) {`;

c = c.replace(regex, replacement);
fs.writeFileSync('server/controllers/teacherController.js', c);
console.log('updated teacherController.js');
