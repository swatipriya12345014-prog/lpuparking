import type {
  ParkingSession,
  SaveParkingPayload,
  UserProfile,
  Vehicle,
} from '@/types/parking';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api';

export class ApiError extends Error {
  status: number;
  code?: string;
  data?: unknown;

  constructor(message: string, status: number, code?: string, data?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    json = { error: text || 'Unexpected response from server.' };
  }

  if (!res.ok) {
    throw new ApiError(
      (json.error as string) || `Request failed (${res.status})`,
      res.status,
      json.code as string | undefined,
      json
    );
  }

  return json as T;
}

export const api = {
  health() {
    return request<{
      ok: boolean;
      mode: 'supabase' | 'demo';
      supabaseConfigured: boolean;
      timestamp: string;
    }>('/health');
  },

  demoLogin(email: string, password: string) {
    return request<{ token: string; user: UserProfile }>('/demo-auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  demoSignup(full_name: string, email: string, password: string) {
    return request<{ token: string; user: UserProfile }>('/demo-auth/signup', {
      method: 'POST',
      body: JSON.stringify({ full_name, email, password }),
    });
  },

  getProfile(token: string) {
    return request<{ profile: UserProfile }>('/profile', {}, token);
  },

  updateProfile(token: string, patch: Partial<UserProfile>) {
    return request<{ profile: UserProfile }>(
      '/profile',
      { method: 'PATCH', body: JSON.stringify(patch) },
      token
    );
  },

  resetDemoData(token: string) {
    return request<{ ok: boolean }>('/profile/demo-reset', { method: 'POST' }, token);
  },

  deleteAccount(token: string) {
    return request<{ deleted: boolean }>('/profile', { method: 'DELETE' }, token);
  },

  listVehicles(token: string) {
    return request<{ vehicles: Vehicle[] }>('/vehicles', {}, token);
  },

  createVehicle(
    token: string,
    payload: Pick<Vehicle, 'vehicle_type' | 'vehicle_name' | 'registration_number' | 'is_default'>
  ) {
    return request<{ vehicle: Vehicle }>(
      '/vehicles',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  updateVehicle(token: string, id: string, patch: Partial<Vehicle>) {
    return request<{ vehicle: Vehicle }>(
      `/vehicles/${id}`,
      { method: 'PATCH', body: JSON.stringify(patch) },
      token
    );
  },

  deleteVehicle(token: string, id: string) {
    return request<{ deleted: boolean }>(`/vehicles/${id}`, { method: 'DELETE' }, token);
  },

  listParkingSessions(
    token: string,
    params?: {
      status?: 'active' | 'completed';
      search?: string;
      vehicleType?: string;
      date?: string;
      sort?: 'newest' | 'oldest';
    }
  ) {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    if (params?.vehicleType) query.set('vehicleType', params.vehicleType);
    if (params?.date) query.set('date', params.date);
    if (params?.sort) query.set('sort', params.sort);
    const qs = query.toString();
    return request<{ sessions: ParkingSession[] }>(
      `/parking${qs ? `?${qs}` : ''}`,
      {},
      token
    );
  },

  getActiveParking(token: string) {
    return request<{ session: ParkingSession | null }>('/parking/active', {}, token);
  },

  createParking(token: string, payload: SaveParkingPayload) {
    return request<{ session: ParkingSession }>(
      '/parking',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  updateParking(token: string, id: string, patch: Partial<SaveParkingPayload>) {
    return request<{ session: ParkingSession }>(
      `/parking/${id}`,
      { method: 'PATCH', body: JSON.stringify(patch) },
      token
    );
  },

  completeParking(token: string, id: string) {
    return request<{ session: ParkingSession }>(
      `/parking/${id}/complete`,
      { method: 'POST' },
      token
    );
  },

  deleteParking(token: string, id: string) {
    return request<{ deleted: boolean }>(`/parking/${id}`, { method: 'DELETE' }, token);
  },

  createShareLink(token: string, id: string, hours = 4) {
    return request<{ session: ParkingSession; shareToken: string; shareExpiresAt: string }>(
      `/parking/${id}/share`,
      { method: 'POST', body: JSON.stringify({ hours }) },
      token
    );
  },

  revokeShareLink(token: string, id: string) {
    return request<{ session: ParkingSession }>(`/parking/${id}/share`, { method: 'DELETE' }, token);
  },

  getSharedParking(shareToken: string) {
    return request<{ shared: Partial<ParkingSession> }>(`/share/${shareToken}`);
  },

  uploadPhoto(token: string, file: File) {
    const formData = new FormData();
    formData.append('photo', file);
    return request<{ url: string }>('/uploads', { method: 'POST', body: formData }, token);
  },
};
