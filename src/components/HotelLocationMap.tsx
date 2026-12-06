import { ExternalLink, MapPinned } from "lucide-react";
import type { Hotel } from "@/types/models";
import NearbyPlaces from "./NearbyPlaces";

const HotelLocationMap = ({ hotel }: { hotel: Hotel }) => {
  const location = [hotel.name, hotel.address, hotel.city, hotel.state, hotel.country, hotel.zip].filter(Boolean).join(", ");
  // Exact coordinates when the hotel has them; otherwise let Google find the address.
  const hasPoint = hotel.latitude != null && hotel.longitude != null;
  const query = hasPoint ? `${hotel.latitude},${hotel.longitude}` : encodeURIComponent(location);

  return (
    <section className="travel-location" aria-labelledby="hotel-location-heading">
      <div className="travel-location__heading">
        <div><span className="travel-kicker">PLAN YOUR ARRIVAL</span><h2 id="hotel-location-heading">Find your way to {hotel.name}.</h2><p>{[hotel.address, hotel.city, hotel.state, hotel.country, hotel.zip].filter(Boolean).join(", ")}</p></div>
        <a href={hasPoint ? `https://www.google.com/maps/dir/?api=1&destination=${query}` : `https://maps.google.com/?q=${query}`} target="_blank" rel="noreferrer"><MapPinned size={16} /> Open directions <ExternalLink size={14} /></a>
      </div>
      <div className="travel-location__frame"><iframe title={`Map showing ${hotel.name}`} src={`https://maps.google.com/maps?q=${query}&z=15&output=embed`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" /></div>
      {hasPoint && <NearbyPlaces hotelId={hotel._id} />}
    </section>
  );
};

export default HotelLocationMap;
