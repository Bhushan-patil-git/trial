import { api } from '../../shared/lib/api';
import { Notification, ActivityLog } from '../../shared/types';

export const notificationsApi = {
  list: (unreadOnly?: boolean) => api.get<Notification[]>(`/notifications${unreadOnly ? '?unreadOnly=true' : ''}`),
  markRead: (id: string) => api.put(`/notifications/${id}/read`, {}),
  markAllRead: () => api.put('/notifications/read-all', {}),
  getActivityLogs: () => api.get<ActivityLog[]>('/notifications/activity-logs'),
};
