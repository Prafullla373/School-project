import { Navigate, Route, Routes } from 'react-router-dom';
import LandingPage from './pages/LandingPage.jsx';
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminWelcome from './pages/admin/AdminWelcome.jsx';
import TeacherWelcome from './pages/teacher/TeacherWelcome.jsx';
import StudentDashboard from './pages/student/StudentDashboard.jsx';
import StudentWelcome from './pages/student/StudentWelcome.jsx';
import ParentDashboard from './pages/parent/ParentDashboard.jsx';
import ParentWelcome from './pages/parent/ParentWelcome.jsx';

// ── Teacher Layout + Pages ──
import TeacherLayout from './layouts/TeacherLayout.jsx';
import TeacherHome from './pages/teacher/TeacherHome.jsx';
import TeacherSchedule from './pages/teacher/TeacherSchedule.jsx';
import TeacherNotifications from './pages/teacher/TeacherNotifications.jsx';
import TeacherStudents from './pages/teacher/TeacherStudents.jsx';
import TeacherStudentRegister from './pages/teacher/TeacherStudentRegister.jsx';
import TeacherStudentProfiles from './pages/teacher/TeacherStudentProfiles.jsx';
import TeacherAttendance from './pages/teacher/TeacherAttendance.jsx';
import TeacherAssignActivities from './pages/teacher/TeacherAssignActivities.jsx';
import TeacherUploadWorksheet from './pages/teacher/TeacherUploadWorksheet.jsx';
import TeacherCreateActivity from './pages/teacher/TeacherCreateActivity.jsx';
import TeacherProgressPage from './pages/teacher/TeacherProgressPage.jsx';
import TeacherFeedbackPage from './pages/teacher/TeacherFeedbackPage.jsx';
import TeacherAnalytics from './pages/teacher/TeacherAnalytics.jsx';
import TeacherCognitiveMap from './pages/teacher/TeacherCognitiveMap.jsx';
import TeacherAIRecommendations from './pages/teacher/TeacherAIRecommendations.jsx';
import TeacherGenerateReports from './pages/teacher/TeacherGenerateReports.jsx';
import TeacherMonthlyReports from './pages/teacher/TeacherMonthlyReports.jsx';
import TeacherRewards from './pages/teacher/TeacherRewards.jsx';
import TeacherParentMessages from './pages/teacher/TeacherParentMessages.jsx';
import TeacherAnnouncements from './pages/teacher/TeacherAnnouncements.jsx';
import TeacherSettingsPage from './pages/teacher/TeacherSettingsPage.jsx';
import TeacherProfilePage from './pages/teacher/TeacherProfilePage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin */}
      <Route
        path="/admin/welcome"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminWelcome />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Teacher — Welcome (standalone) */}
      <Route
        path="/teacher/welcome"
        element={
          <ProtectedRoute roles={['teacher']}>
            <TeacherWelcome />
          </ProtectedRoute>
        }
      />

      {/* Teacher — Dashboard with dedicated layout */}
      <Route
        path="/teacher"
        element={
          <ProtectedRoute roles={['teacher']}>
            <TeacherLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<TeacherHome />} />
        <Route path="schedule" element={<TeacherSchedule />} />
        <Route path="notifications" element={<TeacherNotifications />} />
        <Route path="students" element={<TeacherStudents />} />
        <Route path="students/register" element={<TeacherStudentRegister />} />
        <Route path="students/profiles" element={<TeacherStudentProfiles />} />
        <Route path="attendance" element={<TeacherAttendance />} />
        <Route path="assign-activities" element={<TeacherAssignActivities />} />
        <Route path="worksheets/upload" element={<TeacherUploadWorksheet />} />
        <Route path="activities/create" element={<TeacherCreateActivity />} />
        <Route path="progress" element={<TeacherProgressPage />} />
        <Route path="feedback" element={<TeacherFeedbackPage />} />
        <Route path="analytics" element={<TeacherAnalytics />} />
        <Route path="cognitive-map" element={<TeacherCognitiveMap />} />
        <Route path="ai-recommendations" element={<TeacherAIRecommendations />} />
        <Route path="reports/generate" element={<TeacherGenerateReports />} />
        <Route path="reports/monthly" element={<TeacherMonthlyReports />} />
        <Route path="rewards" element={<TeacherRewards />} />
        <Route path="parents" element={<TeacherParentMessages />} />
        <Route path="announcements" element={<TeacherAnnouncements />} />
        <Route path="settings" element={<TeacherSettingsPage />} />
        <Route path="profile" element={<TeacherProfilePage />} />
      </Route>

      {/* Student */}
      <Route
        path="/student/welcome"
        element={
          <ProtectedRoute roles={['student']}>
            <StudentWelcome />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/*"
        element={
          <ProtectedRoute roles={['student']}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />

      {/* Parent */}
      <Route
        path="/parent/welcome"
        element={
          <ProtectedRoute roles={['parent']}>
            <ParentWelcome />
          </ProtectedRoute>
        }
      />
      <Route
        path="/parent/*"
        element={
          <ProtectedRoute roles={['parent']}>
            <ParentDashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
