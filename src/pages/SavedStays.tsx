import { usePageMeta } from "@/hooks/use-page-meta";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HotelCard from "@/components/HotelCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { clearSavedHotels, useHotelIds } from "@/lib/guest-lists";
import { useHotels } from "@/lib/queries";
import type { Hotel } from "@/types/models";

const SavedStays = () => {
  usePageMeta("Saved stays");
  const savedIds = useHotelIds();
  const query = useHotels();
  const hotelById = new Map((query.data ?? []).map((hotel) => [hotel._id, hotel] as const));
  const saved = savedIds.map((id) => hotelById.get(id)).filter((hotel): hotel is Hotel => hotel !== undefined);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="container mx-auto flex-1 px-4 py-10 md:py-14">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[.14em] text-hotel-blue">YOUR SHORTLIST</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-hotel-ink md:text-4xl">Saved stays</h1>
          <p className="mt-2 text-sm text-gray-600">Keep the places you like together while you compare.</p>
        </div>
        {query.isPending ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[360px] rounded-2xl" />)}</div>
        ) : query.isError ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-800">We couldn’t load your saved stays. Please try again.</div>
        ) : saved.length ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{saved.map((hotel) => <HotelCard key={hotel._id} {...hotel} />)}</div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center">
            <Heart className="mx-auto h-9 w-9 text-hotel-blue" />
            <h2 className="mt-4 text-xl font-semibold text-hotel-ink">Your shortlist is ready when you are</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">{savedIds.length ? "Some saved stays are no longer available. You can clear your shortlist or keep browsing." : "Tap the heart on any stay to save it here. Your shortlist stays on this device."}</p>
            {savedIds.length ? <Button variant="outline" className="mt-5" onClick={clearSavedHotels}>Clear shortlist</Button> : <Button asChild className="mt-5"><Link to="/hotels">Explore stays</Link></Button>}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default SavedStays;
