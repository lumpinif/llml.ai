'use server';

import { logger } from '@llml/logger';
import { supabaseServerClient } from '@llml/supabase/server';
import { supabaseAdmin } from '../clients/admin';
import type {
  Guests,
  Plans,
  Profiles,
  TablesUpdate,
  TypedSupabaseClient,
} from '../types';

export async function updateUserProfile(
  userId: string,
  data: TablesUpdate<'profiles'>,
) {
  const supabase = await supabaseServerClient();

  try {
    const result = await supabase
      .from('profiles')
      .update(data)
      .eq('id', userId);

    return result;
  } catch (error) {
    logger.error(error);

    throw error;
  }
}

/**
 * Determines if the current date is a new day or month compared to a previous date
 * @param lastResetDate - The previous reset date to compare against
 * @returns Object containing isNewDay and isNewMonth flags
 */
export async function getTimeResetStatus(
  lastResetDate: string | null | undefined,
): Promise<{
  isNewDay: boolean;
  isNewMonth: boolean;
}> {
  const now = new Date();

  // If no previous reset date, both are considered new periods
  if (!lastResetDate) {
    return { isNewDay: true, isNewMonth: true };
  }

  const lastReset = new Date(lastResetDate);

  const isNewDay =
    now.getUTCFullYear() !== lastReset.getUTCFullYear() ||
    now.getUTCMonth() !== lastReset.getUTCMonth() ||
    now.getUTCDate() !== lastReset.getUTCDate();

  const isNewMonth =
    now.getUTCFullYear() !== lastReset.getUTCFullYear() ||
    now.getUTCMonth() !== lastReset.getUTCMonth();

  return { isNewDay, isNewMonth };
}

interface ColumnsToReset {
  daily_message_count?:
    | Profiles['daily_message_count']
    | Guests['daily_message_count'];
  daily_pro_model_message_count?:
    | Profiles['daily_pro_model_message_count']
    | Guests['daily_pro_model_message_count'];
  daily_message_reset?:
    | Profiles['daily_message_reset']
    | Guests['daily_message_reset'];
  daily_pro_model_reset?:
    | Profiles['daily_pro_model_reset']
    | Guests['daily_pro_model_reset'];
  monthly_llml_links_count?:
    | Profiles['monthly_llml_links_count']
    | Guests['monthly_llml_links_count'];
  monthly_llml_read_count?:
    | Profiles['monthly_llml_read_count']
    | Guests['monthly_llml_read_count'];
  monthly_llml_reset?:
    | Profiles['monthly_llml_reset']
    | Guests['monthly_llml_reset'];
}

interface ResetBasic {
  plan?: Plans;
  isNewDay?: boolean;
  isNewMonth?: boolean;
  logPrefix?: string;
  supabaseClient?: TypedSupabaseClient;
  table: 'profiles' | 'guests';
  userId?: string;
  guestId?: string;
  id?: string;
}

/**
 * Type definition for reset daily message flags.
 * This is a discriminated union that enforces one of the following patterns:
 * 1. Explicit isNewDay as boolean (must be true or false) - no reset timestamps allowed
 * 2. No isNewDay provided - must include at least one reset timestamp
 * 3. Both reset timestamps provided - no isProModel flag allowed
 *
 * This ensures proper type safety when determining if a reset is needed.
 */
type resetDailyMessageFlags =
  | {
      // Pattern 1: Explicit boolean flag, no timestamps
      isNewDay: boolean;
      daily_message_reset?: undefined;
      daily_pro_model_reset?: undefined;
    }
  | {
      // Pattern 1b: isNewDay flag, with isProModel=true and plan is required
      isNewDay: boolean;
      isProModel: true;
      plan: Plans;
      daily_message_reset?: undefined;
      daily_pro_model_reset?: undefined;
    }
  | {
      // Pattern 2a: No flag, only basic model timestamp
      isNewDay?: undefined;
      isProModel: false;
      daily_message_reset: string | null;
      daily_pro_model_reset?: undefined;
    }
  | {
      // Pattern 2b: No flag, only pro model timestamp, plan is required
      plan: Plans;
      isNewDay?: undefined;
      isProModel: true;
      daily_message_reset?: undefined;
      daily_pro_model_reset: string | null;
    }
  | {
      // Pattern 2c: No flag, both timestamps provided, no isProModel flag allowed
      isNewDay?: undefined;
      isProModel?: undefined;
      daily_message_reset: string | null;
      daily_pro_model_reset: string | null;
    };

/**
 * Combined type for all reset daily message parameters.
 * Either isNewDay must be provided as a boolean,
 * or one of daily_message_reset or daily_pro_model_reset must be provided.
 */
type ResetDailyMessage = ResetBasic &
  resetDailyMessageFlags & {
    isProModel?: boolean;
  };

