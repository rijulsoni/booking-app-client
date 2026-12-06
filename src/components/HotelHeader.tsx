import type { Hotel } from "@/types/models";
import { formatPrice } from "@/lib/money";
import { Flame, MapPin, Star } from "lucide-react";

const HotelHeader = ({ hotel, startingPrice }: { hotel: Hotel | null | undefined; startingPrice: number | null }) => {
  return (
    <div className="mb-4 flex flex-col items-start justify-between gap-3 md:mb-5 md:flex-row">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-hotel-ink md:text-3xl">{hotel.name}</h1>
        {hotel.rating && hotel.rating >= 1 ? <p className="mt-1 text-sm text-gray-600">{Math.round(hotel.rating)}-star hotel</p> : null}
        <div className="flex items-center mt-2">
          <div className="flex items-center">
            {hotel.review_count ? <><Star className="h-4 w-4 text-hotel-blue fill-hotel-blue mr-1" /><span className="font-semibold">{hotel.guest_rating?.toFixed(1)}</span><span className="ml-1 text-sm text-gray-500">({hotel.review_count} guest {hotel.review_count === 1 ? "review" : "reviews"})</span></> : <span className="text-sm text-gray-500">No guest reviews yet</span>}
          </div>
          <span className="mx-2 text-gray-300">|</span>
          <div className="flex items-center text-gray-600">
            <MapPin className="h-4 w-4 mr-1" />
            <span>{hotel.address}</span>
          </div>
        </div>
        {hotel.recent_bookings && hotel.recent_bookings >= 2 ? (
          <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
            <Flame className="h-3.5 w-3.5" aria-hidden /> Booked {hotel.recent_bookings} times in the last 7 days
          </p>
        ) : null}
      </div>
      {startingPrice != null && (
        <div className="md:text-right">
          <span className="text-sm text-gray-500">From </span>
          <span className="text-2xl font-semibold text-hotel-ink">{formatPrice(startingPrice)}</span>
          <span className="text-sm text-gray-500"> / night</span>
        </div>
      )}
    </div>
  );
};

export default HotelHeader;
