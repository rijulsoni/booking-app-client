import { ArrowRight, BadgePercent } from "lucide-react";
import { Link } from "react-router-dom";
import { useFeaturedRooms } from "@/lib/queries";

/** A small, current offer teaser derived from the same room records as the deals page. */
const SpecialOffers = () => {
  const query = useFeaturedRooms();
  const discounted = (query.data ?? []).filter((room) => Number(room.discount) > 0);

  if (!discounted.length) return null;
  const bestDiscount = Math.max(...discounted.map((room) => Number(room.discount) || 0));

  return (
    <section className="travel-offer" aria-label="Current room discounts">
      <div className="travel-offer__inner">
        <span className="travel-offer__icon"><BadgePercent size={22} /></span>
        <div className="travel-offer__copy">
          <span>ROOM OFFERS</span>
          <h2>Save up to {bestDiscount}% on selected rooms.</h2>
          <p>{discounted.length} featured {discounted.length === 1 ? "room has" : "rooms have"} a listed discount. Check dates to see your stay total.</p>
        </div>
        <Link className="travel-offer__link" to="/deals">See discounted rooms <ArrowRight size={17} /></Link>
      </div>
    </section>
  );
};

export default SpecialOffers;
