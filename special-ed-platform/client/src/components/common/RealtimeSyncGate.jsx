import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext.jsx';
import { onNewNotification, onProgressUpdated } from '../../services/notificationSocket.js';

function invalidateMany(queryClient, keys) {
  keys.forEach((key) => {
    queryClient.invalidateQueries({ queryKey: key, refetchType: 'active' });
  });
}

function refetchMany(queryClient, keys) {
  keys.forEach((key) => {
    queryClient.refetchQueries({ queryKey: key, type: 'active' });
  });
}

export default function RealtimeSyncGate() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user) return undefined;

    const role = user.role;

    const unsubProgress = onProgressUpdated(() => {
      if (role === 'student') {
        invalidateMany(queryClient, [
          ['dashboard'],
          ['studentDashboard'],
          ['dashStats'],
          ['dashWeeklyStars'],
          ['dashAccuracyTrend'],
          ['dashSkillMap'],
          ['dashActivityTypes'],
          ['dashHeatmap'],
          ['dashStreakCalendar'],
          ['dashLearningTime'],
          ['dashMissions'],
          ['dashBadges'],
          ['gamification'],
          ['myProgress'],
          ['myBadges'],
          ['myFeedback'],
          ['feedbackSummary'],
          ['assignedActivities'],
          ['assignedWorksheets'],
          ['worksheetLibrary'],
          ['inProgress'],
          ['streakCalendar'],
          ['todayMood'],
          ['myNotifications']
        ]);
      } else if (role === 'teacher') {
        const teacherKeys = [
          ['teacherStudents'],
          ['teacherAssignments'],
          ['teacherProgressAll'],
          ['teacherDashAnalytics'],
          ['teacherAnalytics'],
          ['teacherPerformanceAnalytics'],
          ['teacherCognitiveMap'],
          ['teacherAIRecommendations'],
          ['teacherStudentProgress'],
          ['teacherStudentRewards'],
          ['progress'],
          ['rewards'],
          ['studentFeedback'],
          ['teacherNotifications'],
          ['generateReport'],
          ['monthlySummary'],
          ['teacherProfile']
        ];
        invalidateMany(queryClient, teacherKeys);
        refetchMany(queryClient, teacherKeys);
      } else if (role === 'parent') {
        invalidateMany(queryClient, [
          ['childProfile'],
          ['childProgress'],
          ['childDashboardStats'],
          ['childBadges'],
          ['childFeedback'],
          ['childReports'],
          ['parentMessagesList'],
          ['parentAnnouncements'],
          ['parentNotifications']
        ]);
      } else if (role === 'admin') {
        invalidateMany(queryClient, [
          ['adminDashboardStats'],
          ['adminUsers'],
          ['adminPendingActivities'],
          ['adminAnnouncements']
        ]);
      }
    });

    const unsubNotif = onNewNotification(() => {
      if (role === 'student') {
        invalidateMany(queryClient, [['myNotifications'], ['myFeedback'], ['feedbackSummary']]);
      } else if (role === 'teacher') {
        const teacherKeys = [
          ['teacherNotifications'],
          ['teacherDashAnalytics'],
          ['teacherPerformanceAnalytics'],
          ['teacherCognitiveMap'],
          ['teacherProgressAll'],
          ['teacherAssignments'],
          ['teacherStudents']
        ];
        invalidateMany(queryClient, teacherKeys);
        refetchMany(queryClient, teacherKeys);
      } else if (role === 'parent') {
        invalidateMany(queryClient, [['parentNotifications']]);
      } else if (role === 'admin') {
        invalidateMany(queryClient, [['adminDashboardStats']]);
      }
    });

    return () => {
      unsubProgress();
      unsubNotif();
    };
  }, [user, queryClient]);

  return null;
}
