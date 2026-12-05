import { format, parseISO } from "date-fns";
import { formatPrice } from "@/lib/money";
import type { Quote } from "@/lib/quote";
import { cn } from "@/lib/utils";

/** Itemised price for a stay, straight from the server quote. */
const PriceBreakdown = ({ quote, className }: { quote: Quote; className?: string }) => {
  const row = "flex justify-between gap-4 text-sm";
  return (
    <dl className={cn("space-y-2", className)}>
      {quote.rates_vary && quote.nightly?.length ? (
        <div>
          <div className={row}>
            <dt className="text-gray-600">Room, {quote.nights} {quote.nights === 1 ? "night" : "nights"}</dt>
            <dd className="tabular-nums text-gray-900">{formatPrice(quote.subtotal)}</dd>
          </div>
          {/* Weekend and seasonal rates differ, so show each night rather than an average. */}
          <details className="mt-1 text-xs text-gray-500">
            <summary className="cursor-pointer select-none hover:text-gray-700">Nightly rates vary, see each night</summary>
            <ul className="mt-1.5 space-y-1 pl-3">
              {quote.nightly.map((night) => (
                <li key={night.date} className="flex justify-between gap-4">
                  <span>{format(parseISO(night.date), "EEE d MMM")}</span>
                  <span className="tabular-nums">{formatPrice(night.rate)}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
      ) : (
        <div className={row}>
          <dt className="text-gray-600">
            {formatPrice(quote.list_rate)} × {quote.nights} {quote.nights === 1 ? "night" : "nights"}
          </dt>
          <dd className="tabular-nums text-gray-900">{formatPrice(quote.subtotal)}</dd>
        </div>
      )}
      {quote.discount_amount > 0 && (
        <div className={cn(row, "text-emerald-700")}>
          <dt>Discount ({quote.discount_percent}%)</dt>
          <dd className="tabular-nums">−{formatPrice(quote.discount_amount)}</dd>
        </div>
      )}
      <div className={row}>
        <dt className="text-gray-600">GST ({Math.round(quote.tax_rate * 100)}%)</dt>
        <dd className="tabular-nums text-gray-900">{formatPrice(quote.tax_amount)}</dd>
      </div>
      <div className={row}>
        <dt className="text-gray-600">Platform fee</dt>
        <dd className="tabular-nums text-gray-900">{formatPrice(quote.platform_fee)}</dd>
      </div>
      <div className="flex justify-between gap-4 border-t pt-3 text-base font-semibold">
        <dt>Total</dt>
        <dd className="tabular-nums text-hotel-ink">{formatPrice(quote.total)}</dd>
      </div>
    </dl>
  );
};

export default PriceBreakdown;
