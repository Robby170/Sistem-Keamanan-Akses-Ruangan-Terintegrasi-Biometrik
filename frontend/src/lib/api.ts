const API_BASE = '/api';

export interface User {
  id: string;
  nip: string;
  name: string;
  role: 'MAHASISWA' | 'KARYAWAN' | 'ADMIN';
  department: string | null;
}

export interface AccessLog {
  id: string;
  userId: string | null;
  status: 'GRANTED' | 'DENIED';
  confidence: number | null;
  snapshotUrl: string | null;
  deviceId: string | null;
  roomName: string | null;
  timestamp: string;
  user: User | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DailyStats {
  totalToday: number;
  grantedToday: number;
  deniedToday: number;
  successRate: number;
  recentLogs: AccessLog[];
}

export const fetcher = async <T>(url: string): Promise<T> => {
  const res = await fetch(`${API_BASE}${url}`);

  if (!res.ok) {
    const error = new Error('Fetch error');
    throw error;
  }

  return res.json();
};

export const api = {
  getLogs: (params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): string => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.status) searchParams.set('status', params.status);
    const qs = searchParams.toString();
    return `/access/logs${qs ? `?${qs}` : ''}`;
  },

  getStats: (): string => '/access/stats',
};
