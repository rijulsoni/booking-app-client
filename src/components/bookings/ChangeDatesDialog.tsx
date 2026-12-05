import { useMemo, useState } from "react";
import { addDays, format, parseISO } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import StayDatePicker from "@/components/StayDatePicker";
import api from "@/lib/api";
import { errorMessage } from "@/lib/auth";
import { formatPrice } from "@/lib/money";
import { useQuote } from "@/lib/quote";
import { queryKeys, useRoomAvailability } from "@/lib/queries";
import { openRazorpay, type RazorpayOrder } from "@/lib/razorpay";
import type { Booking } from "@/types/models";

interface Props {
  booking: Pick<Booking, "_id" | "hotel" | "room" | "check_in" | "check_out" | "payment_plan" | "amount_paid" | "total_price">;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Moves a confirmed stay to new dates. The guest sees the new total and the difference before
 * confirming: extra cost is paid through Razorpay; a lower total is refunded automatically.
 */
const ChangeDatesDialog = ({ booking, open, onOpenChange }: Props) => {
  const queryClient = useQueryClient();
  const [checkIn, setCheckIn] = useState<Date | undefined>(() => parseISO(booking.check_in));
  const [checkOut, setCheckOut] = useState<Date | undefined>(() => parseISO(booking.check_out));
  const [busy, setBusy] = useState(false);
  const availability = useRoomAvailability(open ? booking.hotel._id : undefined, open ? booking.room._id : undefined);
  const quote = useQuote(booking.hotel._id, booking.room._id, checkIn, checkOut);

  // The guest's own nights count as booked in the calendar feed; they can of course keep them.
  const soldOut = useMemo(() => {
    const own = new Set<string>();
    for (let day = parseISO(booking.check_in); day < parseISO(booking.check_out); day = addDays(day, 1)) own.add(format(day, "yyyy-MM-dd"));
    return (availability.data?.sold_out ?? []).filter((day) => !own.has(day));
  }, [availability.data, booking.check_in, booking.check_out]);

  const unchanged = checkIn && checkOut && format(checkIn, "yyyy-MM-dd") === booking.check_in && format(checkOut, "yyyy-MM-dd") === booking.check_out;
  const paid = booking.amount_paid || booking.total_price;
  const depositShare = booking.payment_plan === "deposit" && booking.total_price ? paid / booking.total_price : 1;
  const newPaidTarget = quote.data ? Math.round(quote.data.total * depositShare * 100) / 100 : null;
  const difference = newPaidTarget != null ? Math.round((newPaidTarget - paid) * 100) / 100 : null;

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.myBookings });
    queryClient.invalidateQueries({ queryKey: ["rooms"] });
  };

  const submit = async () => {
    if (!checkIn || !checkOut) return;
    setBusy(true);
    try {
      const { data } = await api.put<{ message: string; payment?: RazorpayOrder | null }>(`/bookings/${booking._id}/change_dates`, {
        check_in: format(checkIn, "yyyy-MM-dd"),
        check_out: format(checkOut, "yyyy-MM-dd"),
      });
      if (data.payment) {
        const response = await openRazorpay({ payment: data.payment, description: `New dates · ${booking.hotel.name}` });
        if (!response) {
          toast.info("Your dates haven't changed. Pay the difference to move your stay.");
          return;
        }
        await api.post("/payments/razorpay/verify", response);
        toast.success("Dates changed. We've emailed your updated confirmation.");
      } else {
        toast.success(data.message);
      }
      refresh();
      onOpenChange(false);
    } catch (err) {
      toast.error(errorMessage(err, "Could not change the dates."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Change your dates</DialogTitle>
          <DialogDescription>
            {booking.room.name} at {booking.hotel.name}. Free while free cancellation lasts; you pay or get back the difference in price.
          </DialogDescription>
        </DialogHeader>

        <StayDatePicker
          checkIn={checkIn}
          checkOut={checkOut}
          onChange={(from, to) => {
            setCheckIn(from);
            setCheckOut(to);
          }}
          soldOut={soldOut}
          maxNights={availability.data?.max_nights}
          prices={availability.data?.prices}
        />

        <div className="min-h-[72px] rounded-lg border bg-gray-50 p-4 text-sm" aria-live="polite">
          {!checkIn || !checkOut ? (
            <p className="text-gray-600">Choose your new check-in and check-out dates.</p>
          ) : unchanged ? (
            <p className="text-gray-600">These are your current dates.</p>
          ) : quote.isPending ? (
            <p className="flex items-center gap-2 text-gray-600"><Loader2 className="h-4 w-4 animate-spin" /> Working out the new price…</p>
          ) : quote.isError ? (
            <p className="text-red-700">{errorMessage(quote.error, "Couldn't price those dates.")}</p>
          ) : quote.data && !quote.data.available ? (
            <p className="text-red-700">The room is sold out for some of those nights.</p>
          ) : quote.data && difference != null ? (
            <div className="space-y-1">
              <p className="flex justify-between"><span className="text-gray-600">New total ({quote.data.nights} {quote.data.nights === 1 ? "night" : "nights"})</span><span className="font-medium tabular-nums">{formatPrice(quote.data.total)}</span></p>
              <p className="flex justify-between font-semibold text-hotel-ink">
                <span>{difference > 0 ? "To pay now" : difference < 0 ? "We'll refund" : "Price difference"}</span>
                <span className="tabular-nums">{formatPrice(Math.abs(difference))}</span>
              </p>
            </div>
          ) : null}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Keep current dates</Button>
          <Button
            className="bg-hotel-blue hover:bg-hotel-dark-blue"
            onClick={submit}
            disabled={busy || !checkIn || !checkOut || Boolean(unchanged) || !quote.data?.available}
          >
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {difference != null && difference > 0 ? `Pay ${formatPrice(difference)} and change` : "Change dates"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ChangeDatesDialog;
