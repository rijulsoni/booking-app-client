import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { format, isBefore, isValid, parseISO, startOfDay } from "date-fns";

/**
 * The stay a guest is looking at (dates and guests), kept in the URL as
 * ?check_in=2026-12-08&check_out=2026-12-15&guests=2 so it follows them from search to hotel
 * to room, survives a refresh, and can be shared as a link.
 */
const DAY = "yyyy-MM-dd";

const parseDay = (value: string | null) => {
  if (!value) return undefined;
  const date = parseISO(value);
  return isValid(date) && !isBefore(date, startOfDay(new Date())) ? date : undefined;
};

/** "?check_in=…&check_out=…&guests=…" for links, or "" when nothing is chosen. */
export const stayQuery = (checkIn?: Date | string, checkOut?: Date | string, guests?: string | number) => {
  const params = new URLSearchParams();
  const asDay = (d: Date | string) => (typeof d === "string" ? format(new Date(d), DAY) : format(d, DAY));
  if (checkIn && checkOut) {
    params.set("check_in", asDay(checkIn));
    params.set("check_out", asDay(checkOut));
  }
  if (guests && String(guests) !== "1") params.set("guests", String(guests));
  const query = params.toString();
  return query ? `?${query}` : "";
};

export function useStayParams() {
  const [params, setParams] = useSearchParams();
  const checkIn = parseDay(params.get("check_in"));
  const parsedOut = parseDay(params.get("check_out"));
  const checkOut = checkIn && parsedOut && isBefore(checkIn, parsedOut) ? parsedOut : undefined;
  const guests = params.get("guests") ?? "1";

  const update = useCallback(
    (changes: Record<string, string | undefined>) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
          return next;
        },
        { replace: true }
      ),
    [setParams]
  );

  return useMemo(
    () => ({
      checkIn,
      checkOut,
      guests,
      /** The same stay, ready to append to a link. */
      query: stayQuery(checkIn, checkOut, guests),
      setDates: (from?: Date, to?: Date) =>
        update({ check_in: from ? format(from, DAY) : undefined, check_out: from && to ? format(to, DAY) : undefined }),
      setCheckIn: (from?: Date) => update({ check_in: from ? format(from, DAY) : undefined }),
      setCheckOut: (to?: Date) => update({ check_out: to ? format(to, DAY) : undefined }),
      setGuests: (value: string) => update({ guests: value === "1" ? undefined : value }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [params, update]
  );
}
