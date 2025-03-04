'use server';

import { syncSubscriptionData } from '@llml/supabase/admin';
import { supabaseServerClient } from '@llml/supabase/server';

export async function triggerStripeSyncForUser({
  user_id,
}: { user_id: string }) {
  if (!user_id) return;
  const supabase = await supabaseServerClient();

  // Get the most recent active subscription data
  const { data: subscriptions, error: subscriptionError } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user_id)
    .in('status', ['trialing', 'active'])
    .order('created', { ascending: false })
    .limit(1);

  if (subscriptionError) {
    console.error('Error fetching subscription:', subscriptionError);
    throw subscriptionError;
  }

  if (!subscriptions[0]?.id || !subscriptions || subscriptions.length === 0) {
    throw new Error('No active subscription found');
  }

  // Use the most recent active subscription
  return await syncSubscriptionData({
    user_id,
    subscriptionId: subscriptions[0].id,
  });
}
