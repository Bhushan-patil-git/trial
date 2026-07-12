import { api } from '../../shared/lib/api';
import { DashboardData } from '../../shared/types';

export const dashboardApi = {
  get: () => api.get<DashboardData>('/dashboard'),
};
