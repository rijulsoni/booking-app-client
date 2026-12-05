import { usePageMeta } from "@/hooks/use-page-meta";
import RoomGallery from "@/components/RoomGallery";
import { useState } from "react";
import { useHotel, useRoom } from "@/lib/queries";
import { useStayParams } from "@/lib/stay";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Users, CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BookingForm from "@/components/BookingForm";
import { formatPrice, nightlyRate } from "@/lib/money";

const renderFeaturesList = (features: object | null | undefined) => {
  if (!features) return null;

  const featureNames: Record<string, string> = {
    air_conditioning: "Air Conditioning",
    attached_bathroom: "Attached Bathroom",
    balcony: "Balcony",
    double_bed: "Double Bed",
    geyser: "Geyser",
    heating: "Heating",
    king_bed: "King Bed",
    room_service: "Room Service",
    tv: "TV"
  };

  return (
    <div className="grid grid-cols-2 gap-3 mt-4">
      {Object.entries(features).map(([key, value]) => {
        if (key === "_id" || !value) return null;
        return (
          <div key={key} className="flex items-center">
            <CheckIcon className="h-4 w-4 text-hotel-blue mr-2" />
            <span className="text-gray-600">{featureNames[key] || key}</span>
          </div>
        );
      })}
    </div>
  );
};

const RoomDetails = () => {
  const { hotelId, roomId } = useParams();
  const [searchParams] = useSearchParams();
  const roomQuery = useRoom(hotelId, roomId);
  const room = roomQuery.data ?? null;
  const loading = roomQuery.isPending;
  const error = roomQuery.isError;
  const hotel = useHotel(hotelId).data?.hotel;
  usePageMeta(
    room ? `${room.name}${hotel ? ` at ${hotel.name}` : ""}` : error ? "Room not found" : undefined,
    room ? `${room.name}${hotel ? ` at ${hotel.name}, ${hotel.city}` : ""}. Up to ${room.capacity} guests. ${room.description ?? ""}` : undefined,
    room?.image
  );
  const { checkIn, checkOut, guests, setCheckIn, setCheckOut, setGuests, query: stayLink } = useStayParams();
  const roomBackParams = new URLSearchParams(stayLink.slice(1));
  const destination = searchParams.get("destination");
  if (destination) roomBackParams.set("destination", destination);
  const hotelUrl = `/hotels/${hotelId}${roomBackParams.size ? `?${roomBackParams.toString()}` : ""}`;


  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
            <div className="h-64 bg-gray-200 rounded mb-6"></div>
            <div className="h-4 bg-gray-200 rounded mb-2 w-full"></div>
            <div className="h-4 bg-gray-200 rounded mb-2 w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold text-hotel-ink mb-4">{error ? "We couldn’t load this room" : "Room not found"}</h2>
            <p className="text-gray-600 mb-6">{error ? "Please try again in a moment, or return to the hotel." : "This room may have been removed. Return to the hotel to explore other rooms."}</p>
            <Button asChild className="bg-hotel-blue hover:bg-hotel-dark-blue">
              <Link to={hotelUrl}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to hotel
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <div className="container mx-auto px-4 py-4 md:py-6">
          <Link to={hotelUrl} className="mb-4 inline-flex items-center text-sm text-hotel-blue hover:underline">
            <ArrowLeft className="h-4 w-4 mr-1" />
            {hotel?.name ? `Back to ${hotel.name}` : "Back to hotel"}
          </Link>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-8">
            {/* Room Image */}
            <div>
              <RoomGallery
                name={room.name}
                image={room.image}
                gallery={room.gallery_images}
                overlay={<>
                {room.discount > 0 && (
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-hotel-gold text-black border-0">
                      {room.discount}% OFF
                    </Badge>
                  </div>
                )}
                </>}
              />
            </div>

            {/* Room Details */}
            <div className="space-y-4 md:space-y-5">
              <div>
                <div className="flex justify-between items-start">
                  <h1 className="text-3xl font-bold text-hotel-ink">{room.name}</h1>
                </div>
                <p className="text-gray-600 mt-2">{room.description}</p>
              </div>

              <div className="flex items-center gap-4 text-gray-600">
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-1" />
                  <span>{room.capacity} guests max</span>
                </div>
                {room.adults !== undefined && room.children !== undefined && (
                  <div className="flex items-center gap-2">
                    <span>{room.adults} adults</span>
                    <span>•</span>
                    <span>{room.children} children</span>
                  </div>
                )}
              </div>

              <div>
                <h2 className="text-xl font-semibold text-hotel-ink mb-2">Room Amenities</h2>
                {renderFeaturesList(room.features)}
              </div>

              <div className="flex flex-wrap items-baseline gap-2 border-t pt-4">
                <span className="text-2xl font-semibold text-hotel-ink">
                  {formatPrice(nightlyRate(room.price, room.discount))}
                </span>
                {room.discount > 0 && (
                  <span className="text-base text-gray-400 line-through">{formatPrice(room.price)}</span>
                )}
                <span className="text-gray-600">/ night</span>
                <span className="ml-auto text-xs text-gray-500">+ GST and platform fee</span>
              </div>

              <BookingForm
                className="w-full"
                rooms={[room]}
                selectedRoom={room._id}
                setSelectedRoom={() => {}}
                checkIn={checkIn}
                setCheckIn={setCheckIn}
                checkOut={checkOut}
                setCheckOut={setCheckOut}
                guests={guests}
                setGuests={setGuests}
                hotelId={hotelId}
                hotelName={hotel?.name}
                hideRoomSelector
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RoomDetails;
