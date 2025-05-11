import { isUsageLimitError } from '@/lib/errors';
import {
  checkLLMLUsage,
  checkModelUsage,
  checkProModelUsage,
} from '@/lib/limiters/usage.limiter';
import type { Guests, Profiles, Usages } from '@llml/supabase/types';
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
  const isGuest = !!params.guestId && !params.userId;

  const usageKey = () => {
    if (params.userId && !isGuest) {
      return ['api/usage', 'user_id', params.userId];
    } else if (isGuest) {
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
      if (isGuest) {
        await checkModelUsage({
          isGuest,
          guest_id: params.guestId,
          logPrefix: 'useUsage.resetModelUsage',
        });
      } else if (params.userId && !isGuest) {
        await checkModelUsage({
          isGuest: false,
          user_id: params.userId,
          logPrefix: 'useUsage.resetModelUsage',
        });

        // reset pro model usage - if user plan is not free or guest
        if (data.plan !== 'free' && data.plan !== 'guest') {
          await checkProModelUsage({
            isGuest: false,
            user_id: params.userId,
            logPrefix: 'useUsage.resetModelUsage',
          });
        }
      }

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
  }, [data, mutate, isGuest, params]);

  const resetLLMLUsage = useCallback(async () => {
    if (!data) return;

    // If already resetting or within cooldown period, don't proceed
    if (isResetting.current) {
      return;
    }

    // Set throttle flag
    isResetting.current = true;

    try {
      if (isGuest) {
        /* reset llml read */
        await checkLLMLUsage({
          isGuest,
          llmlType: 'llml-read',
          guest_id: params.guestId,
          logPrefix: 'useUsage.resetLLMLUsage',
        });
        /* reset llml links */
        await checkLLMLUsage({
          isGuest,
          llmlType: 'llml-links',
          guest_id: params.guestId,
          logPrefix: 'useUsage.resetLLMLUsage',
        });
      } else if (params.userId && !isGuest) {
        /* reset llml read */
        await checkLLMLUsage({
          isGuest,
          llmlType: 'llml-read',
          user_id: params.userId,
          logPrefix: 'useUsage.resetLLMLUsage',
        });
        /* reset llml links */
        await checkLLMLUsage({
          isGuest,
          llmlType: 'llml-links',
          user_id: params.userId,
          logPrefix: 'useUsage.resetLLMLUsage',
        });
      }

      mutate();
    } catch (error) {
      // ignore on usage limit error
      if (error instanceof Error && isUsageLimitError(error)) {
        return;
      }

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
  }, [data, mutate, isGuest, params]);

  //TODO: ADD OPTIMISTIC UPDATES MUTATE AND IMPLEMENT IT IN CHAT AS WELL AS PREFERENCES DIALOG

  return {
    usage: data,
    mutate,
    isLoading,
    error,
    resetLLMLUsage,
    resetModelUsage,
  };
}
