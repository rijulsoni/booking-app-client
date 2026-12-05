import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useHotels } from "@/lib/queries";

const DestinationSection = () => {
  const hotels = useHotels().data ?? [];
  const places = [...new Map(
    hotels
      .filter((hotel) => hotel.city?.trim())
    .map((hotel): [string, typeof hotel] => [hotel.city.trim().toLowerCase(), hotel])
  ).values()].slice(0, 4);

  if (!places.length) return null;

  return (
    <section className="travel-destinations" aria-labelledby="destination-heading">
      <div className="travel-section-heading">
        <div>
          <span className="travel-kicker">BROWSE BY PLACE</span>
          <h2 id="destination-heading">Explore destinations.</h2>
          <p>Choose a city to see the stays available there.</p>
        </div>
        <Link className="travel-text-link" to="/hotels">All stays <ArrowUpRight size={16} /></Link>
      </div>
      <div className="travel-destinations__grid">
        {places.map((hotel) => (
          <Link to={`/hotels?destination=${encodeURIComponent(hotel.city)}`} state={{ destination: hotel.city }} className="travel-destination" key={hotel._id}>
            <img src={hotel.image || "/images/fallback-hotel.svg"} alt={`${hotel.city}, ${hotel.country}`} />
            <span className="travel-destination__shade" />
            <span className="travel-destination__copy"><strong>{hotel.city}</strong><small>{hotel.country}</small></span>
            <span className="travel-destination__arrow"><ArrowUpRight size={17} /></span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default DestinationSection;
