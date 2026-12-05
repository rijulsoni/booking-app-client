import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import api from "@/lib/api";
import { errorMessage, hasSession, markSignedIn } from "@/lib/auth";
import { formatPrice } from "@/lib/money";
import { openRazorpay } from "@/lib/razorpay";
import { useAppDispatch } from "@/redux/hooks";
import { fetchUser } from "@/redux/slices/userSlice";
import type { BookingState } from "@/redux/slices/bookingSlice";

interface CreatedBooking {
  booking: { _id: string; total_price: number; amount_due_now?: number };
  payment: { key_id: string; order_id: string; amount: number; currency: string };
}

export interface GuestDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specialRequests: string;
  isSubscribed: boolean;
}

interface Props {
  booking: BookingState;
  guest: GuestDetails;
  onBack: () => void;
  onPaid: (bookingId: string, paidNow: number) => void;
}

const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Creates the booking on the server, then collects payment in Razorpay Checkout. */
export const RazorpayPaymentForm = ({ booking, guest, onBack, onPaid }: Props) => {
  const dispatch = useAppDispatch();
  const [status, setStatus] = useState<"idle" | "starting" | "paying" | "verifying">("idle");
  const [error, setError] = useState<string | null>(null);
  const [accountExists, setAccountExists] = useState(false);
  const deposit = booking.quote?.deposit ?? null;
  const [plan, setPlan] = useState<"full" | "deposit">("full");
  const [wantsInvoice, setWantsInvoice] = useState(false);
  const [billingName, setBillingName] = useState("");
  const [gstin, setGstin] = useState("");
  // Keep the order if the customer closes the window, so retrying doesn't create a second booking.
  // A different payment choice needs a new order.
  const created = useRef<{ key: string; data: CreatedBooking } | null>(null);
  const guestName = `${guest.firstName} ${guest.lastName}`.trim();
  const gstinValue = gstin.trim().toUpperCase();
  const gstinInvalid = wantsInvoice && gstinValue !== "" && !GSTIN.test(gstinValue);

  const total = booking.quote?.total;
  const dueNow = plan === "deposit" && deposit ? deposit.amount : total;

  const createBooking = async () => {
    const wasSignedIn = hasSession();
    const { data } = await api.post<CreatedBooking>("/bookings", {
      booking: {
        hotel_id: booking.hotelId,
        room_id: booking.roomId,
        check_in: booking.checkIn,
        check_out: booking.checkOut,
        guests: Number(booking.guests),
        guest_name: guestName,
        guest_email: guest.email,
        guest_phone: guest.phone,
        guest_special_requests: guest.specialRequests,
        guest_is_subscribed: guest.isSubscribed,
        payment_plan: plan,
        billing_name: wantsInvoice ? billingName.trim() || guestName : undefined,
        billing_gstin: wantsInvoice ? gstinValue : undefined,
      },
    });
    // Booking as a guest created an account and signed it in.
    if (!wasSignedIn) {
      markSignedIn();
      dispatch(fetchUser());
    }
    return data;
  };

  const pay = async () => {
    if (wantsInvoice && !GSTIN.test(gstinValue)) {
      setError("Enter a valid 15-character GSTIN for the tax invoice, or untick the invoice box.");
      return;
    }
    setError(null);
    setAccountExists(false);
    setStatus("starting");
    try {
      const key = JSON.stringify([plan, wantsInvoice && gstinValue, billingName]);
      if (created.current?.key !== key) created.current = { key, data: await createBooking() };
      const { booking: saved, payment } = created.current.data;

      setStatus("paying");
      const response = await openRazorpay({
        payment,
        description: `${booking.roomName} · ${booking.hotelName}`,
        prefill: { name: guestName, email: guest.email, contact: guest.phone },
        notes: { booking_id: saved._id },
      });
      if (!response) {
        setStatus("idle");
        return;
      }
      setStatus("verifying");
      try {
        await api.post("/payments/razorpay/verify", response);
        onPaid(saved._id, payment.amount / 100);
      } catch (err) {
        setError(errorMessage(err, "We received your payment but could not confirm it. Contact support with your booking ID."));
        setStatus("idle");
      }
    } catch (err) {
      const code = (err as { response?: { data?: { code?: string } } })?.response?.data?.code;
      if (code === "account_exists") setAccountExists(true);
      setError(errorMessage(err, "Could not start the payment."));
      setStatus("idle");
    }
  };

  const busy = status !== "idle";

  return (
    <div>
      <h2 className="mb-2 text-2xl font-semibold text-hotel-ink">Payment</h2>
      <p className="mb-6 text-gray-600">
        Pay securely with UPI, card, netbanking or a wallet. You'll get your confirmation right after paying.
      </p>

      {deposit && total != null && (
        <fieldset className="mb-6">
          <legend className="mb-3 text-sm font-medium text-gray-900">How would you like to pay?</legend>
          <RadioGroup value={plan} onValueChange={(value) => setPlan(value as "full" | "deposit")} className="grid gap-3 sm:grid-cols-2">
            {[
              { value: "full", title: `Pay ${formatPrice(total)} now`, detail: "Nothing more to pay at the hotel." },
              {
                value: "deposit",
                title: `Pay ${formatPrice(deposit.amount)} now`,
                detail: `${deposit.percent}% to hold the room; pay ${formatPrice(total - deposit.amount)} at the hotel.`,
              },
            ].map((option) => (
              <Label
                key={option.value}
                htmlFor={`plan-${option.value}`}
                className="flex cursor-pointer gap-3 rounded-lg border p-4 font-normal hover:border-gray-300 has-[[data-state=checked]]:border-hotel-blue has-[[data-state=checked]]:bg-hotel-light-blue/40"
              >
                <RadioGroupItem id={`plan-${option.value}`} value={option.value} className="mt-0.5" disabled={busy} />
                <span>
                  <span className="block font-medium text-gray-900">{option.title}</span>
                  <span className="mt-0.5 block text-sm text-gray-600">{option.detail}</span>
                </span>
              </Label>
            ))}
          </RadioGroup>
        </fieldset>
      )}

      <div className="mb-6 rounded-lg border p-4">
        <div className="flex items-start gap-3">
          <Checkbox id="gst-invoice" checked={wantsInvoice} onCheckedChange={(v) => setWantsInvoice(v === true)} disabled={busy} className="mt-0.5" />
          <Label htmlFor="gst-invoice" className="cursor-pointer font-normal">
            <span className="block font-medium text-gray-900">I need a GST invoice</span>
            <span className="mt-0.5 block text-sm text-gray-600">For business travel. Your company name and GSTIN are printed on the invoice.</span>
          </Label>
        </div>
        {wantsInvoice && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="billing-name">Company name</Label>
              <Input id="billing-name" className="mt-1.5" value={billingName} onChange={(e) => setBillingName(e.target.value)} placeholder="As registered for GST" autoComplete="organization" />
            </div>
            <div>
              <Label htmlFor="billing-gstin">GSTIN</Label>
              <Input
                id="billing-gstin"
                className="mt-1.5 uppercase"
                value={gstin}
                maxLength={15}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="22AAAAA0000A1Z5"
                aria-invalid={gstinInvalid}
                aria-describedby={gstinInvalid ? "gstin-error" : undefined}
              />
              {gstinInvalid && <p id="gstin-error" className="mt-1 text-xs text-red-600">A GSTIN has 15 characters, like 22AAAAA0000A1Z5.</p>}
            </div>
          </div>
        )}
      </div>

      <div className="mb-6 flex items-center justify-between rounded-lg border bg-gray-50 p-4">
        <div>
          <p className="text-sm text-gray-500">Amount due now</p>
          <p className="text-2xl font-semibold tabular-nums text-hotel-ink">{dueNow != null ? formatPrice(dueNow) : "—"}</p>
          {plan === "deposit" && deposit && total != null && (
            <p className="mt-0.5 text-xs text-gray-500">Then {formatPrice(total - deposit.amount)} at the hotel</p>
          )}
        </div>
        <ShieldCheck className="h-8 w-8 text-emerald-600" aria-hidden />
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
          {accountExists && (
            <Button asChild size="sm" variant="outline" className="ml-3 bg-white">
              <Link to="/signin" state={{ from: "/checkout" }}>Sign in</Link>
            </Button>
          )}
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="outline" onClick={onBack} disabled={busy}>
          Back
        </Button>
        <Button className="bg-hotel-blue hover:bg-hotel-dark-blue" onClick={pay} disabled={busy || dueNow == null}>
          {busy ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {status === "verifying" ? "Confirming payment…" : status === "paying" ? "Waiting for payment…" : "Starting…"}
            </>
          ) : (
            <>
              <Lock className="mr-2 h-4 w-4" />
              Pay {dueNow != null ? formatPrice(dueNow) : ""}
            </>
          )}
        </Button>
      </div>
      <p className="mt-4 text-center text-xs text-gray-500">
        Payments are processed by Razorpay. We never see your card details.
        {!hasSession() && " We'll create an account with your email so you can manage this booking."}
      </p>
    </div>
  );
};
