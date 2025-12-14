// Seed script to create Founder's Pass product in Stripe
// Run with: npx tsx server/seed-products.ts

import { getUncachableStripeClient } from './stripeClient';

async function seedFoundersPass() {
  console.log("Creating Founder's Pass product...");
  
  const stripe = await getUncachableStripeClient();

  const existingProducts = await stripe.products.search({
    query: "name:'Founder\\'s Pass'",
  });

  if (existingProducts.data.length > 0) {
    console.log("Founder's Pass already exists:");
    const product = existingProducts.data[0];
    const prices = await stripe.prices.list({ product: product.id, active: true });
    console.log(`Product ID: ${product.id}`);
    if (prices.data.length > 0) {
      console.log(`Price ID: ${prices.data[0].id}`);
    }
    return;
  }

  const product = await stripe.products.create({
    name: "Founder's Pass",
    description: "Early access pricing for Speak JSON - Unlimited conversions, Midjourney mode, priority processing",
    metadata: {
      tier: "founder",
      features: "unlimited_conversions,midjourney_mode,priority_processing,founder_badge",
    },
  });

  const price = await stripe.prices.create({
    product: product.id,
    unit_amount: 499,
    currency: 'usd',
    recurring: { interval: 'month' },
    metadata: {
      display_name: "Founder's Pass Monthly",
      original_price: "1500",
    },
  });

  console.log("Founder's Pass created successfully!");
  console.log(`Product ID: ${product.id}`);
  console.log(`Price ID: ${price.id}`);
  console.log("\nAdd this price ID to your PricingModal component:");
  console.log(`priceId="${price.id}"`);
}

seedFoundersPass().catch(console.error);
