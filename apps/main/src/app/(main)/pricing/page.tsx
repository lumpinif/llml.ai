import { Faq } from '@/components/faq';
import { PricingFooter } from '@/components/footer';
import { Pricing } from '@/components/pricing';
import { getUserCached } from '@llml/supabase/queries';
import { supabaseServerClient } from '@llml/supabase/server';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';
import { Suspense } from 'react';

async function getUserSubAndProducts(user_id: string) {
  const supabase = await supabaseServerClient();

  // Run both queries in parallel for better performance
  const [subscriptionResult, productsResult] = await Promise.all([
    supabase
      .from('subscriptions')
      .select('*, prices(*, products(*))')
      .eq('user_id', user_id ?? '')
      .in('status', ['trialing', 'active'])
      .maybeSingle(),

    supabase
      .from('products')
      .select('*, prices(*)')
      .eq('active', true)
      .eq('prices.active', true)
      .order('metadata->index')
      .order('unit_amount', { referencedTable: 'prices' }),
  ]);

  return {
    userSubscription: subscriptionResult.data,
    subscriptionError: subscriptionResult.error,
    products: productsResult.data || [],
    productsError: productsResult.error,
  };
}

export default async function PricingPage() {
  const {
    data: { user },
  } = await getUserCached();
  const {
    userSubscription: userSubscriptionWithPriceAndProduct,
    subscriptionError,
    products,
    productsError,
  } = await getUserSubAndProducts(user?.id ?? '');

  if (subscriptionError) {
    console.log('Subscription error:', subscriptionError);
  }

  if (productsError) {
    console.log('Products error:', productsError);
  }

  return (
    <ScrollArea className="mr-1 mb-1">
      <Suspense fallback={<div>Loading...</div>}>
        <Pricing
          user={user}
          products={products}
          subscription={userSubscriptionWithPriceAndProduct}
        />
      </Suspense>
      <Faq />
      <PricingFooter />
    </ScrollArea>
  );
}
