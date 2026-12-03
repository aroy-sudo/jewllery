const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Formats an integer amount in paise (₹1 = 100 paise) into Indian Rupees (e.g., 249900 -> "₹2,499").
 */
export function formatINR(paise: number): string {
  return inrFormatter.format(Math.round(paise / 100));
}
