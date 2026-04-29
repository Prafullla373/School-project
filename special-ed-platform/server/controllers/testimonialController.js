const Testimonial = require('../models/Testimonial');
const Notification = require('../models/Notification');
const User = require('../models/User');
const Student = require('../models/Student');

exports.submitTestimonial = async (req, res, next) => {
  try {
    const { content, rating } = req.body;
    const userId = req.user._id;
    const role = req.user.role;

    const testimonial = await Testimonial.create({
      userId,
      role,
      content,
      rating
    });

    // Notify all admins
    const admins = await User.find({ role: 'admin' }).select('_id');
    const notifications = admins.map(admin => ({
      userId: admin._id,
      title: 'New Testimonial Submitted',
      message: `${req.user.name || 'A user'} (${role}) has submitted a new testimonial with a ${rating}-star rating. It is now visible on the landing page.`,
      type: 'info'
    }));
    
    if (notifications.length > 0) {
      await Notification.insertManyWithBanner(notifications);
    }

    // Notify assigned teachers when student/parent shares updates
    const teacherNotifications = [];
    if (role === 'student') {
      const student = await Student.findOne({ userId }).select('assignedTeacher').lean();
      if (student?.assignedTeacher) {
        teacherNotifications.push({
          userId: student.assignedTeacher,
          title: 'Student Shared an Update 📝',
          message: `${req.user.name || 'A student'} shared a story/update with ${rating}-star sentiment.`,
          type: 'achievement'
        });
      }
    } else if (role === 'parent') {
      const linkedStudents = await Student.find({ parentId: userId }).select('assignedTeacher').lean();
      const teacherIds = [...new Set(linkedStudents.map((s) => String(s.assignedTeacher || '')).filter(Boolean))];
      teacherIds.forEach((teacherId) => {
        teacherNotifications.push({
          userId: teacherId,
          title: 'Parent Shared an Update 📝',
          message: `${req.user.name || 'A parent'} shared a parent update/story with ${rating}-star sentiment.`,
          type: 'achievement'
        });
      });
    }

    if (teacherNotifications.length > 0) {
      await Notification.insertManyWithBanner(teacherNotifications);
    }

    res.status(201).json({ success: true, data: testimonial });
  } catch (error) {
    next(error);
  }
};

exports.getPublicTestimonials = async (req, res, next) => {
  try {
    const testimonials = await Testimonial.find({ isApproved: true })
      .sort({ createdAt: -1 })
      .populate('userId', 'name role profilePhoto')
      .lean();

    res.json({ success: true, data: testimonials });
  } catch (error) {
    next(error);
  }
};

exports.getAllTestimonials = async (req, res, next) => {
  try {
    const testimonials = await Testimonial.find()
      .sort({ createdAt: -1 })
      .populate('userId', 'name role profilePhoto')
      .lean();
      
    res.json({ success: true, data: testimonials });
  } catch (error) {
    next(error);
  }
};

exports.approveTestimonial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isApproved } = req.body;

    const testimonial = await Testimonial.findByIdAndUpdate(
      id,
      { isApproved },
      { new: true }
    );

    res.json({ success: true, data: testimonial });
  } catch (error) {
    next(error);
  }
};

exports.deleteTestimonial = async (req, res, next) => {
  try {
    const { id } = req.params;
    await Testimonial.findByIdAndDelete(id);
    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
