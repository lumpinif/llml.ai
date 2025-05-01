import type { Guests, Plans, Profiles } from '@llml/supabase/types';
import useSWR from 'swr';

// Define the shape of the usage data based on getUserUsages return type
export interface Usage {
  plan: Plans;
  daily_message_count?: number;
  daily_message_reset?: string;
  daily_pro_model_message_count?: number;
  daily_pro_model_reset?: string;
  monthly_llml_read_count?: number;
  monthly_llml_links_count?: number;
  monthly_llml_rest?: string;
  total_message_count?: number;
  total_pro_model_message_count?: number;
  total_read_count?: number;
  total_links_count?: number;
}

type UseUsageParams =
  | { userId: Profiles['id']; guestId?: undefined }
  | { userId?: undefined; guestId: Guests['id'] };

interface UseUsageResult {
  usage: Usage | undefined;
  isLoading: boolean;
  error: Error | null;
  mutate: () => void;
}

async function fetchUsage(_: string, params: UseUsageParams): Promise<Usage> {
  const { userId, guestId } = params;
  if (!userId && !guestId) {
    return Promise.reject(new Error('userId or guestId is required'));
  }
  // Use a local API route for usage fetching
  const url = userId
    ? `/api/usage?user_id=${encodeURIComponent(userId)}`
    : `/api/usage?guest_id=${encodeURIComponent(guestId as string)}`;

  return fetch(url).then(async (res) => {
    if (!res.ok) throw new Error('Failed to fetch usage');
    return res.json();
  });
}

export function useUsage(params: UseUsageParams): UseUsageResult {
  const shouldFetch = !!params.userId || !!params.guestId;

  const { data, mutate, error, isLoading } = useSWR(
    shouldFetch ? ['usage', params] : null,
    ([, p]) => fetchUsage('usage', p),
  );

  return {
    usage: data,
    mutate,
    isLoading,
    error,
  };
}
