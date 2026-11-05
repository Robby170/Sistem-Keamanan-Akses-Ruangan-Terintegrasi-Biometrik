import useSWR from 'swr';
import {
  fetcher,
  api,
  type AccessLog,
  type DailyStats,
  type PaginatedResponse,
} from '@/lib/api';

export function useAccessLogs(params?: {
  page?: number;
  limit?: number;
  status?: string;
}) {
  const key = api.getLogs(params);

  const { data, error, isLoading, mutate } = useSWR<
    PaginatedResponse<AccessLog>
  >(key, fetcher, {
    refreshInterval: 5_000,
    revalidateOnFocus: true,
    dedupingInterval: 2_000,
  });

  return {
    logs: data?.data ?? [],
    meta: data?.meta,
    isLoading,
    isError: !!error,
    refresh: mutate,
  };
}

export function useDailyStats() {
  const { data, error, isLoading } = useSWR<DailyStats>(
    api.getStats(),
    fetcher,
    {
      refreshInterval: 10_000,
      revalidateOnFocus: true,
    },
  );

  return {
    stats: data,
    isLoading,
    isError: !!error,
  };
}
