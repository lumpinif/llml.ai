import { Faq } from '@/components/faq';
import { PricingFooter } from '@/components/footer';
import { Pricing } from '@/components/pricing';
import { getSubProducts } from '@llml/supabase/admin';
import { getUserProfileWithActiveSub } from '@llml/supabase/queries';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';
import { Suspense } from 'react';

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ priceId?: string }>;
}) {
  const resolvedSearchParams = await searchParams;

  // Use Promise.all to fetch user profile and products concurrently
  const [userProfileResult, productsResult] = await Promise.all([
    getUserProfileWithActiveSub(),
    getSubProducts(),
  ]);

  const { userProfileWithActiveSub, error: userProfileWithActiveSubError } =
    userProfileResult;
  if (userProfileWithActiveSubError) {
    console.log(
      '[ERROR]: User profile with active subscription:',
      userProfileWithActiveSubError,
    );
  }

  const { data: products, error: getProductsError } = productsResult;
  if (getProductsError) {
    console.log('Products error:', getProductsError);
  }

  return (
    <ScrollArea className="mr-1 mb-1">
      <Suspense fallback={<div>Loading...</div>}>
        <Pricing
          products={products}
          autoCheckoutPriceId={resolvedSearchParams.priceId}
          userProfileWithActiveSub={userProfileWithActiveSub}
        />
      </Suspense>
      <Faq />
      <PricingFooter />
    </ScrollArea>
  );
}
