'use server';

import {
  createOrRetrieveStripeCustomerId,
  getSubStatusByUserId,
} from '@llml/supabase/admin';
import { getUserCached } from '@llml/supabase/queries';
import { getErrorRedirect, getURL } from '@llml/supabase/utils/helpers';
import { stripe } from '@llml/supabase/utils/stripe/stripe';
import { z } from 'zod';

const checkoutSessionSchema = z.object({
  return_url: z.string(),
  priceId: z.string(),
  quantity: z.number().int().positive().min(1).max(1).default(1),
});

export type CreateCheckoutSessionParams = z.infer<typeof checkoutSessionSchema>;

/**
 * Creates a Stripe checkout session and returns the URL to redirect to
 * @returns URL to redirect to or null if there's an error
 */
export async function createCheckoutSession(
  params: CreateCheckoutSessionParams,
): Promise<{ url: string | null; error?: string }> {
  try {
    // Validate input parameters
    const validatedParams = checkoutSessionSchema.parse(params);
    const { priceId, quantity, return_url } = validatedParams;

    // Get the current user session
    const {
      data: { user },
      error,
    } = await getUserCached();

    if (!user || error) {
      return {
        url: getErrorRedirect(
          '/login',
          'Authentication required',
          'Please sign in to continue with checkout.',
        ),
        error: 'Authentication required',
      };
    }

    if (!user.email) {
      return {
        url: getErrorRedirect(
          '/',
          'Missing email',
          'Your account does not have an email address associated with it.',
        ),
        error: 'Missing email',
      };
    }

    const subStatus = await getSubStatusByUserId({ user_id: user.id });
    if (subStatus === 'active') {
      return {
        url: getErrorRedirect(
          '/',
          'Subscription exists',
          'You already have an active subscription.',
        ),
        error: 'Subscription exists',
      };
    }

    // Get or create a Stripe customer ID for the user
    const stripeCustomerId = await createOrRetrieveStripeCustomerId({
      email: user.email,
      user_id: user.id,
    });

    // Create the checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: stripeCustomerId,
      billing_address_collection: 'required',
      customer_update: {
        address: 'auto',
      },
      subscription_data: {
        metadata: {
          userId: user.id,
        },
      },
      line_items: [
        {
          price: priceId,
          quantity,
        },
      ],
      allow_promotion_codes: true,
      success_url: `${getURL('/success?stripe_session_id={CHECKOUT_SESSION_ID}')}`,
      cancel_url: `${getURL(return_url)}`,
    });

    if (!checkoutSession.url) {
      return {
        url: getErrorRedirect(
          '/',
          'Checkout error',
          'Failed to create checkout session. Please try again later.',
        ),
        error: 'Failed to create checkout session',
      };
    }

    // Return the URL to redirect to
    return { url: checkoutSession.url };
  } catch (error) {
    console.error('Error creating checkout session:', error);

    // For any other errors, return error URL
    return {
      url: getErrorRedirect(
        '/',
        'Checkout error',
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred during checkout.',
      ),
      error: 'Checkout error',
    };
  }
}
