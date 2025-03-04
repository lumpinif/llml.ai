'use server';

import { createOrRetrieveStripeCustomerId } from '../../clients/admin';
import { supabaseServerClient } from '../../clients/server';
import { getErrorRedirect, getURL } from '../helpers';
import { stripe } from './stripe';

export async function createStripePortal(currentPath: string) {
  try {
    const supabase = await supabaseServerClient();
    const {
      error,
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      if (error) {
        console.error(error);
      }
      throw new Error('Could not get user session.');
    }

    let stripeCustomerId: string;
    try {
      stripeCustomerId = await createOrRetrieveStripeCustomerId({
        user_id: user.id || '',
        email: user.email || '',
      });
    } catch (err) {
      console.error(err);
      throw new Error('Unable to access customer record.');
    }

    if (!stripeCustomerId) {
      throw new Error('Could not get customer id.');
    }

    try {
      const { url } = await stripe.billingPortal.sessions.create({
        customer: stripeCustomerId,
        return_url: getURL('/account'),
      });
      if (!url) {
        throw new Error('Could not create billing portal');
      }
      return url;
    } catch (err) {
      console.error(err);
      throw new Error('Could not create billing portal');
    }
  } catch (error) {
    if (error instanceof Error) {
      console.error(error);
      return getErrorRedirect(
        currentPath,
        error.message,
        'Please try again later or contact a system administrator.',
      );
    } else {
      return getErrorRedirect(
        currentPath,
        'An unknown error occurred.',
        'Please try again later or contact a system administrator.',
      );
    }
  }
}
