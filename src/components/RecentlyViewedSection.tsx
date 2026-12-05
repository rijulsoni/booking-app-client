import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useHotelIds } from "@/lib/guest-lists";
import { useHotels } from "@/lib/queries";
import HotelCard from "@/components/HotelCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Hotel } from "@/types/models";

const RecentlyViewedSection = () => {
  const recentIds = useHotelIds("recent");
  const query = useHotels();
  if (!recentIds.length) return null;

  const hotelById = new Map((query.data ?? []).map((hotel) => [hotel._id, hotel] as const));
  const hotels = recentIds.map((id) => hotelById.get(id)).filter((hotel): hotel is Hotel => hotel !== undefined).slice(0, 4);
  if (!query.isPending && !hotels.length) return null;

  return (
    <section className="travel-stays" aria-labelledby="recent-heading">
      <div className="travel-section-heading">
        <div><span className="travel-kicker">PICK UP WHERE YOU LEFT OFF</span><h2 id="recent-heading">Recently viewed stays.</h2><p>Your recent hotel views, saved on this device.</p></div>
        <Link className="travel-text-link" to="/hotels">Browse all stays <ArrowRight size={16} /></Link>
      </div>
      <div className="travel-stays__grid">
        {query.isPending ? Array.from({ length: Math.min(recentIds.length, 3) }, (_, i) => <Skeleton key={i} className="h-[340px] rounded-2xl" />) : hotels.map((hotel) => <HotelCard key={hotel._id} {...hotel} />)}
      </div>
    </section>
  );
};

export default RecentlyViewedSection;
