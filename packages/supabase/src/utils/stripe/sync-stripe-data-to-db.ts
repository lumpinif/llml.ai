import type Stripe from 'stripe';
import {
  deletePriceRecord,
  deleteProductRecord,
  manageSubscriptionStatusChange,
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
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    // TODO: HANDLE FOLLOWING TWO EVENTS IN A SINGLE CALL
    case 'customer.subscription.deleted': {
      const { id, customer: customerId } = event.data
        .object as Stripe.Subscription;
      await manageSubscriptionStatusChange(
        id,
        customerId as string,
        event.type === 'customer.subscription.created',
      );
      break;
    }
    case 'checkout.session.completed': {
      const checkoutSession = event.data.object as Stripe.Checkout.Session;
      if (checkoutSession.mode === 'subscription') {
        const subscriptionId = checkoutSession.subscription;
        await manageSubscriptionStatusChange(
          subscriptionId as string,
          checkoutSession.customer as string,
          true,
        );
      }
      break;
    }
    default:
      throw new Error('Unhandled relevant event!');
  }
}
