const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('assetflow_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
};

export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ user: import('../types').User; token: string }>('/auth/login', { email, password }),
  signup: (name: string, email: string, password: string) =>
    api.post<{ user: import('../types').User; token: string }>('/auth/signup', { name, email, password }),
  me: () => api.get<import('../types').User>('/auth/me'),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
};
