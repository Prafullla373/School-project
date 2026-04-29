import { useQuery } from '@tanstack/react-query';
import {
  getDashboardStats,
  getWeeklyStars,
  getAccuracyTrend,
  getSkillMap,
  getActivityTypes,
  getHeatmap,
  getStreakCalendar,
  getLearningTime,
  getMissions,
  getRecentBadges
} from '../services/studentDashboard.service';

export default function useDashboardData() {
  const statsRes = useQuery({ queryKey: ['dashStats'], queryFn: getDashboardStats });
  const weeklyStarsRes = useQuery({ queryKey: ['dashWeeklyStars'], queryFn: getWeeklyStars });
  const accuracyTrendRes = useQuery({ queryKey: ['dashAccuracyTrend'], queryFn: getAccuracyTrend });
  const skillMapRes = useQuery({ queryKey: ['dashSkillMap'], queryFn: getSkillMap });
  const activityTypesRes = useQuery({ queryKey: ['dashActivityTypes'], queryFn: getActivityTypes });
  const heatmapRes = useQuery({ queryKey: ['dashHeatmap'], queryFn: getHeatmap });
  const streakCalendarRes = useQuery({ queryKey: ['dashStreakCalendar'], queryFn: getStreakCalendar });
  const learningTimeRes = useQuery({ queryKey: ['dashLearningTime'], queryFn: getLearningTime });
  const missionsRes = useQuery({ queryKey: ['dashMissions'], queryFn: getMissions });
  const badgesRes = useQuery({ queryKey: ['dashBadges'], queryFn: getRecentBadges });

  const isLoading = 
    statsRes.isLoading || weeklyStarsRes.isLoading || accuracyTrendRes.isLoading ||
    skillMapRes.isLoading || activityTypesRes.isLoading || heatmapRes.isLoading ||
    streakCalendarRes.isLoading || learningTimeRes.isLoading || missionsRes.isLoading ||
    badgesRes.isLoading;

  const isError = 
    statsRes.isError || weeklyStarsRes.isError || accuracyTrendRes.isError ||
    skillMapRes.isError || activityTypesRes.isError || heatmapRes.isError ||
    streakCalendarRes.isError || learningTimeRes.isError || missionsRes.isError ||
    badgesRes.isError;

  return {
    stats: statsRes.data?.data || {},
    weeklyStars: weeklyStarsRes.data?.data || {},
    accuracyTrend: accuracyTrendRes.data?.data || {},
    skillMap: skillMapRes.data?.data || {},
    activityTypes: activityTypesRes.data?.data || {},
    heatmap: heatmapRes.data?.data || {},
    streakCalendar: streakCalendarRes.data?.data || {},
    learningTime: learningTimeRes.data?.data || {},
    missions: missionsRes.data?.data || {},
    badges: badgesRes.data?.data || {},
    isLoading,
    isError
  };
}
