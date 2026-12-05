import { ArrowRight, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useFeaturedRooms } from "@/lib/queries";
import { formatPrice, nightlyRate } from "@/lib/money";
import SafeImage from "@/components/SafeImage";
import { Skeleton } from "@/components/ui/skeleton";

const FeaturedRooms = () => {
  const query = useFeaturedRooms();
  const rooms = (query.data ?? []).slice(0, 3);

  if (!query.isPending && !rooms.length && !query.isError) return null;

  return (
    <section className="travel-rooms" aria-labelledby="featured-rooms-heading">
      <div className="travel-rooms__inner">
        <div className="travel-section-heading">
          <div>
            <span className="travel-kicker">ROOMS TO MAKE YOURS</span>
            <h2 id="featured-rooms-heading">A closer look at the stay.</h2>
            <p>See the room, guest capacity, and nightly price before you choose.</p>
          </div>
          <Link className="travel-text-link" to="/deals">Explore room offers <ArrowRight size={16} /></Link>
        </div>

        {query.isPending ? (
          <div className="travel-rooms__grid" aria-label="Loading featured rooms">
            {Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-[340px] rounded-2xl" />)}
          </div>
        ) : query.isError ? (
          <div className="travel-stays__empty" role="status">Featured rooms aren’t available right now. Browse all stays to explore more options.</div>
        ) : (
          <div className="travel-rooms__grid">
            {rooms.map((room) => (
              <Link className="travel-room" to={`/hotels/${room.hotel_id}/room/${room._id}`} key={room._id}>
                <div className="travel-room__image">
                  <SafeImage src={room.image} alt={room.name} size={480} />
                  {Number(room.discount) > 0 && <span className="travel-room__discount">{room.discount}% off</span>}
                </div>
                <div className="travel-room__body">
                  <div className="travel-room__top"><span>FEATURED ROOM</span><ArrowRight size={17} aria-hidden="true" /></div>
                  <h3>{room.name}</h3>
                  <p className="travel-room__capacity"><Users size={15} /> Up to {room.capacity} {room.capacity === 1 ? "guest" : "guests"}</p>
                  <div className="travel-room__price"><span>per night</span><strong>{formatPrice(nightlyRate(room.price, room.discount))}</strong>{Number(room.discount) > 0 && <del>{formatPrice(room.price)}</del>}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedRooms;
