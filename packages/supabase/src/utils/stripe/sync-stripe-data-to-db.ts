import type Stripe from 'stripe';
import {
  deletePriceRecord,
  deleteProductRecord,
  syncSubscriptionData,
  upsertPriceRecord,
  upsertProductRecord,
} from '../../clients/admin';

// tryCatch this if needed
export async function syncStripeDataToDB(event: Stripe.Event) {
  switch (event.type) {
    case 'product.created':
    case 'product.updated':
      await upsertProductRecord(event.data.object as Stripe.Product);
      break;
    case 'price.created':
    case 'price.updated':
      await upsertPriceRecord(event.data.object as Stripe.Price);
      break;
    case 'price.deleted':
      await deletePriceRecord(event.data.object as Stripe.Price);
      break;
    case 'product.deleted':
      await deleteProductRecord(event.data.object as Stripe.Product);
      break;
    case 'checkout.session.completed':
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const { id, customer: customerId } = event.data
        .object as Stripe.Subscription;

      if (!customerId || typeof customerId !== 'string') {
        throw new Error(
          `[STRIPE HOOK][CANCER] Customer ID is missing or not a string.\nEvent type: ${event.type}`,
        );
      }

      await syncSubscriptionData({
        subscriptionId: id,
        customerId: customerId as string,
        // event.type === 'customer.subscription.created',
      });
      break;
    }
    default:
      throw new Error('Unhandled relevant event!');
  }
}
