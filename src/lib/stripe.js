import { loadStripe } from "@stripe/stripe-js";

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

// Loaded once per visit. null means the key is missing from the build.
export const stripePromise = publishableKey ? loadStripe(publishableKey) : null;
