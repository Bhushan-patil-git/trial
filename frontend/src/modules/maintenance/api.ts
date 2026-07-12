import { api } from '../../shared/lib/api';
import { MaintenanceRequest, Asset } from '../../shared/types';

export const maintenanceApi = {
  list: () => api.get<MaintenanceRequest[]>('/maintenance'),
  create: (data: object) => api.post('/maintenance', data),
  approve: (id: string) => api.put(`/maintenance/${id}/approve`, {}),
  reject: (id: string) => api.put(`/maintenance/${id}/reject`, {}),
  start: (id: string) => api.put(`/maintenance/${id}/start`, {}),
  resolve: (id: string, data?: object) => api.put(`/maintenance/${id}/resolve`, data),
  getAssets: () => api.get<Asset[]>('/assets'),
};
