/**
 * Money is stored in the database as whole-cent integers (`priceAmount`,
 * e.g. 1999 for $19.99) alongside an ISO currency code. These helpers
 * convert between that storage format and human-readable display/forms.
 */

export function centsToDecimalString(amount: number): string {
  return (amount / 100).toFixed(2);
}

export function decimalToCents(value: number | string): number {
  const num = typeof value === "string" ? Number.parseFloat(value) : value;
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100);
}

export function formatMoney(amount: number, currency: string = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount / 100);
  } catch {
    return `$${centsToDecimalString(amount)}`;
  }
}
