import { usePageMeta } from "@/hooks/use-page-meta";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, Luggage } from "lucide-react";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingCard } from "@/components/bookings/BookingCard";
import { useMyBookings } from "@/lib/queries";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { cn } from "@/lib/utils";
import type { Booking } from "@/types/models";

type Group = "upcoming" | "past" | "cancelled";

const GROUPS: { id: Group; label: string; empty: string }[] = [
  { id: "upcoming", label: "Upcoming", empty: "No upcoming trips. Your next stay will show up here once it's booked." },
  { id: "past", label: "Past", empty: "No past stays yet. After a stay you can download its confirmation and leave a review here." },
  { id: "cancelled", label: "Cancelled", empty: "No cancelled bookings." },
];

const groupOf = (booking: Booking): Group | null => {
  if (booking.status === "cancelled") return "cancelled";
  if (booking.status === "expired") return null;
  if (booking.status === "completed") return "past";
  // Confirmed or awaiting payment: upcoming until check-out day has passed.
  return differenceInCalendarDays(parseISO(booking.check_out), new Date()) >= 0 ? "upcoming" : "past";
};

const MyBookings = () => {
  usePageMeta("My bookings");
  const bookingsQuery = useMyBookings();
  const [chosen, setChosen] = useState<Group | null>(null);

  const groups = useMemo(() => {
    const result: Record<Group, Booking[]> = { upcoming: [], past: [], cancelled: [] };
    for (const booking of bookingsQuery.data ?? []) {
      const group = groupOf(booking);
      if (group) result[group].push(booking);
    }
    const by = (b: Booking) => parseISO(b.check_in).getTime();
    result.upcoming.sort((a, b) => by(a) - by(b)); // soonest first
    result.past.sort((a, b) => by(b) - by(a)); // most recent first
    result.cancelled.sort((a, b) => by(b) - by(a));
    return result;
  }, [bookingsQuery.data]);

  // Open on upcoming trips if there are any, otherwise on past stays.
  const active: Group = chosen ?? (groups.upcoming.length || !groups.past.length ? "upcoming" : "past");
  const list = groups[active];
  const total = groups.upcoming.length + groups.past.length + groups.cancelled.length;

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Header />
      <main className="container mx-auto max-w-5xl flex-1 px-4 py-8 md:py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="travel-kicker">YOUR TRIPS</span>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-hotel-ink md:text-4xl">My bookings</h1>
            {!bookingsQuery.isPending && total > 0 && (
              <p className="mt-2 text-sm text-gray-600">
                {groups.upcoming.length} upcoming · {groups.past.length} past · {groups.cancelled.length} cancelled
              </p>
            )}
          </div>
          <Button asChild className="bg-hotel-blue hover:bg-hotel-dark-blue">
            <Link to="/hotels">Find a stay</Link>
          </Button>
        </div>

        {bookingsQuery.isPending ? (
          <div className="space-y-4" aria-label="Loading your bookings">
            <Skeleton className="h-10 w-80" />
            {[0, 1, 2].map((item) => <Skeleton key={item} className="h-44 w-full rounded-xl" />)}
          </div>
        ) : bookingsQuery.isError ? (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
            <h2 className="text-lg font-semibold text-hotel-ink">We couldn't load your trips</h2>
            <p className="mt-2 text-sm text-gray-600">Your bookings are safe. Try loading them again.</p>
            <Button className="mt-5" variant="outline" onClick={() => bookingsQuery.refetch()}>Try again</Button>
          </div>
        ) : total === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <Luggage className="mx-auto h-10 w-10 text-hotel-blue" aria-hidden />
            <h2 className="mt-4 text-xl font-semibold text-hotel-ink">No trips yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">When you book a stay, its dates, confirmation and cancellation options will be here.</p>
            <Button asChild className="mt-6 bg-hotel-blue hover:bg-hotel-dark-blue"><Link to="/hotels">Browse hotels</Link></Button>
          </div>
        ) : (
          <>
            <div role="tablist" aria-label="Booking groups" className="mb-6 inline-flex rounded-lg border bg-white p-1">
              {GROUPS.map((group) => (
                <button
                  key={group.id}
                  role="tab"
                  type="button"
                  aria-selected={active === group.id}
                  aria-controls="booking-list"
                  onClick={() => setChosen(group.id)}
                  className={cn(
                    "rounded-md px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hotel-blue",
                    active === group.id ? "bg-hotel-blue text-white" : "text-gray-700 hover:bg-gray-100"
                  )}
                >
                  {group.label}
                  <span className={cn("ml-1.5 tabular-nums", active === group.id ? "text-white/80" : "text-gray-500")}>{groups[group.id].length}</span>
                </button>
              ))}
            </div>

            <div id="booking-list" role="tabpanel" className="space-y-4">
              {list.length ? (
                list.map((booking) => <BookingCard key={booking._id} {...booking} />)
              ) : (
                <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center text-sm text-gray-600">
                  <CalendarCheck className="mx-auto mb-3 h-8 w-8 text-gray-400" aria-hidden />
                  {GROUPS.find((g) => g.id === active)?.empty}
                </div>
              )}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default MyBookings;
