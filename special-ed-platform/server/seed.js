const dotenv = require('dotenv');
dotenv.config({ path: process.env.ENV_FILE || '.env' });

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const connectDB = require('./config/db');
const logger = require('./utils/logger');
const { AGE_GROUPS, DIFFICULTY_LEVELS, ACTIVITY_TYPES, DIAGNOSIS_TYPES } = require('./utils/constants');
const { starsForAccuracy, levelForStars } = require('./utils/gamification');

const User = require('./models/User');
const Student = require('./models/Student');
const Activity = require('./models/Activity');
const Worksheet = require('./models/Worksheet');
const Progress = require('./models/Progress');
const Badge = require('./models/Badge');
const StudentBadge = require('./models/StudentBadge');

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function dateDaysAgo(daysAgo) {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
}

async function hashPassword(plain) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plain, salt);
}

async function resetDatabase() {
  const collections = await mongoose.connection.db.collections();
  for (const c of collections) {
    // eslint-disable-next-line no-await-in-loop
    await c.deleteMany({});
  }
}

async function seed() {
  await connectDB();
  await resetDatabase();

  const defaultPassword = 'Password1';
  const passwordHash = await hashPassword(defaultPassword);

  const admin = await User.create({
    name: 'Admin Rajesh',
    email: 'admin@school.com',
    password: passwordHash,
    role: 'admin',
    mobile: '9999900000',
    gender: 'male'
  });

  await Admin.create({
    userId: admin._id,
    adminId: 'ADM-2024-001',
    roleType: 'superadmin',
    designation: 'Principal',
    schoolName: 'City Pride School'
  });

  const teachers = await User.insertMany(
    [
      { name: 'Teacher Asha', email: 'teacher1@school.com', role: 'teacher', password: passwordHash, gender: 'female', mobile: '9888800001' },
      { name: 'Teacher Rohan', email: 'teacher2@school.com', role: 'teacher', password: passwordHash, gender: 'male', mobile: '9888800002' },
      { name: 'Teacher Meera', email: 'teacher3@school.com', role: 'teacher', password: passwordHash, gender: 'female', mobile: '9888800003' }
    ],
    { ordered: true }
  );

  await Teacher.insertMany(
    teachers.map((t, i) => ({
      userId: t._id,
      employeeId: `TCH-2024-00${i + 1}`,
      schoolName: 'City Pride School',
      department: 'Special Education',
      specialization: 'Cognitive Development',
      experience: randomInt(2, 10),
      qualification: 'B.Ed, M.Ed'
    }))
  );

  const parentUsers = await User.insertMany(
    Array.from({ length: 10 }).map((_, i) => ({
      name: `Parent ${i + 1}`,
      email: `parent${i + 1}@school.com`,
      role: 'parent',
      password: passwordHash,
      mobile: `97777000${i.toString().padStart(2, '0')}`
    }))
  );

  const studentUsers = await User.insertMany(
    Array.from({ length: 10 }).map((_, i) => ({
      name: `Student ${i + 1}`,
      email: `student${i + 1}@school.com`,
      role: 'student',
      password: passwordHash,
      gender: pick(['male', 'female'])
    }))
  );

  const students = await Student.insertMany(
    studentUsers.map((u, i) => {
      const ageGroup = pick(AGE_GROUPS);
      const age =
        ageGroup === '3-5'
          ? randomInt(3, 5)
          : ageGroup === '6-8'
            ? randomInt(6, 8)
            : ageGroup === '9-12'
              ? randomInt(9, 12)
              : randomInt(13, 15);

      const diagCount = randomInt(1, 2);
      const diagnosis = shuffle(DIAGNOSIS_TYPES).slice(0, diagCount);

      return {
        userId: u._id,
        rollNumber: `STU-2024-0${i.toString().padStart(2, '0')}`,
        studentMobile: '',
        parentMobile: parentUsers[i % parentUsers.length].mobile,
        schoolName: 'City Pride School',
        standard: `Class ${randomInt(1, 8)}`,
        section: pick(['A', 'B', 'C']),
        age,
        ageGroup,
        diagnosis,
        assignedTeacher: teachers[i % teachers.length]._id,
        parentId: parentUsers[i % parentUsers.length]._id,
        cognitiveLevel: pick(['beginner', 'developing', 'intermediate', 'advanced']),
        totalStars: 0,
        totalBadges: 0,
        currentLevel: 1,
        streakDays: randomInt(0, 6),
        enrollmentDate: dateDaysAgo(randomInt(30, 220)),
        notes: 'Enjoys visual puzzles and short instructions.'
      };
    })
  );

  await Parent.insertMany(
    parentUsers.map((p, i) => ({
      userId: p._id,
      relation: pick(['Father', 'Mother', 'Guardian']),
      studentRollNo: `STU-2024-0${i.toString().padStart(2, '0')}`,
      studentMobile: ''
    }))
  );

  const activities = await Activity.insertMany(
    Array.from({ length: 20 }).map((_, i) => {
      const type = pick(ACTIVITY_TYPES);
      const difficultyLevel = pick(DIFFICULTY_LEVELS);
      const ageGroup = shuffle(AGE_GROUPS).slice(0, randomInt(1, 2));
      const skills = shuffle(['Memory', 'Reasoning', 'Pattern', 'Spatial', 'Language', 'Motor']).slice(
        0,
        randomInt(1, 2)
      );

      return {
        title: `${type} Activity ${i + 1}`,
        description: 'A friendly, short activity designed for focus and confidence.',
        type,
        ageGroup,
        difficultyLevel,
        cognitiveSkills: skills,
        instructions: 'Listen carefully. Try your best. Tap the big buttons to play.',
        thumbnailUrl: 'https://placehold.co/600x400/png',
        mediaUrl: '',
        interactiveConfig: { variant: type, seed: i + 1 },
        createdBy: teachers[i % teachers.length]._id,
        isApproved: true,
        tags: [type, difficultyLevel, 'demo'],
        estimatedTime: pick([60, 90, 120, 180])
      };
    })
  );

  const worksheets = await Worksheet.insertMany([
    {
      title: 'Animal Matching (Demo)',
      description: 'Match animals to their shadows.',
      uploadedBy: teachers[0]._id,
      fileType: 'pdf',
      fileUrl: 'https://example.com/demo-animal-matching.pdf',
      thumbnailUrl: 'https://placehold.co/600x400/png',
      ageGroup: '6-8',
      difficultyLevel: 'easy',
      weeklyAssignment: true,
      monthlyAssignment: false,
      isApproved: true,
      assignedTo: [students[0]._id, students[1]._id]
    },
    {
      title: 'Clock Reading (Demo)',
      description: 'Tell the time with pictures.',
      uploadedBy: teachers[1]._id,
      fileType: 'pdf',
      fileUrl: 'https://example.com/demo-clock-reading.pdf',
      thumbnailUrl: 'https://placehold.co/600x400/png',
      ageGroup: '9-12',
      difficultyLevel: 'medium',
      weeklyAssignment: false,
      monthlyAssignment: true,
      isApproved: true,
      assignedTo: [students[2]._id]
    },
    {
      title: 'Tracing Shapes (Demo)',
      description: 'Trace dotted lines for shapes.',
      uploadedBy: teachers[2]._id,
      fileType: 'image',
      fileUrl: 'https://placehold.co/800x600/png',
      thumbnailUrl: 'https://placehold.co/600x400/png',
      ageGroup: '3-5',
      difficultyLevel: 'easy',
      weeklyAssignment: true,
      monthlyAssignment: false,
      isApproved: true,
      assignedTo: [students[3]._id]
    },
    {
      title: 'Counting Fruits (Demo)',
      description: 'Count and write the number.',
      uploadedBy: teachers[0]._id,
      fileType: 'pdf',
      fileUrl: 'https://example.com/demo-counting.pdf',
      thumbnailUrl: 'https://placehold.co/600x400/png',
      ageGroup: '6-8',
      difficultyLevel: 'easy',
      weeklyAssignment: false,
      monthlyAssignment: false,
      isApproved: true,
      assignedTo: [students[4]._id]
    },
    {
      title: 'Maze Adventure (Demo)',
      description: 'Find your way through the maze.',
      uploadedBy: teachers[1]._id,
      fileType: 'image',
      fileUrl: 'https://placehold.co/800x600/png',
      thumbnailUrl: 'https://placehold.co/600x400/png',
      ageGroup: '9-12',
      difficultyLevel: 'medium',
      weeklyAssignment: true,
      monthlyAssignment: false,
      isApproved: true,
      assignedTo: [students[5]._id]
    }
  ]);

  const badges = await Badge.insertMany([
    {
      name: 'First Step',
      description: 'Complete your first activity.',
      iconUrl: '',
      criteria: { trigger: 'first_activity' },
      badgeType: 'milestone',
      pointsRequired: 0
    },
    {
      name: 'On Fire',
      description: 'Keep a 3-day streak.',
      iconUrl: '',
      criteria: { trigger: 'streak_3' },
      badgeType: 'streak',
      pointsRequired: 0
    },
    {
      name: 'Speed Demon',
      description: 'Finish in under half the estimated time.',
      iconUrl: '',
      criteria: { trigger: 'speed' },
      badgeType: 'special',
      pointsRequired: 0
    },
    {
      name: 'Perfect Score',
      description: 'Score 100% accuracy.',
      iconUrl: '',
      criteria: { trigger: 'perfect' },
      badgeType: 'accuracy',
      pointsRequired: 0
    },
    {
      name: 'Ready for Challenge',
      description: 'You are ready for a harder level.',
      iconUrl: '',
      criteria: { trigger: 'difficulty_up' },
      badgeType: 'milestone',
      pointsRequired: 0
    }
  ]);

  // Create 30 days of progress per student (mix of activity + occasional worksheet)
  const progressDocs = [];
  for (const s of students) {
    const usedActivities = shuffle(activities).slice(0, 10);
    for (let d = 0; d < 30; d += 1) {
      const activity = pick(usedActivities);
      const accuracy = randomInt(40, 100);
      const completionRate = randomInt(60, 100);
      const timeTaken = randomInt(30, Math.max(45, activity.estimatedTime * 2));
      const starsEarned = starsForAccuracy(accuracy);

      progressDocs.push({
        studentId: s._id,
        activityId: activity._id,
        worksheetId: null,
        attemptNumber: 1,
        accuracy,
        timeTaken,
        completionRate,
        starsEarned,
        difficultyLevel: activity.difficultyLevel,
        cognitiveSkillPracticed: pick(activity.cognitiveSkills.length ? activity.cognitiveSkills : ['Memory']),
        sessionDate: dateDaysAgo(29 - d),
        teacherReviewed: Math.random() < 0.25
      });

      // sprinkle worksheet submissions (every ~10 days)
      if (d % 10 === 0) {
        const ws = pick(worksheets);
        const wAcc = randomInt(45, 100);
        progressDocs.push({
          studentId: s._id,
          activityId: null,
          worksheetId: ws._id,
          attemptNumber: 1,
          accuracy: wAcc,
          timeTaken: randomInt(60, 600),
          completionRate: randomInt(70, 100),
          starsEarned: starsForAccuracy(wAcc),
          difficultyLevel: ws.difficultyLevel,
          cognitiveSkillPracticed: pick(['Language', 'Motor', 'Pattern', 'Reasoning']),
          sessionDate: dateDaysAgo(29 - d),
          teacherReviewed: Math.random() < 0.35
        });
      }
    }
  }
  await Progress.insertMany(progressDocs);

  // Update student totals + assign a couple badges based on simple conditions
  for (const s of students) {
    // eslint-disable-next-line no-await-in-loop
    const rows = await Progress.find({ studentId: s._id }).lean();
    const totalStars = rows.reduce((sum, r) => sum + (r.starsEarned || 0), 0);
    const currentLevel = levelForStars(totalStars);

    // eslint-disable-next-line no-await-in-loop
    await Student.updateOne({ _id: s._id }, { $set: { totalStars, currentLevel } });

    const earned = [];
    earned.push(badges.find((b) => b.name === 'First Step'));
    if ((s.streakDays || 0) >= 3) earned.push(badges.find((b) => b.name === 'On Fire'));
    if (rows.some((r) => r.accuracy === 100)) earned.push(badges.find((b) => b.name === 'Perfect Score'));
    const uniq = [...new Set(earned.filter(Boolean).map((b) => String(b._id)))];

    // eslint-disable-next-line no-await-in-loop
    await StudentBadge.insertMany(
      uniq.map((badgeId) => ({ studentId: s._id, badgeId, earnedAt: new Date(), note: 'Seeded badge' })),
      { ordered: false }
    ).catch(() => {});

    // eslint-disable-next-line no-await-in-loop
    await Student.updateOne({ _id: s._id }, { $set: { totalBadges: uniq.length } });
  }

  logger.info('Seed completed', {
    adminEmail: admin.email,
    teacherEmails: teachers.map((t) => t.email),
    sampleStudentEmail: studentUsers[0].email,
    sampleParentEmail: parentUsers[0].email,
    password: defaultPassword
  });
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    logger.error('Seed failed', { error: err.message, stack: err.stack });
    process.exit(1);
  });

