/** Prices arrive from the API in dollars. All arithmetic is done in cents. */
export const toCents = (dollars) => Math.round(dollars * 100);

export const formatCents = (cents) => `$${(cents / 100).toFixed(2)}`;
