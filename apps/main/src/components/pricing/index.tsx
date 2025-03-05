'use client';
import { createCheckoutSession } from '@/actions/stripe/create-checkout';
import type {
  Price,
  PricingPlanInterval,
  Product,
  Subscription,
  User,
} from '@llml/supabase/types';
import { createStripePortal } from '@llml/supabase/utils/stripe/server';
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
import { ArrowRight, Check } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'sonner';

const pricingOptions = [
  {
    name: 'Free',
    description: 'For individuals that want to try out',
    features: [
      'URL crawling 2 requests / min',
      'Up to 100 messages per month',
      'Free models usage',
      'Up to five Library Projects',
      'Chat History memory',
    ],
  },
  {
    name: 'Hobby',
    description: 'For higher usage and advanced features',
    features: [
      'URL crawling 10 requests / day',
      '1,500 messages per month',
      'Get access to all models',
      'Unlimited Library Projects',
      'Bring your own llms API key',
      'Priority Support',
    ],
    extraBenefits: 'Everything in free plan, plus',
  },
  {
    name: 'Pro',
    description: 'For higher usage and advanced features',
    features: [
      'URL crawling 100 requests / day',
      '3,500 messages per month',
      'Get access to all models',
      'Unlimited Library Projects',
      'Bring your own llms API key',
      'Priority Support',
    ],
    extraBenefits: 'Everything in hobby plan, plus',
  },
];

interface ProductWithPrices extends Product {
  prices: Price[];
}

export interface SubscriptionWithPriceAndProduct extends Subscription {
  prices: PriceWithProduct | null;
}

interface PriceWithProduct extends Price {
  products: Product | null;
}

interface PricingProps {
  user?: User | null;
  products: ProductWithPrices[];
  subscription: SubscriptionWithPriceAndProduct | null;
}

export function Pricing({ user, products, subscription }: PricingProps) {
  const router = useRouter();
  const userSubPrice = subscription?.prices;
  const userSubProduct = userSubPrice?.products;

  const [pricingPlanInterval, setPricingPlanInterval] =
    useState<PricingPlanInterval>('month');
  const [priceIdLoading, setPriceIdLoading] = useState<string>();
  const currentPath = usePathname();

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

  const handleStripeCheckout = async (price: Price) => {
    setPriceIdLoading(price.id);

    if (!user) {
      setPriceIdLoading(undefined);
      // return router.push('/login');
    }

    if (subscription && price.id === userSubPrice?.id) {
      const billingPortalUrl = await createStripePortal('/pricing');
      window.location.href = billingPortalUrl;
      return;
    }

    try {
      const result = await createCheckoutSession({
        priceId: price.id,
        quantity: 1,
        return_url: currentPath,
      });

      if (result.url) {
        // Open Stripe checkout in a new tab
        window.location.href = result.url;
      } else if (result.error) {
        console.error('Error creating checkout session:', result.error);
        toast.error(result.error);
      }
    } catch (error) {
      console.error(
        'Error creating checkout session:',
        error instanceof Error ? error.message : String(error),
      );
      toast.error('Error', {
        description: 'An unexpected error occurred. Please try again.',
      });
    } finally {
      setPriceIdLoading(undefined);
    }
  };

  return (
    <section id="pricing">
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
          Best offer for engaging users.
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
                  </>
                );
              })()}
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                onClick={() => {
                  user ? router.push('/') : router.push('/login');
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
                        </>
                      );
                    })()}
                  </CardContent>
                  <CardFooter>
                    <Button
                      className="w-full"
                      disabled={
                        priceIdLoading === price.id ||
                        product.name !== userSubProduct?.name
                      }
                      onClick={() => handleStripeCheckout(price)}
                    >
                      {subscription
                        ? subscription && product.name === userSubProduct?.name
                          ? 'Manage Subscription'
                          : `Already Subscribed with ${userSubProduct?.name}`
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