/**
 * !! NEVER USE THIS FUNCTION DIRECTLY ON CLIENT !!
 * Use checkDailyMessageUsage instead
 *
 * Resets the daily message count for a user or guest.
 * This function can be called in five ways:
 * 1a. With isNewDay=true to force a reset regardless of timestamps
 * 1b. With isNewDay=true, isProModel=true, and plan to reset only pro model counters
 * 2. With daily_message_reset and isProModel=false to check if basic model counts should be reset
 * 3. With daily_pro_model_reset, isProModel=true, and plan to check if pro model counts should be reset
 * 4. With both daily_message_reset and daily_pro_model_reset to check each counter independently
 *
 * IMPORTANT: You must provide EITHER:
 * - An explicit isNewDay boolean flag, OR
 * - At least one of daily_message_reset or daily_pro_model_reset timestamps
 *
 * The function determines if a reset is needed as follows:
 * - Case 1a/1b: Uses the provided isNewDay flag directly
 * - Case 2/3: Checks if the current date differs from the provided timestamp
 * - Case 4: Checks each timestamp independently and only resets counters that need it
 *
 * Reset behavior:
 * - If isProModel=true: Resets only pro model counters (requires plan != 'free')
 * - If isProModel=false: Resets only basic model counters
 * - If isProModel is undefined and isNewDay is provided: Resets both counter types
 * - If both timestamps are provided: Each counter is checked and reset independently
 * - For single timestamp cases: isProModel must be explicitly defined
 *
 * Pro model counters are only reset if plan is not 'free', as free users don't have access to pro models.
 *
 * @param params The parameters for the reset operation
 * @returns Promise<void> A promise that resolves when the reset operation is complete
 */
export async function resetDailyMessage({
  plan,
  isNewDay: isNewDayProp,
  logPrefix,
  id: idProp,
  table,
  guestId,
  userId,
  isProModel,
  supabaseClient,
  daily_message_reset,
  daily_pro_model_reset,
}: ResetDailyMessage): Promise<void> {
  try {
    const isGuest = table === 'guests';
    const supabase =
      supabaseClient ??
      (isGuest ? supabaseAdmin : await supabaseServerClient());

    // Check if pro model reset is allowed
    const canResetProModel = plan !== 'free';

    // Case 1: Handle explicit isNewDay flag
    if (typeof isNewDayProp === 'boolean') {
      if (!isNewDayProp) {
        return; // Early return if explicitly set to false
      }
    }
    // Case 2: Both timestamps provided - calculate separate resets for each
    else if (daily_message_reset && daily_pro_model_reset) {
      const { isNewDay: shouldResetBasic } =
        await getTimeResetStatus(daily_message_reset);
      const { isNewDay: shouldResetPro } = await getTimeResetStatus(
        daily_pro_model_reset,
      );

      // If neither needs reset, return early
      if (!shouldResetBasic && (!shouldResetPro || !canResetProModel)) {
        return;
      }

      // Create custom update object based on individual reset needs
      const now = new Date();
      const id = idProp ?? guestId ?? userId;

      if (!id) {
        throw new Error('User ID or guest ID is required');
      }

      const columnsToUpdate: ColumnsToReset = {};

      if (shouldResetBasic) {
        columnsToUpdate.daily_message_count = 0;
        columnsToUpdate.daily_message_reset = now.toISOString();
      }

      if (shouldResetPro && canResetProModel) {
        columnsToUpdate.daily_pro_model_message_count = 0;
        columnsToUpdate.daily_pro_model_reset = now.toISOString();
      }

      // If no columns to update, return early
      if (Object.keys(columnsToUpdate).length === 0) {
        return;
      }

      // Execute the update
      const { error: resetError } = await supabase
        .from(table)
        .update(columnsToUpdate)
        .eq('id', id);

      if (resetError) {
        throw new Error(
          `[${logPrefix ?? 'resetDailyMessage'}] Failed to reset daily count: ${resetError.message}`,
        );
      }

      return;
    }
    // Case 3: Single timestamp provided
    else {
      // Get the timestamp to check (either one will be provided per type definition)
      const lastResetDate = daily_message_reset ?? daily_pro_model_reset;

      if (!lastResetDate) {
        throw new Error(
          'Invalid parameters: Either isNewDay or at least one reset timestamp must be provided',
        );
      }

      const { isNewDay } = await getTimeResetStatus(lastResetDate);
      if (!isNewDay) {
        return; // No reset needed
      }

      // For single timestamp case, isProModel must be explicitly defined
      if (isProModel === undefined) {
        throw new Error(
          'isProModel must be explicitly defined when using a single timestamp',
        );
      }
    }

    // If trying to reset pro model but plan is free, return early
    if (isProModel === true && !canResetProModel) {
      return;
    }

    // Standard reset logic for Case 1 and Case 3
    const now = new Date();
    const id = idProp ?? guestId ?? userId;

    if (!id) {
      throw new Error('User ID or guest ID is required');
    }

    const columnsToUpdate =
      isProModel === true && canResetProModel
        ? {
            daily_pro_model_message_count: 0,
            daily_pro_model_reset: now.toISOString(),
          }
        : {
            daily_message_count: 0,
            daily_message_reset: now.toISOString(),
          };

    const { error: resetError } = await supabase
      .from(table)
      .update(columnsToUpdate)
      .eq('id', id);

    if (resetError) {
      throw new Error(
        `[${logPrefix ?? 'resetDailyMessage'}] Failed to reset daily count: ${resetError.message}`,
      );
    }
  } catch (error) {
    logger.error(error);
    throw error;
  }
}

