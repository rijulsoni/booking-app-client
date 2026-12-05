import { usePageMeta } from "@/hooks/use-page-meta";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useSelector } from "react-redux";
import { ShieldCheck } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useAppDispatch } from "@/redux/hooks";
import { RootState } from "@/redux/store/store";
import { clearBooking, setBookingDetails, type BookingState } from "@/redux/slices/bookingSlice";
import { CheckoutStepper } from "@/components/checkout/CheckoutStepper";
import { GuestInfoForm } from "@/components/checkout/GuestInfoForm";
import { RazorpayPaymentForm, type GuestDetails } from "@/components/checkout/RazorpayPaymentForm";
import { ConfirmationSection } from "@/components/checkout/ConfirmationSection";
import { BookingSummary } from "@/components/checkout/BookingSummary";
import { formatDate } from "@/lib/dateFormat";
import VerifyEmailNotice from "@/components/VerifyEmailNotice";
import { stayQuery } from "@/lib/stay";

const steps = [
  { id: 1, name: "Review" },
  { id: 2, name: "Guest info" },
  { id: 3, name: "Payment" },
  { id: 4, name: "Confirmation" },
];

// The stay and guest details survive a page refresh for this browser tab only.
const STAY_KEY = "checkoutBooking";
const GUEST_KEY = "checkoutGuest";

const emptyGuest: GuestDetails = { firstName: "", lastName: "", email: "", phone: "", specialRequests: "", isSubscribed: false };

