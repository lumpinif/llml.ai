import { env } from '@/env.mjs';
import { tryCatch } from '@/utils/try-catch';
import { stripe } from '@llml/supabase/stripe';
import { syncStripeDataToDB } from '@llml/supabase/stripe/sync-stripe-data-to-db';
import { waitUntil } from '@vercel/functions';
import { headers } from 'next/headers';
import type Stripe from 'stripe';

// consider split the events types
const allowedEvents: Stripe.Event.Type[] = [
  'checkout.session.completed',
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'customer.subscription.paused',
  'customer.subscription.resumed',
  'customer.subscription.pending_update_applied',
  'customer.subscription.pending_update_expired',
  'customer.subscription.trial_will_end',
  'invoice.paid',
  'invoice.payment_failed',
  'invoice.payment_action_required',
  'invoice.upcoming',
  'invoice.marked_uncollectible',
  'invoice.payment_succeeded',
  'payment_intent.succeeded',
  'payment_intent.payment_failed',
  'payment_intent.canceled',
  'product.created',
  'product.updated',
  'product.deleted',
  'price.created',
  'price.updated',
  'price.deleted',
];

export async function POST(req: Request) {
  const body = await req.text();
  const signature = (await headers()).get('Stripe-Signature');

  const webhookSecret = env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret)
    return new Response('[STRIPE HOOK] Webhook secret not found.', {
      status: 400,
    });

  async function doEventProcessing() {
    if (typeof signature !== 'string') {
      throw new Error("[STRIPE HOOK] Header isn't a string???");
    }

    // Ensure stripe instance is properly initialized with required methods
    if (!stripe.webhooks?.constructEvent) {
      throw new Error("[STRIPE HOOK] Stripe instance not properly initialized");
    }

    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      webhookSecret,
    );

    console.log(`[STRIPE HOOK] received: ${event.type}`);

    waitUntil(processEvent(event));
  }

  const { error } = await tryCatch(doEventProcessing());

  if (error) {
    console.log(
      `[STRIPE HOOK] Error processing event: ${error instanceof Error ? error.message : String(error)}`,
    );
    return new Response(
      `[STRIPE HOOK] Error processing event: ${error instanceof Error ? error.message : String(error)}`,
      { status: 400 },
    );
  }

  return new Response(JSON.stringify({ received: true }));
}

async function processEvent(event: Stripe.Event) {
  // Skip processing if the event isn't one I'm tracking (list of all events)
  if (!allowedEvents.includes(event.type)) {
    return new Response(`Unsupported event type: ${event.type}`, {
      status: 400,
    });
  }

  // // All the events I track have a customerId
  // const { customer: customerId } = event?.data?.object as {
  //   customer: string;
  // };

  // // This helps make it typesafe and also lets me know if my assumption is wrong
  // if (typeof customerId !== 'string') {
  //   throw new Error(
  //     `[STRIPE HOOK][CANCER] ID isn't string.\nEvent type: ${event.type}`,
  //   );
  // }

  const { error } = await tryCatch(syncStripeDataToDB(event));

  if (error) {
    return new Response(
      `[STRIPE HOOK] Webhook handler failed. View your Next.js function logs.`,
      {
        status: 400,
      },
    );
  }

  return new Response(JSON.stringify({ received: true }));
}
