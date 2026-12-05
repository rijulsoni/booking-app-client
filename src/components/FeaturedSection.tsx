import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import HotelCard from "./HotelCard";
import { useFeaturedHotels, useHotels } from "@/lib/queries";

const FeaturedSection = () => {
  const [showAll, setShowAll] = useState(false);
  const featured = useFeaturedHotels();
  const all = useHotels();
  const featuredHotels = featured.data ?? [];
  const hotels = all.data ?? [];
  const isLoading = featured.isPending || all.isPending;
  const hasFeaturedHotels = Boolean(featuredHotels.length);
  const stays = hasFeaturedHotels ? featuredHotels : hotels;
  const displayHotels = showAll ? stays : stays.slice(0, 3);


  return (
    <section className="travel-stays" id="stays">
      <div className="travel-section-heading">
        <div>
          <span className="travel-kicker">A GOOD PLACE TO START</span>
          <h2>{hasFeaturedHotels ? "Stays worth the trip." : "Find your next favorite stay."}</h2>
          <p>{hasFeaturedHotels ? "Handpicked places with a little something extra." : "Explore available stays and find the right place for your trip."}</p>
        </div>
        <Link className="travel-text-link" to="/hotels">See all stays <ArrowRight size={16} /></Link>
      </div>

      <div className="travel-stays__grid">
        {isLoading && !stays.length ? Array.from({ length: 3 }).map((_, index) => (
          <div className="travel-stay-skeleton" key={index}><Skeleton className="h-64 w-full rounded-2xl" /><Skeleton className="mt-4 h-5 w-2/3" /><Skeleton className="mt-2 h-4 w-1/2" /></div>
        )) : displayHotels.map((hotel) => <HotelCard key={hotel._id} {...hotel} />)}
        {!isLoading && !stays.length && <p className="travel-stays__empty">No stays are available right now. Please check back soon.</p>}
      </div>
      {stays.length > 3 && !isLoading && (
        <div className="travel-stays__more"><Button variant="outline" className="travel-outline-button" onClick={() => setShowAll(!showAll)}>{showAll ? "Show fewer stays" : "Show more stays"}</Button></div>
      )}
    </section>
  );
};

export default FeaturedSection;
