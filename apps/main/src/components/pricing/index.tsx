'use client';
import NumberFlow from '@number-flow/react';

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
import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';

const pricingOptions = [
  {
    name: 'Free',
    price: 0,
    yearlyPrice: 0,
    description: 'For individuals that want to try out.',
    features: [
      'URL crawling 5 requests / min',
      'Up to 100 messages per month',
      'Free models usage',
      'Up to five Library Projects',
      'Chat History memory',
    ],
  },
  {
    name: 'Pro',
    price: 10,
    yearlyPrice: 100,
    description: 'For higher usage and advanced features.',
    features: [
      'URL crawling 100 requests / min',
      '1,500 messages per month',
      'Get access to all models',
      'Unlimited Library Projects',
      'Bring your own llms API key',
      'Priority Support',
    ],
    extraBenefits: 'Everything in free plan, plus',
  },
];

export function Pricing() {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <section id="pricing">
      <div className="container mx-auto max-w-5xl py-10">
        <div className="mx-auto space-y-4 py-6 text-center">
          <h2 className="font-medium font-mono text-[14px] text-primary tracking-tight">
            Pricing (Demo)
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
            className={`font-bold ${!isYearly ? '' : 'text-muted-foreground'}`}
          >
            Monthly
          </span>
          <Switch checked={isYearly} onCheckedChange={setIsYearly} />
          <span
            className={`font-bold ${isYearly ? '' : 'text-muted-foreground'}`}
          >
            Yearly
          </span>
        </div>
        <div className="mx-auto grid gap-6 px-10 py-8 lg:grid-cols-2">
          {pricingOptions.map((option, index) => (
            <Card
              // biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
              key={index}
              className={cn(
                'flex flex-col shadow-none',
                option.name === 'Pro' && 'border border-primary',
              )}
            >
              <CardHeader>
                <CardTitle>{option.name}</CardTitle>
                <p className="text-muted-foreground">{option.description}</p>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="font-bold text-3xl">
                  <NumberFlow
                    format={{
                      style: 'currency',
                      currency: 'USD',
                    }}
                    value={isYearly ? option.yearlyPrice : option.price}
                  />
                  <TextMorph className="inline-block font-medium text-muted-foreground text-sm">
                    {isYearly ? '/year' : '/month'}
                  </TextMorph>
                  {isYearly && option.name === 'Pro' && (
                    <div className="ml-2 inline-block font-medium text-green-600 text-sm">
                      {`Save ${(
                        option.price * 12 - option.yearlyPrice
                      ).toLocaleString('en-US', {
                        style: 'currency',
                        currency: 'USD',
                      })} per year`}
                    </div>
                  )}
                </div>
                {option.extraBenefits && (
                  <p className="mt-4 text-muted-foreground text-sm">
                    {option.extraBenefits}
                  </p>
                )}
                <ul className="mt-4 space-y-2">
                  {option.features.map((feature, featureIndex) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
                    <li key={featureIndex} className="flex items-center">
                      <Check className="mr-2 h-4 w-4 text-primary" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button className="w-full" disabled={true}>
                  Choose Plan
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
