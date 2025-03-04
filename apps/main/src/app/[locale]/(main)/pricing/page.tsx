import { Faq } from '@/components/faq';
import { PricingFooter } from '@/components/footer';
import { Pricing } from '@/components/pricing';
import { supabaseServerClient } from '@llml/supabase/server';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';

export default async function PricingPage() {
  const supabase = await supabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: userSubscription, error } = await supabase
    .from('subscriptions')
    .select('*, prices(*, products(*))')
    .eq('user_id', user?.id ?? '')
    .in('status', ['trialing', 'active'])
    .maybeSingle();

  if (error) {
    console.log(error);
  }

  const { data: products } = await supabase
    .from('products')
    .select('*, prices(*)')
    .eq('active', true)
    .eq('prices.active', true)
    .order('metadata->index')
    .order('unit_amount', { referencedTable: 'prices' });

  return (
    <ScrollArea className="mr-1 mb-1">
      <Pricing
        user={user}
        products={products ?? []}
        subscription={userSubscription}
      />
      <Faq />
      <PricingFooter />
    </ScrollArea>
  );
}
