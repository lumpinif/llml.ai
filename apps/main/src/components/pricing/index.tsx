'use client';
import { createCheckoutSession } from '@/actions/stripe/create-checkout';
import {
  DAILY_MESSAGE_LIMIT,
  DAILY_PRO_MODEL_MESSAGE_LIMIT,
  MONTHLY_LLML_LINKS_LIMIT,
  MONTHLY_LLML_READ_LIMIT,
  PLAN_LIMITS_PER_MIN,
} from '@/config';
import type {
  Prices,
  PricingPlanInterval,
  Products,
  UserProfileWithActiveSub,
} from '@llml/supabase/types';
import { getErrorRedirect } from '@llml/supabase/utils/helpers';
import { createStripePortal } from '@llml/supabase/utils/stripe/server';
import { toast } from '@llml/ui/components/toast';
import { Button } from '@llml/ui/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@llml/ui/components/ui/card';
import { Switch } from '@llml/ui/components/ui/switch';
import { TextMorph } from '@llml/ui/components/ui/text-morph';
import { cn } from '@llml/ui/lib/utils';
import NumberFlow from '@number-flow/react';
import { ArrowRight, BadgeInfo, Check } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState, useEffect, useCallback } from 'react';

const pricingOptions = [
  {
    name: 'Free',
    description: 'For individuals that want to try out',
    features: [
      'Free models usage',
      `URL Reading ${PLAN_LIMITS_PER_MIN.free} requests / min`,
      `Up to ${DAILY_MESSAGE_LIMIT.free * 30} AI messages per month (${DAILY_MESSAGE_LIMIT.free} / day)`,
      `Scraping and reading ${MONTHLY_LLML_READ_LIMIT.free} pages per month`,
      `Generating sitemaps for ${MONTHLY_LLML_LINKS_LIMIT.free} domains per month`,
    ],
    extraBenefits: '2-3x higher limits than not logged-in guest',
    info: [
      'Cached requests are not counted',
      'Only successful requests are counted',
    ],
  },
  {
    name: 'Hobby',
    description: 'For higher usage and advanced features',
    features: [
      'Pro models usage',
      `URL Reading ${PLAN_LIMITS_PER_MIN.hobby} requests / min`,
      `Up to ${DAILY_MESSAGE_LIMIT.hobby * 30} AI messages per month (${DAILY_MESSAGE_LIMIT.hobby} / day)`,
      `Scraping and reading ${MONTHLY_LLML_READ_LIMIT.hobby} pages per month`,
      `Generating sitemaps for ${MONTHLY_LLML_LINKS_LIMIT.hobby} domains per month`,
    ],
    extraBenefits: 'Everything in free plan, plus',
    info: [
      'Only successful requests are counted',
      `Pro models ${DAILY_PRO_MODEL_MESSAGE_LIMIT.hobby} messages / day`,
    ],
  },
  {
    name: 'Pro',
    description: 'For higher usage and advanced features',
    features: [
      'Pro models usage',
      `URL Reading ${PLAN_LIMITS_PER_MIN.pro} requests / min`,
      `Up to ${DAILY_MESSAGE_LIMIT.pro * 30} AI messages per month (${DAILY_MESSAGE_LIMIT.pro} / day)`,
      `Scraping and reading ${MONTHLY_LLML_READ_LIMIT.pro} pages per month`,
      `Generating sitemaps for ${MONTHLY_LLML_LINKS_LIMIT.pro} domains per month`,
    ],
    extraBenefits: 'Everything in hobby plan, plus',
    info: [
      'Only successful requests are counted',
      `Pro models ${DAILY_PRO_MODEL_MESSAGE_LIMIT.pro} messages / day`,
    ],
  },
];

interface ProductWithPrices extends Products {
  prices: Prices[];
}

interface PricingProps {
  products: ProductWithPrices[];
  autoCheckoutPriceId?: string;
  userProfileWithActiveSub?: UserProfileWithActiveSub | null;
}

