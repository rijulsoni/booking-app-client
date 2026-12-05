import { CalendarDays, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SafeImage from "@/components/SafeImage";
import PriceBreakdown from "@/components/PriceBreakdown";
import { formatDate } from "@/lib/dateFormat";
import type { BookingState } from "@/redux/slices/bookingSlice";

export const BookingSummary = ({ booking }: { booking: BookingState }) => (
  <Card className="overflow-hidden border-gray-200 shadow-sm">
    <div className="relative h-40">
      <SafeImage size={420} src={booking.roomImage} alt={booking.roomName ?? ""} className="h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
      <div className="absolute bottom-0 left-0 p-4 text-white">
        <p className="text-lg font-semibold">{booking.hotelName}</p>
        <p className="text-sm text-white/85">
          {booking.roomName} · {booking.roomType}
        </p>
      </div>
    </div>
    <CardHeader className="pb-2">
      <CardTitle className="text-base text-hotel-ink">Your stay</CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="space-y-2 text-sm">
        <p className="flex items-center gap-2 text-gray-700">
          <CalendarDays className="h-4 w-4 text-hotel-blue" aria-hidden />
          {formatDate(booking.checkIn!)} → {formatDate(booking.checkOut!)}
        </p>
        <p className="flex items-center gap-2 text-gray-700">
          <Users className="h-4 w-4 text-hotel-blue" aria-hidden />
          {booking.guests} {booking.guests === "1" ? "guest" : "guests"}
        </p>
      </div>
      {booking.quote && <PriceBreakdown quote={booking.quote} className="border-t pt-4" />}
      {booking.quote?.cancellation && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs leading-5 text-emerald-900">{booking.quote.cancellation.refundable ? `Free cancellation until ${formatDate(booking.quote.cancellation.free_until)}.` : `This stay is non-refundable under the ${booking.quote.cancellation.free_cancellation_hours}-hour cancellation policy.`}</p>}
    </CardContent>
  </Card>
);
