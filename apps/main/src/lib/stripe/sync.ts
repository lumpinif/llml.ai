import { upsertPriceRecord, upsertProductRecord } from '@llml/supabase/admin';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2025-02-24.acacia',
});

async function syncAll(): Promise<void> {
  // Sync Products
  for await (const product of stripe.products.list({ limit: 100 })) {
    try {
      await upsertProductRecord(product);
    } catch (error) {
      console.error('Failed to sync product', product.id, error);
    }
  }
  // Sync Prices
  for await (const price of stripe.prices.list({ limit: 100 })) {
    try {
      await upsertPriceRecord(price);
    } catch (error) {
      console.error('Failed to sync price', price.id, error);
    }
  }
}

syncAll()
  .then(() => {
    console.log('Stripe initial sync complete!');
  })
  .catch(console.error);
