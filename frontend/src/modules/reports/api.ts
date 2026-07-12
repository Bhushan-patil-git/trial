import { api } from '../../shared/lib/api';

export const reportsApi = {
  getSummary: () => api.get<{ totalAssets: number; byStatus: { status: string; count: number }[]; byCategory: { category: string; count: number }[]; totalMaintenance: number; totalBookings: number }>('/reports/summary'),
  getUtilization: () => api.get<{ tag: string; name: string; category: string; utilizationScore: number }[]>('/reports/utilization'),
  getMaintenanceFrequency: () => api.get<{ tag: string; name: string; category: string; count: number }[]>('/reports/maintenance-frequency'),
  getDepartmentAllocations: () => api.get<{ name: string; memberCount: number; activeAllocations: number }[]>('/reports/department-allocations'),
  getBookingHeatmap: () => api.get<{ hour: string; count: number }[]>('/reports/booking-heatmap'),
};
