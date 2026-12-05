import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import api from "@/lib/api";

/** The exact amount the server will charge for a stay (see BookingPricing on the API). */
export interface Quote {
  currency: string;
  nights: number;
  list_rate: number;
  nightly_rate: number;
  discount_percent: number;
  subtotal: number;
  discount_amount: number;
  taxable_amount: number;
  tax_rate: number;
  tax_amount: number;
  platform_fee: number;
  total: number;
  /** Whether a room is free on every night of the stay. */
  available: boolean;
  cancellation?: { free_cancellation_hours: number; free_until: string; refundable: boolean };
  /** List price for each night (seasonal and weekend rates can differ). */
  nightly?: { date: string; rate: number }[];
  rates_vary?: boolean;
  /** Set when the hotel lets guests pay part now and the rest at the hotel. */
  deposit?: { percent: number; amount: number } | null;
}

const day = (d: Date) => format(d, "yyyy-MM-dd");

export function useQuote(hotelId?: string | null, roomId?: string | null, checkIn?: Date | null, checkOut?: Date | null) {
  const ready = Boolean(hotelId && roomId && checkIn && checkOut && checkOut > checkIn);
  return useQuery({
    queryKey: ["quote", hotelId, roomId, ready ? day(checkIn!) : null, ready ? day(checkOut!) : null],
    enabled: ready,
    staleTime: 60_000,
    queryFn: async () =>
      (
        await api.get<Quote>(`/hotels/${hotelId}/rooms/${roomId}/quote`, {
          params: { check_in: day(checkIn!), check_out: day(checkOut!) },
        })
      ).data,
  });
}