export function Pricing({
  products,
  autoCheckoutPriceId,
  userProfileWithActiveSub,
}: PricingProps) {
  const router = useRouter();
  const user_profile = userProfileWithActiveSub;
  const userSub = userProfileWithActiveSub?.subscriptions?.[0];
  const userSubPrice = userSub?.prices;
  const userSubProduct = userSubPrice?.products;

  const [pricingPlanInterval, setPricingPlanInterval] =
    useState<PricingPlanInterval>('month');
  const [priceIdLoading, setPriceIdLoading] = useState<string | boolean>();
  const [isAutoProcessing, setIsAutoProcessing] = useState(false);
  const currentPath = usePathname();

  // Memoize the handleStripeCheckout function to prevent infinite loops
  const handleStripeCheckout = useCallback(
    async (prices: Prices) => {
      // If we're already processing a checkout, don't allow another one
      if (isAutoProcessing || priceIdLoading) return;

      setPriceIdLoading(prices.id);

      if (!user_profile) {
        setPriceIdLoading(undefined);
        window.location.href = getErrorRedirect(
          `/login?redirect_to=${encodeURIComponent(`/pricing?priceId=${prices.id}`)}`,
          'Authentication required',
          'Please login to continue with checkout.',
        );
        return;
      }

      if (userSub && prices.id === userSubPrice?.id) {
        const billingPortalUrl = await createStripePortal('/pricing');
        window.location.href = billingPortalUrl;
        return;
      }

      try {
        const result = await createCheckoutSession({
          priceId: prices.id,
          quantity: 1,
          return_url: currentPath,
        });

        if (result.url) {
          // Open Stripe checkout in a new tab
          window.location.href = result.url;
        } else if (result.error) {
          console.error('Error creating checkout session:', result.error);
          toast({
            status: 'error',
            title: result.error,
          });
        }
      } catch (error) {
        console.error(
          'Error creating checkout session:',
          error instanceof Error ? error.message : String(error),
        );

        toast({
          status: 'error',
          title: 'Error creating checkout session',
          description: 'An unexpected error occurred. Please try again.',
        });
      } finally {
        setPriceIdLoading(undefined);
        setIsAutoProcessing(false);
      }
    },
    [
      currentPath,
      isAutoProcessing,
      priceIdLoading,
      user_profile,
      userSub,
      userSubPrice?.id,
    ],
  );

  // Effect to handle auto-checkout when user returns from login
  useEffect(() => {
    const processAutoCheckout = async () => {
      if (
        user_profile &&
        autoCheckoutPriceId &&
        !priceIdLoading &&
        !userSubProduct &&
        !isAutoProcessing
      ) {
        // Find the price object that matches the autoCheckoutPriceId
        const priceToCheckout = products.flatMap((product) =>
          product.prices.filter((price) => price.id === autoCheckoutPriceId),
        )[0];

        if (priceToCheckout) {
          // Set isAutoProcessing to true to disable all buttons during auto-checkout
          setIsAutoProcessing(true);
          setPriceIdLoading(priceToCheckout.id);

          try {
            await handleStripeCheckout(priceToCheckout);
          } finally {
            // Ensure we reset the state even if there's an error
            setIsAutoProcessing(false);
          }
        }
      }
    };

    processAutoCheckout();
  }, [
    user_profile,
    autoCheckoutPriceId,
    priceIdLoading,
    userSubProduct,
    isAutoProcessing,
    products,
    handleStripeCheckout,
  ]);

  if (!products.length) {
    return (
      <section>
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-24 lg:px-8">
          <p className="font-medium text-2xl text-muted-foreground sm:text-center sm:text-4xl">
            No subscription pricing plans found.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="pricing" className="min-h-full">
      <div className="container mx-auto py-10">
        <div className="mx-auto space-y-4 py-6 text-center">
          <h2 className="font-medium font-mono text-[14px] text-primary tracking-tight">
            Pricing
          </h2>
          <h4 className="mx-auto mb-2 max-w-3xl text-balance font-medium text-[42px] tracking-tighter">
            Simple pricing for everyone.
          </h4>
        </div>
        <p className="mt-6 text-center text-muted-foreground text-xl leading-8">
          Best offer for engaging users
        </p>
        <div className="mt-5 flex items-center justify-center space-x-2">
          <span
            className={`font-bold ${pricingPlanInterval === 'month' ? '' : 'text-muted-foreground'}`}
          >
            Monthly
          </span>
          <Switch
            checked={pricingPlanInterval === 'year'}
            onCheckedChange={() =>
              setPricingPlanInterval(
                pricingPlanInterval === 'year' ? 'month' : 'year',
              )
            }
          />
          <span
            className={`font-bold ${pricingPlanInterval === 'year' ? '' : 'text-muted-foreground'}`}
          >
            Yearly
          </span>
        </div>
        <div className="mx-auto grid gap-6 py-8 lg:grid-cols-3">
          {/* Free Card with predefined data */}
          <Card className="flex flex-col shadow-none">
            <CardHeader>
              <CardTitle>Free</CardTitle>
              <p className="text-muted-foreground">
                {pricingOptions.find((option) => option.name === 'Free')
                  ?.description || 'For individuals that want to try out.'}
              </p>
            </CardHeader>
            <CardContent className="grow">
              <div className="font-bold text-3xl">
                $0
                <TextMorph className="inline-block font-medium text-muted-foreground text-sm">
                  /month
                </TextMorph>
              </div>
              {(() => {
                const freeOption = pricingOptions.find(
                  (option) => option.name === 'Free',
                );

                return (
                  <>
                    {freeOption?.extraBenefits && (
                      <p className="mt-4 text-muted-foreground text-sm">
                        {freeOption.extraBenefits}
                      </p>
                    )}
                    <ul className="mt-4 space-y-2">
                      {freeOption?.features.map((feature, featureIndex) => (
                        <li
                          key={`free-${featureIndex}`}
                          className="flex items-center"
                        >
                          <Check className="mr-2 size-4 text-primary" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    {freeOption?.info?.map((info, infoIndex) => (
                      <ul
                        key={`free-info-${infoIndex}`}
                        className={infoIndex === 0 ? 'mt-6' : 'mt-2'}
                      >
                        <li className="flex items-center text-muted-foreground">
                          <BadgeInfo className="mr-2 size-4" />
                          <p className=" text-sm">{info}</p>
                        </li>
                      </ul>
                    ))}
                  </>
                );
              })()}
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                onClick={() => {
                  user_profile ? router.push('/') : router.push('/login');
                }}
              >
                Get Started
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </CardFooter>
          </Card>

          {products.map((product, index) => {
            const price = product?.prices?.find(
              (price) => price.interval === pricingPlanInterval,
            );

            // Find the equivalent monthly price for the same product
            const monthlyPrice = product?.prices?.find(
              (price) => price.interval === 'month',
            );

            if (!price || !price.unit_amount) return null;

            return (
              <React.Fragment key={index}>
                <Card
                  className={cn(
                    'flex flex-col shadow-none',
                    product.name === 'Pro' && 'border border-primary',
                  )}
                >
                  <CardHeader>
                    <CardTitle>{product.name}</CardTitle>
                    <p className="text-muted-foreground">{price.description}</p>
                  </CardHeader>
                  <CardContent className="grow">
                    <div className="font-bold text-3xl">
                      <NumberFlow
                        format={{
                          style: 'currency',
                          currency: 'USD',
                        }}
                        value={price.unit_amount / 100}
                      />
                      <TextMorph className="inline-block font-medium text-muted-foreground text-sm">
                        {pricingPlanInterval === 'year' ? '/year' : '/month'}
                      </TextMorph>
                      {pricingPlanInterval === 'year' &&
                        monthlyPrice?.unit_amount && (
                          <div className="ml-2 inline-block font-medium text-green-600 text-sm">
                            {`Save ${(
                              (monthlyPrice.unit_amount * 12 -
                                price.unit_amount) /
                                100
                            ).toLocaleString('en-US', {
                              style: 'currency',
                              currency: price.currency as string,
                            })} per year`}
                          </div>
                        )}
                    </div>
                    {(() => {
                      const matchingOption = pricingOptions.find(
                        (option) => option.name === product.name,
                      );

                      return (
                        <>
                          {matchingOption?.extraBenefits && (
                            <p className="mt-4 text-muted-foreground text-sm">
                              {matchingOption.extraBenefits}
                            </p>
                          )}
                          <ul className="mt-4 space-y-2">
                            {matchingOption?.features.map(
                              (feature, featureIndex) => (
                                <li
                                  key={`product-${index}-${featureIndex}`}
                                  className="flex items-center"
                                >
                                  <Check className="mr-2 size-4 text-primary" />
                                  <span>{feature}</span>
                                </li>
                              ),
                            )}
                          </ul>
                          {matchingOption?.info?.map((info, infoIndex) => (
                            <ul
                              key={`free-info-${infoIndex}`}
                              className={infoIndex === 0 ? 'mt-6' : 'mt-2'}
                            >
                              <li className="flex items-center text-muted-foreground">
                                <BadgeInfo className="mr-2 size-4" />
                                <p className="text-sm">{info}</p>
                              </li>
                            </ul>
                          ))}
                        </>
                      );
                    })()}
                  </CardContent>
                  <CardFooter>
                    <Button
                      className="w-full"
                      disabled={
                        isAutoProcessing ||
                        priceIdLoading === price.id ||
                        Boolean(
                          userSubProduct &&
                            userSubProduct.name !== product.name,
                        )
                      }
                      onClick={() => handleStripeCheckout(price)}
                    >
                      {userSub
                        ? userSub && product.name === userSubProduct?.name
                          ? 'Manage Subscription'
                          : `Already Subscribed with ${userSubProduct?.name}`
                        : isAutoProcessing
                          ? 'Redirecting...'
                          : priceIdLoading === price.id
                            ? 'Redirecting...'
                            : 'Subscribe'}
                      <ArrowRight className="ml-2 size-4" />
                    </Button>
                  </CardFooter>
                </Card>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}
