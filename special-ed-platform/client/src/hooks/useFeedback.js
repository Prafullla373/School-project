import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/apiClient';

export function useFeedbackSummary() {
  return useQuery({
    queryKey: ['feedbackSummary'],
    queryFn: () => api.get('/student/feedback/summary').then(res => res.data.data).catch(() => ({})),
  });
}

export function useMyFeedback(params) {
  return useQuery({
    queryKey: ['myFeedback', params],
    queryFn: () => api.get('/student/feedback/my', { params }).then(res => res.data.data).catch(() => []),
  });
}

export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.patch(`/student/feedback/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries(['myFeedback'])
  });
}

export function useMarkUnderstood() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.patch(`/student/feedback/${id}/understood`),
    onSuccess: () => {
      queryClient.invalidateQueries(['myFeedback']);
      queryClient.invalidateQueries(['feedbackSummary']);
    }
  });
}

export function useReact(feedbackId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reaction) => api.post(`/student/feedback/${feedbackId}/react`, { reaction }),
    onSuccess: () => queryClient.invalidateQueries(['myFeedback'])
  });
}
