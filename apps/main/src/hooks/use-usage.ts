import { resetDailyMessage } from '@llml/supabase/mutations';
import type { Usages } from '@llml/supabase/queries';
import type { Guests, Profiles } from '@llml/supabase/types';
import { useCallback, useRef } from 'react';
import useSWR from 'swr';

type UseUsageParams =
  | { userId: Profiles['id']; guestId?: undefined }
  | { userId?: undefined; guestId: Guests['id'] };

async function fetchUsage(key: string[]): Promise<Usages> {
  const [path, type, id] = key;
  const searchParams = new URLSearchParams();

  if (!type || !id) {
    return Promise.reject(new Error('userId or guestId is required'));
  }

  if (type === 'user_id') {
    searchParams.append('user_id', id);
  } else if (type === 'guest_id') {
    searchParams.append('guest_id', id);
  }

  const url = `/${path}?${searchParams.toString()}`;

  return fetch(url).then(async (res) => {
    if (!res.ok) throw new Error('Failed to fetch usage');
    return res.json();
  });
}

export function useUsage(params: UseUsageParams) {
  const shouldFetch = !!params.userId || !!params.guestId;

  const usageKey = () => {
    if (params.userId) {
      return ['api/usage', 'user_id', params.userId];
    } else if (params.guestId) {
      return ['api/usage', 'guest_id', params.guestId];
    }
  };

  const { data, mutate, error, isLoading } = useSWR<Usages>(
    usageKey(),
    shouldFetch ? fetchUsage : null,
    {
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
    },
  );

  // Throttle state
  const isResetting = useRef(false);
  const resetTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const resetModelUsage = useCallback(async () => {
    if (!data) return;

    // If already resetting or within cooldown period, don't proceed
    if (isResetting.current) {
      return;
    }

    // Set throttle flag
    isResetting.current = true;

    try {
      // Reset both counters
      await resetDailyMessage({
        daily_message_reset: data.daily_message_reset,
        daily_pro_model_reset: data.daily_pro_model_reset,
        table: params.userId ? 'profiles' : 'guests',
        userId: params.userId,
        guestId: params.guestId,
        logPrefix: 'useUsage.resetUsage',
      });
      mutate();
    } catch (error) {
      console.error('❌ Failed to reset usage:', error);
      // Check if it's a rate limit error
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        // Here you would typically show a toast or notification to the user
        // For example: toast.error(error.message);
      }
    } finally {
      // Clear any existing timeout
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
      }

      // Set cooldown period (5 seconds)
      resetTimeoutRef.current = setTimeout(() => {
        isResetting.current = false;
        resetTimeoutRef.current = null;
      }, 5000);
    }
  }, [data, mutate, params]);

  //TODO: ADD OPTIMISTIC UPDATES MUTATE AND IMPLEMENT IT IN CHAT AS WELL AS PREFERENCES DIALOG

  return {
    usage: data,
    mutate,
    isLoading,
    error,
    resetModelUsage,
  };
}
