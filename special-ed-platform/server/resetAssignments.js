const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: './.env' });

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(async () => {
  console.log('Connected to MongoDB.');

  const ActivityAssignment = require('./models/ActivityAssignment');

  const result = await ActivityAssignment.updateMany(
    { isCompleted: true },
    { 
      $set: { 
        isCompleted: false,
        accuracy: null,
        starsEarned: null,
        timeTaken: null,
        score: null,
        completedAt: null
      } 
    }
  );

  console.log(`Reset ${result.modifiedCount} assignments back to pending.`);
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});
