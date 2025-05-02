import {
  CHAT_CONFIG,
  DAILY_MESSAGE_LIMIT,
  DAILY_PRO_MODEL_MESSAGE_LIMIT,
  MONTHLY_LLML_LINKS_LIMIT,
  MONTHLY_LLML_READ_LIMIT,
} from '@/config';
import type { Usages } from '@llml/supabase/queries';

// Returns an array of { field, remaining, message } objects for fields at or below the alert threshold
export function getUsageFieldsAtAlertThreshold(usage: Usages | undefined): {
  field: string;
  remaining: number;
  message: string;
  action?: 'login' | 'upgrade';
}[] {
  if (!usage) return [];

  const { REMAINING_QUERY_ALERT_THRESHOLD } = CHAT_CONFIG;
  const {
    plan,
    daily_message_count,
    daily_pro_model_message_count,
    monthly_llml_links_count,
    monthly_llml_read_count,
  } = usage;

  const result: {
    field: string;
    remaining: number;
    message: string;
    action?: 'login' | 'upgrade';
  }[] = [];

  // Daily message
  const messageLimit = DAILY_MESSAGE_LIMIT[plan] ?? 0;
  const remainingMessage = messageLimit - (daily_message_count ?? 0);
  if (remainingMessage <= REMAINING_QUERY_ALERT_THRESHOLD) {
    result.push({
      field: 'daily_message_count',
      remaining: remainingMessage,
      message:
        remainingMessage === 0
          ? plan === 'guest'
            ? 'Log in to continue with higher limits'
            : 'Upgrade your plan to get more'
          : `You have ${remainingMessage} regular messages remaining for today.`,
      action:
        remainingMessage === 0
          ? plan === 'guest'
            ? 'login'
            : 'upgrade'
          : undefined,
    });
  }

  // Pro model (skip for free/guest)
  if (plan !== 'free' && plan !== 'guest') {
    const proLimit = DAILY_PRO_MODEL_MESSAGE_LIMIT[plan] ?? 0;
    const remainingPro = proLimit - (daily_pro_model_message_count ?? 0);
    if (remainingPro <= REMAINING_QUERY_ALERT_THRESHOLD) {
      result.push({
        field: 'daily_pro_model_message_count',
        remaining: remainingPro,
        message:
          remainingPro === 0
            ? 'Upgrade your plan to get more'
            : `You have ${remainingPro} pro model messages remaining for today.`,
        action:
          remainingPro === 0
            ? plan === 'hobby'
              ? 'upgrade'
              : undefined
            : undefined,
      });
    }
  }

  // Monthly links
  const linksLimit = MONTHLY_LLML_LINKS_LIMIT[plan] ?? 0;
  const remainingLinks = linksLimit - (monthly_llml_links_count ?? 0);
  if (remainingLinks <= REMAINING_QUERY_ALERT_THRESHOLD) {
    result.push({
      field: 'monthly_llml_links_count',
      remaining: remainingLinks,
      message:
        remainingLinks === 0
          ? plan === 'guest'
            ? 'Log in to continue with higher limits'
            : 'Upgrade your plan to get more'
          : `You have ${remainingLinks} link reads remaining for this month.`,
      action:
        remainingLinks === 0
          ? plan === 'guest'
            ? 'login'
            : 'upgrade'
          : undefined,
    });
  }

  // Monthly reads
  const readsLimit = MONTHLY_LLML_READ_LIMIT[plan] ?? 0;
  const remainingReads = readsLimit - (monthly_llml_read_count ?? 0);
  if (remainingReads <= REMAINING_QUERY_ALERT_THRESHOLD) {
    result.push({
      field: 'monthly_llml_read_count',
      remaining: remainingReads,
      message:
        remainingReads === 0
          ? plan === 'guest'
            ? 'Log in to continue with higher limits'
            : 'Upgrade your plan to get more'
          : `You have ${remainingReads} document reads remaining for this month.`,
      action:
        remainingReads === 0
          ? plan === 'guest'
            ? 'login'
            : 'upgrade'
          : undefined,
    });
  }

  return result;
}
