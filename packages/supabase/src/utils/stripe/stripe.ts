import Stripe from 'stripe';

// Create a conditional initialization to handle missing API key during build time
const createStripe = (): Stripe => {
  const apiKey = process.env.STRIPE_SECRET_KEY;

  // During build time in CI environments, the API key might not be available
  // This prevents the "Neither apiKey nor config.authenticator provided" error
  if (!apiKey && process.env.NODE_ENV === 'production' && process.env.CI) {
    // Return a mock Stripe instance during build time
    return {} as Stripe;
  }

  return new Stripe(apiKey ?? '', {
    // https://github.com/stripe/stripe-node#configuration
    // https://stripe.com/docs/api/versioning
    // @ts-ignore
    apiVersion: '2025-02-24.acacia',
    // Register this as an official Stripe plugin.
    // https://stripe.com/docs/building-plugins#setappinfo
    appInfo: {
      name: 'llml Stripe',
      version: '0.1.0',
      url: 'https://llml.felixlyu.com',
    },
  });
};

export const stripe = createStripe();
