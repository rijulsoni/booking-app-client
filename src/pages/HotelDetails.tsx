import { usePageMeta } from "@/hooks/use-page-meta";
import { nightlyRate } from "@/lib/money";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { useHotel, useRooms } from "@/lib/queries";
import { useStayParams } from "@/lib/stay";
import { useParams, Link, useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import BookingForm from "@/components/BookingForm";
import HotelHeader from "@/components/HotelHeader";
import HotelGallery from "@/components/HotelGallery";
import HotelInfoTabs from "@/components/HotelInfoTabs";
import { trackHotelView } from "@/lib/guest-lists";
import HotelLocationMap from "@/components/HotelLocationMap";
import GuestReviews from "@/components/GuestReviews";

const HotelDetails = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [selectedRoom, setSelectedRoom] = useState<string | null>(() => searchParams.get("room"));
  // Dates and guests live in the URL, so they arrive from search and travel on to the room page.
  const { checkIn, checkOut, guests, setCheckIn, setCheckOut, setGuests, query: stayLink } = useStayParams();
  const hotelListParams = new URLSearchParams();
  const destination = searchParams.get("destination");
  if (destination) hotelListParams.set("destination", destination);
  if (stayLink) new URLSearchParams(stayLink.slice(1)).forEach((value, key) => hotelListParams.set(key, value));
  const hotelListQuery = hotelListParams.toString();
  const hotelListUrl = `/hotels${hotelListQuery ? `?${hotelListQuery}` : ""}`;

  const hotelQuery = useHotel(id);
  useEffect(() => { if (id) trackHotelView(id); }, [id]);
  const hotel = hotelQuery.data?.hotel ?? null;
  const amenities = hotelQuery.data?.amenities ?? null;
  const loading = hotelQuery.isPending && Boolean(id);
  const error = hotelQuery.isError;
  usePageMeta(
    hotel ? `${hotel.name}, ${hotel.city}` : hotelQuery.isError ? "Stay not found" : undefined,
    hotel ? `${hotel.name} in ${hotel.city}, ${hotel.state}. ${hotel.description ?? ""}` : undefined,
    hotel?.image
  );

  // Room availability is for the dates the guest picked (tonight until they pick).
  const stay = checkIn && checkOut && checkOut > checkIn ? [format(checkIn, "yyyy-MM-dd"), format(checkOut, "yyyy-MM-dd")] : null;
  const roomsQuery = useRooms(id, stay?.[0], stay?.[1]);
  const rooms = roomsQuery.data ?? [];

  const bookableRooms = stay ? rooms.filter((room) => room.availability) : rooms;
  const startingPrice = bookableRooms.length > 0 ? Math.min(...bookableRooms.map((room) => nightlyRate(room.price, room.discount))) : null;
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

  if (!hotel) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold text-hotel-ink mb-4">{error ? "We couldn’t load this stay" : "Stay not found"}</h2>
            <p className="text-gray-600 mb-6">{error ? "Please try again in a moment, or browse other available stays." : "This stay may have been removed. Browse other available stays instead."}</p>
            <Button asChild className="bg-hotel-blue hover:bg-hotel-dark-blue">
              <Link to="/hotels">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Browse stays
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
          <Link to={hotelListUrl} className="mb-4 inline-flex items-center text-sm text-hotel-blue hover:underline">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to all hotels
          </Link>

          {/* Hotel Header */}
          <HotelHeader hotel={hotel} startingPrice={startingPrice} />

          {/* Hotel Gallery */}
          <HotelGallery hotel={hotel} />

          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
            {/* Put booking first on mobile; keep it beside hotel details on desktop. */}
            <BookingForm
              className="order-1 lg:order-2"
              rooms={rooms}
              roomsPending={roomsQuery.isPending}
              roomsError={roomsQuery.isError}
              onRetryRooms={() => roomsQuery.refetch()}
              selectedRoom={selectedRoom}
              setSelectedRoom={setSelectedRoom}
              checkIn={checkIn}
              setCheckIn={setCheckIn}
              checkOut={checkOut}
              setCheckOut={setCheckOut}
              guests={guests}
              setGuests={setGuests}
              hotelId={id}
              hotelName={hotel?.name}
            />
            <HotelInfoTabs
              datesChosen={Boolean(stay)}
              stayLink={hotelListQuery ? `?${hotelListQuery}` : ""}
              className="order-2 min-w-0 lg:order-1"
              selectedRoom={selectedRoom}
              setSelectedRoom={setSelectedRoom}
              hotel={hotel}
              amenities={amenities}
              rooms={rooms}
              roomsPending={roomsQuery.isPending}
              roomsError={roomsQuery.isError}
              onRetryRooms={() => roomsQuery.refetch()}
            />
          </div>
          <GuestReviews hotelId={hotel._id} />
          <HotelLocationMap hotel={hotel} />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default HotelDetails;