const readSession = <T,>(key: string): T | null => {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

const Checkout = () => {
  usePageMeta("Checkout");
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const booking = useSelector((state: RootState) => state.booking);
  const { userInfo } = useSelector((state: RootState) => state.user);
  const [currentStep, setCurrentStep] = useState(0);
  const [guest, setGuest] = useState<GuestDetails>(() => readSession<GuestDetails>(GUEST_KEY) ?? emptyGuest);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);
  const [paidNow, setPaidNow] = useState(0);

  // Restore the stay after a refresh, or save it when arriving from a hotel page.
  useEffect(() => {
    if (booking.roomId) {
      sessionStorage.setItem(STAY_KEY, JSON.stringify(booking));
    } else {
      const saved = readSession<BookingState>(STAY_KEY);
      if (saved?.roomId) dispatch(setBookingDetails(saved));
    }
  }, [booking, dispatch]);

  // Prefill the guest from the signed-in account.
  useEffect(() => {
    if (!userInfo || guest.email) return;
    const [firstName = "", ...rest] = (userInfo.name ?? "").split(" ");
    setGuest((g) => ({ ...g, firstName, lastName: rest.join(" "), email: userInfo.email, phone: userInfo.mobile_number ?? "" }));
  }, [userInfo, guest.email]);

  useEffect(() => {
    if (!confirmedId) sessionStorage.setItem(GUEST_KEY, JSON.stringify(guest));
  }, [guest, confirmedId]);

  const go = (step: number) => {
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePaid = (bookingId: string, paid: number) => {
    setPaidNow(paid);
    queryClient.invalidateQueries({ queryKey: ["bookings"] });
    queryClient.invalidateQueries({ queryKey: ["rooms"] });
    setConfirmedId(bookingId);
    sessionStorage.removeItem(STAY_KEY);
    sessionStorage.removeItem(GUEST_KEY);
    go(3);
  };

  if (!booking.roomId || !booking.quote) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="container mx-auto flex flex-grow flex-col items-center justify-center px-4 py-16 text-center">
          <h1 className="mb-3 text-2xl font-semibold text-hotel-ink">Nothing to check out yet</h1>
          <p className="mb-6 max-w-md text-gray-600">Pick a room and your dates on a hotel page, then press Reserve.</p>
          <Button asChild className="bg-hotel-blue hover:bg-hotel-dark-blue">
            <Link to="/hotels">Browse hotels</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.2 } },
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Header />
      <main className="container mx-auto flex-grow px-4 py-8">
        <h1 className="mb-8 text-center text-3xl font-semibold tracking-tight text-hotel-ink md:text-4xl">
          {confirmedId ? "You're all set" : "Complete your booking"}
        </h1>

        {userInfo?.email_verified === false && !confirmedId && (
          <VerifyEmailNotice email={userInfo.email} className="mx-auto mb-6 max-w-3xl" />
        )}

        <CheckoutStepper steps={steps} currentStep={currentStep} setCurrentStep={(s: number) => !confirmedId && s < currentStep && go(s)} />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className={confirmedId ? "lg:col-span-3" : "lg:col-span-2"}>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial="initial"
                animate="animate"
                exit="exit"
                variants={pageVariants}
                className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                {currentStep === 0 && (
                  <div>
                    <h2 className="mb-2 text-2xl font-semibold text-hotel-ink">Review your stay</h2>
                    <p className="mb-6 text-gray-600">Check the details below before you continue.</p>
                    <dl className="mb-6 grid grid-cols-1 gap-4 rounded-lg border bg-gray-50 p-5 sm:grid-cols-2">
                      {[
                        ["Hotel", booking.hotelName],
                        ["Room", `${booking.roomName} · ${booking.roomType}`],
                        ["Check-in", formatDate(booking.checkIn!)],
                        ["Check-out", formatDate(booking.checkOut!)],
                        ["Guests", booking.guests],
                        ["Nights", booking.quote.nights],
                      ].map(([label, value]) => (
                        <div key={label as string}>
                          <dt className="text-sm text-gray-500">{label}</dt>
                          <dd className="font-medium text-gray-900">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="flex justify-between">
                      <Button variant="outline" asChild>
                        <Link to={`/hotels/${booking.hotelId}${stayQuery(booking.checkIn, booking.checkOut, booking.guests)}`}>Change</Link>
                      </Button>
                      <Button className="bg-hotel-blue hover:bg-hotel-dark-blue" onClick={() => go(1)}>
                        Continue
                      </Button>
                    </div>
                  </div>
                )}

                {currentStep === 1 && (
                  <GuestInfoForm
                    onNext={() => go(2)}
                    onBack={() => go(0)}
                    formData={guest}
                    updateFormData={(data) => setGuest((g) => ({ ...g, ...data }))}
                  />
                )}

                {currentStep === 2 && (
                  <RazorpayPaymentForm booking={booking} guest={guest} onBack={() => go(1)} onPaid={handlePaid} />
                )}

                {currentStep === 3 && confirmedId && (
                  <ConfirmationSection
                    bookingNumber={confirmedId}
                    hotelName={booking.hotelName ?? ""}
                    roomName={booking.roomName ?? ""}
                    guests={Number(booking.guests)}
                    checkIn={booking.checkIn!}
                    checkOut={booking.checkOut!}
                    guestName={`${guest.firstName} ${guest.lastName}`.trim()}
                    email={guest.email}
                    total={paidNow || booking.quote.total}
                    balanceDue={paidNow ? Math.max(0, Math.round((booking.quote.total - paidNow) * 100) / 100) : 0}
                    onDone={() => dispatch(clearBooking())}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {!confirmedId && (
            <aside className="self-start lg:sticky lg:top-8">
              <BookingSummary booking={booking} />
              <div className="mt-4 flex gap-3 rounded-lg border border-hotel-blue/15 bg-hotel-light-blue p-4 text-sm text-gray-600">
                <ShieldCheck className="h-5 w-5 shrink-0 text-hotel-blue" aria-hidden />
                <p>
                  <span className="font-medium text-hotel-ink">Secure payment.</span> You pay at the payment step, through
                  Razorpay{booking.quote.deposit ? `, in full or ${booking.quote.deposit.percent}% now and the rest at the hotel` : ""}.
                </p>
              </div>
              <div className="mt-3 rounded-lg border bg-white p-4 text-sm text-gray-600">
                <span className="font-medium text-hotel-ink">Cancellation terms</span>
                <p className="mt-1">{booking.quote.cancellation?.refundable ? `Free cancellation until ${formatDate(booking.quote.cancellation.free_until)}.` : `This stay is non-refundable under the ${booking.quote.cancellation?.free_cancellation_hours ?? 48}-hour policy.`} Review the refund amount before cancelling from My Bookings.</p>
              </div>
            </aside>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;
