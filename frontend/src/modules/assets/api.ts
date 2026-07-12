import { api } from '../../shared/lib/api';
import { Asset, AssetCategory } from '../../shared/types';

export const assetsApi = {
  list: (params?: URLSearchParams) => api.get<Asset[]>(`/assets${params ? `?${params}` : ''}`),
  get: (id: string) => api.get<Asset>(`/assets/${id}`),
  create: (data: object) => api.post<Asset>('/assets', data),
  getCategories: () => api.get<AssetCategory[]>('/organization/categories'),
};