type resetMonthlyLLMLFlags =
  | {
      // Pattern 1: Explicit boolean flag, no timestamps
      isNewMonth: boolean;
      monthly_llml_reset?: undefined;
    }
  | {
      // Pattern 2a: No flag, only timestamp
      isNewMonth?: undefined;
      monthly_llml_reset: string | null;
    };

type ResetLLMLUsage = ResetBasic &
  resetMonthlyLLMLFlags & {
    plan?: Plans;
    llmlType: 'llml-links' | 'llml-read' | 'all';
  };

/**
 * !! NEVER USE THIS FUNCTION DIRECTLY ON CLIENT !!
 * Use checkLLMLUsage instead
 *
 * */
export async function resetLLMLUsage({
  isNewMonth: isNewMonthProp,
  monthly_llml_reset,
  llmlType,
  table,
  logPrefix,
  guestId,
  userId,
  supabaseClient,
  id: idProp,
}: ResetLLMLUsage) {
  try {
    const isGuest = table === 'guests';
    const id = idProp ?? guestId ?? userId;

    if (!id) {
      throw new Error('User ID or guest ID is required');
    }

    const supabase =
      supabaseClient ??
      (isGuest ? supabaseAdmin : await supabaseServerClient());

    const llmlAll = llmlType === 'all';
    const llmlRead = llmlType === 'llml-read';
    const llmlLinks = llmlType === 'llml-links';

    if (!llmlRead && !llmlLinks && !llmlAll) {
      throw new Error(`[${logPrefix}] Invalid LLML action type: ${llmlType}`);
    }

    // Case 1: Handle explicit isNewMonth flag
    if (typeof isNewMonthProp === 'boolean') {
      if (!isNewMonthProp) {
        return; // Early return if explicitly set to false
      }
    }
    // Case 2: Single timestamp provided
    else {
      // Get the timestamp to check
      if (!monthly_llml_reset) {
        throw new Error(
          'Invalid parameters: Either isNewMonth or reset timestamp must be provided',
        );
      }

      const { isNewMonth } = await getTimeResetStatus(monthly_llml_reset);
      if (!isNewMonth) {
        return; // No reset needed
      }
    }

    // Standard reset logic
    const now = new Date();

    const columnsToUpdate = llmlAll
      ? {
          monthly_llml_read_count: 0,
          monthly_llml_links_count: 0,
          monthly_llml_reset: now.toISOString(),
        }
      : llmlRead
        ? {
            monthly_llml_read_count: 0,
            monthly_llml_reset: now.toISOString(),
          }
        : {
            monthly_llml_links_count: 0,
            monthly_llml_reset: now.toISOString(),
          };

    const { error: resetError } = await supabase
      .from(table)
      .update(columnsToUpdate)
      .eq('id', id);

    if (resetError) {
      throw new Error(
        `[${logPrefix ?? 'resetLLMLUsage'}] Failed to reset monthly count: ${resetError.message}`,
      );
    }
  } catch (error) {
    logger.error(error);
    throw error;
  }
}

interface FeedBackBase {
  type: string;
  userId?: string;
  guestId?: string;
  message: string;
  logPrefix?: string;
  supabaseClient?: TypedSupabaseClient;
}

interface GuestFeedback extends FeedBackBase {
  guestId: string;
  userId?: undefined;
}

interface AuthUserFeedback extends FeedBackBase {
  userId: string;
  guestId?: undefined;
}

export type SendFeedbackProps = GuestFeedback | AuthUserFeedback;

export async function sendFeedback({
  type,
  message,
  logPrefix,
  guestId,
  userId,
  supabaseClient,
}: SendFeedbackProps) {
  try {
    const id = guestId ?? userId;
    const isGuest = !!guestId && !userId;

    if (!id) {
      throw new Error('User ID or guest ID is required');
    }

    const supabase =
      supabaseClient ??
      (isGuest ? supabaseAdmin : await supabaseServerClient());

    const { error: feedbackError } = await supabase.from('feedbacks').insert({
      type,
      message,
      user_id: userId,
      guest_id: guestId,
    });

    if (feedbackError) {
      throw new Error(
        `[${logPrefix ?? 'sendFeedback'}] Failed to send feedback: ${feedbackError.message}`,
      );
    }
  } catch (error) {
    logger.error(error);
    throw error;
  }
}
