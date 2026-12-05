export const CURRENCY = "INR";

const formatters = new Map<number, Intl.NumberFormat>();
const formatter = (fractionDigits: number) => {
  if (!formatters.has(fractionDigits)) {
    formatters.set(
      fractionDigits,
      new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: CURRENCY,
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
      })
    );
  }
  return formatters.get(fractionDigits)!;
};

/** ₹1,234 for whole amounts, ₹1,234.50 otherwise. */
export function formatPrice(amount: number | string | null | undefined): string {
  const value = Number(amount ?? 0);
  if (!Number.isFinite(value)) return "—";
  return formatter(Number.isInteger(Math.round(value * 100) / 100) ? 0 : 2).format(value);
}

/** Price per night after the room's percentage discount (Room#price is the list price). */
export function nightlyRate(price: number, discount?: number | null): number {
  const pct = Math.min(Math.max(Number(discount) || 0, 0), 100);
  return Math.round(price * (100 - pct)) / 100;
}
