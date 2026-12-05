import { format, parseISO } from "date-fns";

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const compactCurrency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 1,
});
const integer = new Intl.NumberFormat("en-US");

export const formatCurrency = (value: number | null | undefined) => currency.format(value ?? 0);
/** Full under 10,000, compact above it (axis ticks). */
export const formatAxisCurrency = (value: number) =>
  Math.abs(value) < 10_000 ? currency.format(value) : compactCurrency.format(value);
export const formatNumber = (value: number | null | undefined) => integer.format(value ?? 0);

export const formatDate = (value: string | null | undefined) => {
  if (!value) return "—";
  try {
    return format(parseISO(value), "MMM d, yyyy");
  } catch {
    return value;
  }
};

/** "2026-07" -> "Jul" (or "Jul 2026" when long). */
export const formatMonth = (value: string, long = false) => format(parseISO(`${value}-01`), long ? "MMM yyyy" : "MMM");

export const titleCase = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
