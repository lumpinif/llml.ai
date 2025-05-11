'use server';

import { rateLimit } from '@/lib/limiters/rate.limiter';
import {
  type SendFeedbackProps,
  sendFeedback as submitFeedback,
} from '@llml/supabase/mutations';
import { getUserCached } from '@llml/supabase/queries';
import { unstable_noStore as noStore } from 'next/cache';

export async function sendFeedback({
  type,
  message,
  guestId,
}: SendFeedbackProps) {
  noStore();

  try {
    const {
      data: { user },
    } = await getUserCached();

    if (!user?.id && !guestId) {
      throw new Error('User ID or guest ID is required');
    }

    await rateLimit({
      actionType: 'sendFeedback',
      /* automatically fallback to ip if user is not authenticated */
      identifier: user?.id ?? guestId ?? '',
    });

    try {
      if (user?.id) {
        await submitFeedback({
          type,
          message,
          userId: user.id,
        });
      } else if (guestId) {
        await submitFeedback({
          type,
          message,
          guestId,
        });
      }

      return {
        success: true,
      };
    } catch (submitError) {
      throw new Error(
        submitError instanceof Error
          ? submitError.message
          : String(submitError),
      );
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
