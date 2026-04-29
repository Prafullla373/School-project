require('dotenv').config();
const mongoose = require('mongoose');
const Badge = require('./server/models/Badge');

const badges = [
  { 
    name: 'First Step', 
    description: 'Complete your very first worksheet.', 
    badgeType: 'completion', 
    pointsRequired: 0 
  },
  { 
    name: 'Perfect Start', 
    description: 'Get 100% accuracy on your first activity.', 
    badgeType: 'accuracy', 
    pointsRequired: 0 
  },
  { 
    name: 'Explorer Badge', 
    description: 'Reached Level 2! Awarded for completing 15 worksheets.', 
    badgeType: 'milestone', 
    pointsRequired: 0 
  },
  { 
    name: 'Thinker Badge', 
    description: 'Reached Level 3! Awarded for completing 30 worksheets.', 
    badgeType: 'milestone', 
    pointsRequired: 0 
  },
  { 
    name: 'Solver Badge', 
    description: 'Reached Level 4! Awarded for completing 45 worksheets.', 
    badgeType: 'milestone', 
    pointsRequired: 0 
  },
  { 
    name: 'Champion Trophy', 
    description: 'Reached Level 5! Awarded for completing 60 worksheets.', 
    badgeType: 'milestone', 
    pointsRequired: 0 
  },
  { 
    name: 'Star Gatherer', 
    description: 'Earn a total of 50 Stars.', 
    badgeType: 'accuracy', 
    pointsRequired: 50 
  },
  { 
    name: 'Elite 100', 
    description: 'Earn a total of 250 Stars.', 
    badgeType: 'accuracy', 
    pointsRequired: 250 
  },
  { 
    name: 'Legendary Learner', 
    description: 'Earn a total of 500 Stars across the entire platform.', 
    badgeType: 'milestone', 
    pointsRequired: 500 
  }
];

async function seed() {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/special-ed-platform';
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    for (const b of badges) {
      await Badge.findOneAndUpdate(
        { name: b.name },
        b,
        { upsert: true, new: true }
      );
      console.log(`Badge synced: ${b.name}`);
    }

    console.log('Seeding completed successfully');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
