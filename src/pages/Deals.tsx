import { usePageMeta } from "@/hooks/use-page-meta";
import { Link } from "react-router-dom";
import { Percent, Users } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeImage from "@/components/SafeImage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFeaturedRooms } from "@/lib/queries";
import { formatPrice, nightlyRate } from "@/lib/money";

const Deals = () => {
  usePageMeta("Room deals", "Featured rooms with a discount on the nightly rate.");
  const rooms = useFeaturedRooms();
  const featuredRooms = rooms.data ?? [];
  const loading = rooms.isPending;
  const error = rooms.isError;
  const discountedRooms = featuredRooms.filter((room) => Number(room.discount) > 0);


  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow">
        <section className="bg-gradient-to-r from-[#101a2b] to-[#16325f] py-12 text-white md:py-16">
          <div className="container mx-auto px-4">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-[.14em] text-blue-100"><Percent size={16} /> Room offers</p>
            <h1 className="max-w-2xl text-3xl font-semibold tracking-tight md:text-5xl">A little more stay for your money.</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-white/75">Browse featured rooms with a current listed discount. Choose your dates to see the final price before booking.</p>
          </div>
        </section>

        <section className="container mx-auto px-4 py-10 md:py-14" aria-labelledby="deal-list-heading">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="deal-list-heading" className="text-2xl font-semibold tracking-tight text-hotel-ink">Featured rooms with a discount</h2>
              <p className="mt-2 text-sm text-gray-600">Discounts are applied to the room rate. Your date-specific total appears at checkout.</p>
            </div>
            <Button variant="outline" asChild><Link to="/hotels">Browse all stays</Link></Button>
          </div>

          {error ? (
            <div role="status" className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
              <p className="text-sm text-red-700">We couldn’t load room offers right now.</p>
              <Button variant="outline" className="mt-4" onClick={() => rooms.refetch()}>Try again</Button>
            </div>
          ) : loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[360px] rounded-2xl" />)}
            </div>
          ) : discountedRooms.length ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {discountedRooms.map((room) => (
                <Link key={room._id} to={`/hotels/${room.hotel_id}/room/${room._id}`} className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hotel-blue focus-visible:ring-offset-4">
                  <Card className="h-full overflow-hidden border-gray-200 transition-[box-shadow,transform] duration-200 group-hover:-translate-y-1 group-hover:shadow-lg">
                    <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                      <SafeImage size={480} src={room.image} alt={room.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                      <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-hotel-blue shadow-sm">{room.discount}% off</span>
                    </div>
                    <CardContent className="flex min-h-[172px] flex-col p-5">
                      <h3 className="text-lg font-semibold text-hotel-ink group-hover:text-hotel-blue">{room.name}</h3>
                      <p className="mt-2 flex items-center gap-2 text-sm text-gray-600"><Users size={15} /> Up to {room.capacity} {room.capacity === 1 ? "guest" : "guests"}</p>
                      <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                        <div>
                          <p className="text-xs text-gray-500">per night</p>
                          <p className="mt-1 flex items-baseline gap-2">
                            <strong className="text-xl text-hotel-ink">{formatPrice(nightlyRate(room.price, room.discount))}</strong>
                            <span className="text-sm text-gray-500 line-through">{formatPrice(room.price)}</span>
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-hotel-blue">View room →</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center">
              <h3 className="text-lg font-semibold text-hotel-ink">No discounted rooms right now</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">You can still browse all available stays. Room prices and availability are confirmed when you choose dates.</p>
              <Button asChild className="mt-5"><Link to="/hotels">Explore available stays</Link></Button>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Deals;
