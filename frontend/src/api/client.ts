import type {
  AdminStats,
  ApiErrorBody,
  Booking,
  BookingPayload,
  BookingStatus,
  ContactMessage,
  ContactPayload,
  Destination,
  FeedbackPayload,
  Food,
  ItineraryDay,
} from '../types';

// Dev (Vite 5173): proxy /api -> backend 3000 trong vite.config.ts.
// Production: backend phục vụ luôn bản build ở cùng cổng 3000.
// Nên API_BASE luôn là '' (same-origin) — không hard-code host nữa.
export const API_BASE = '';

export class ApiError extends Error {
  readonly status: number;
  readonly errors: string[];

  constructor(status: number, errors: string[]) {
    super(errors.join(' • ') || `HTTP ${status}`);
    this.status = status;
    this.errors = errors;
  }
}

async function parseError(res: Response): Promise<ApiError> {
  let body: ApiErrorBody = {};
  try {
    body = (await res.json()) as ApiErrorBody;
  } catch {
    body = {};
  }
  const errors = body.errors && body.errors.length > 0 ? body.errors : [body.error || `Lỗi HTTP ${res.status}`];
  return new ApiError(res.status, errors);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API_BASE + path, init);
  } catch {
    throw new ApiError(0, ['Không kết nối được máy chủ. Hãy chạy backend ở thư mục backend/ rồi thử lại.']);
  }
  if (!res.ok) throw await parseError(res);
  return (await res.json()) as T;
}

const json = (data: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});

export interface DestinationListResponse {
  count: number;
  data: Destination[];
}

export const fetchDestinations = (q = '', region = ''): Promise<DestinationListResponse> => {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (region) params.set('region', region);
  const qs = params.toString();
  return request<DestinationListResponse>(`/api/destinations${qs ? `?${qs}` : ''}`);
};

export const fetchDestination = (id: string): Promise<Destination> =>
  request<Destination>(`/api/destinations/${encodeURIComponent(id)}`);

export const fetchAllDestinations = async (): Promise<Destination[]> =>
  (await fetchDestinations()).data;

export const fetchRegions = async (): Promise<string[]> =>
  (await request<{ data: string[] }>('/api/regions')).data;

export const fetchFoods = async (): Promise<Food[]> =>
  (await request<{ data: Food[] }>('/api/foods')).data;

export const fetchItineraries = async (): Promise<ItineraryDay[]> =>
  (await request<{ data: ItineraryDay[] }>('/api/itineraries')).data;

export const createBooking = (payload: BookingPayload): Promise<{ ok: true; message: string; booking: Booking }> =>
  request('/api/bookings', json(payload));

export const createMessage = (payload: ContactPayload): Promise<{ ok: true; message: string; contact: ContactMessage }> =>
  request('/api/messages', json(payload));

export const createFeedback = (
  payload: FeedbackPayload,
): Promise<{ ok: true; message: string; contact: ContactMessage }> =>
  request('/api/feedback', json(payload));

// ---------- Admin ----------
const TOKEN_KEY = 'nghean_admin_token';

export const getAdminToken = (): string => localStorage.getItem(TOKEN_KEY) ?? '';
export const setAdminToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token);
export const clearAdminToken = (): void => localStorage.removeItem(TOKEN_KEY);

async function adminRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAdminToken();
  const res = await fetch(API_BASE + path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });
  if (res.status === 401) {
    clearAdminToken();
    throw new ApiError(401, ['Hết phiên đăng nhập']);
  }
  if (!res.ok) throw await parseError(res);
  return (await res.json()) as T;
}

export const adminLogin = (username: string, password: string): Promise<{ ok: true; token: string }> =>
  request('/api/admin/login', json({ username, password }));

export const fetchAdminStats = (): Promise<AdminStats> => adminRequest<AdminStats>('/api/admin/stats');

export const fetchAdminBookings = async (): Promise<Booking[]> =>
  (await adminRequest<{ data: Booking[] }>('/api/admin/bookings')).data;

export const fetchAdminMessages = async (): Promise<ContactMessage[]> =>
  (await adminRequest<{ data: ContactMessage[] }>('/api/admin/messages')).data;

export const fetchAdminFeedback = async (): Promise<ContactMessage[]> =>
  (await adminRequest<{ data: ContactMessage[] }>('/api/admin/feedback')).data;

export const deleteAdminFeedback = (id: string): Promise<{ ok: true }> =>
  adminRequest(`/api/admin/feedback/${encodeURIComponent(id)}`, { method: 'DELETE' });

export const updateBookingStatus = (id: string, status: BookingStatus): Promise<Booking> =>
  adminRequest<Booking>(`/api/admin/bookings/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });

export const deleteBooking = (id: string): Promise<{ ok: true }> =>
  adminRequest(`/api/admin/bookings/${encodeURIComponent(id)}`, { method: 'DELETE' });

export const deleteAdminMessage = (id: string): Promise<{ ok: true }> =>
  adminRequest(`/api/admin/messages/${encodeURIComponent(id)}`, { method: 'DELETE' });
