import { addDays, format } from "date-fns";
import type { APIRequestContext } from "@playwright/test";

export const API = process.env.VITE_API_URL ?? "http://localhost:3000";

/** A stay far enough ahead to be free and outside any free-cancellation edge cases. */
export const stay = (startInDays = 45, nights = 2) => {
  const checkIn = addDays(new Date(), startInDays);
  return { checkIn: format(checkIn, "yyyy-MM-dd"), checkOut: format(addDays(checkIn, nights), "yyyy-MM-dd") };
};

export async function firstHotel(request: APIRequestContext) {
  const hotels = (await (await request.get(`${API}/hotels`)).json()) as { _id: string; name: string }[];
  if (!hotels.length) throw new Error("The API has no bookable hotels; run the sample data task first.");
  return hotels[0];
}
