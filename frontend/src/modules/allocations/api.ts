import { api } from '../../shared/lib/api';
import { Allocation, TransferRequest, Asset, User, Department } from '../../shared/types';

export const allocationsApi = {
  list: (params?: string) => api.get<Allocation[]>(`/allocations${params ? `?${params}` : ''}`),
  create: (data: object) => api.post<Allocation>('/allocations', data),
  return: (id: string, data: object) => api.post(`/allocations/${id}/return`, data),
  listTransfers: () => api.get<TransferRequest[]>('/allocations/transfers/list'),
  requestTransfer: (data: object) => api.post('/allocations/transfers', data),
  approveTransfer: (id: string) => api.put(`/allocations/transfers/${id}/approve`, {}),
  rejectTransfer: (id: string) => api.put(`/allocations/transfers/${id}/reject`, {}),
  getAvailableAssets: () => api.get<Asset[]>('/assets?status=AVAILABLE'),
  getEmployees: () => api.get<User[]>('/organization/employees'),
  getDepartments: () => api.get<Department[]>('/organization/departments'),
};
