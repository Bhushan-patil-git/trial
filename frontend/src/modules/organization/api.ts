import { api } from '../../shared/lib/api';
import { Department, AssetCategory, User } from '../../shared/types';

export const organizationApi = {
  getDepartments: () => api.get<Department[]>('/organization/departments'),
  createDepartment: (data: object) => api.post<Department>('/organization/departments', data),
  updateDepartment: (id: string, data: object) => api.put<Department>(`/organization/departments/${id}`, data),

  getCategories: () => api.get<AssetCategory[]>('/organization/categories'),
  createCategory: (data: object) => api.post<AssetCategory>('/organization/categories', data),
  updateCategory: (id: string, data: object) => api.put<AssetCategory>(`/organization/categories/${id}`, data),

  getEmployees: () => api.get<User[]>('/organization/employees'),
  updateEmployee: (id: string, data: object) => api.put<User>(`/organization/employees/${id}`, data),
};
