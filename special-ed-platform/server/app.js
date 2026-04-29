const express = require('express');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const securityMiddleware = require('./middleware/security');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');

const { initCloudinary } = require('./config/cloudinary');

// Routes (added as we implement)
const authRoutes = require('./routes/authRoutes');
const activitiesRoutes = require('./routes/activitiesRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const adminRoutes = require('./routes/adminRoutes');
const studentRoutes = require('./routes/studentRoutes');
const parentRoutes = require('./routes/parentRoutes');
const progressRoutes = require('./routes/progressRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const publicRoutes = require('./routes/publicRoutes');
const testimonialRoutes = require('./routes/testimonialRoutes');

const app = express();

securityMiddleware(app);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  morgan('combined', {
    stream: { write: (message) => logger.info(message.trim()) }
  })
);

initCloudinary();

app.get('/api/health', (req, res) => res.json({ success: true, data: {}, message: 'OK' }));

app.use('/api/auth', authRoutes);
app.use('/api/activities', activitiesRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/teacher', feedbackRoutes.teacherRouter);
app.use('/api/admin', adminRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/student', feedbackRoutes.studentRouter);
app.use('/api/parent', parentRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/testimonials', testimonialRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

