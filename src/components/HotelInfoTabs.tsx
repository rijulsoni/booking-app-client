import type { Hotel, Room } from "@/types/models";
import { formatPrice, nightlyRate } from "@/lib/money";
import SafeImage from "@/components/SafeImage";
// components/HotelInfoTabs.tsx
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { CheckIcon, Clock, Images, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

interface HotelInfoTabsProps {
    hotel: Hotel;
    amenities: Record<string, string | boolean> | null | undefined;
    rooms: (Room & { units_left?: number })[] | null;
    selectedRoom: string | null;
    setSelectedRoom: (room: string | null) => void;
    /** True once the guest has picked dates, so availability is for their stay rather than tonight. */
    datesChosen?: boolean;
    /** "?check_in=…" for the room links, so the chosen stay carries over. */
    stayLink?: string;
    roomsPending?: boolean;
    roomsError?: boolean;
    onRetryRooms?: () => void;
    className?: string;
}

const HotelInfoTabs = ({ hotel, amenities, rooms, selectedRoom, setSelectedRoom, datesChosen = false, stayLink = "", roomsPending = false, roomsError = false, onRetryRooms, className = "" }: HotelInfoTabsProps) => {
    return (
        <div className={`w-full ${className}`}>
            <Tabs defaultValue="overview">
                <TabsList className="mb-6">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="rooms">Rooms</TabsTrigger>
                    <TabsTrigger value="amenities">Amenities</TabsTrigger>
                    <TabsTrigger value="rules">House rules</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-0">
                    <div className="mb-6">
                        <h2 className="text-xl font-semibold text-hotel-ink mb-4">About This Hotel</h2>
                        <p className="text-gray-600">{hotel.description}</p>
                    </div>

                    <div className="mb-6">
                        <h2 className="text-xl font-semibold text-hotel-ink mb-4">Popular Amenities</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {amenities && typeof amenities === 'object' ? (
                                Object.entries(amenities)
                                    .filter(([key, value]) => value === true)
                                    .slice(0, 6)
                                    .map(([key, value], index) => (
                                        <div key={key + index} className="flex items-center">
                                            <CheckIcon className="h-4 w-4 text-hotel-blue mr-2" />
                                            <span className="text-gray-600">{key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</span> {/* Format key */}
                                        </div>
                                    ))
                            ) : (
                                <p className="text-gray-600">No amenities available</p>
                            )}
                        </div>
                    </div>

                </TabsContent>


                <TabsContent value="rooms" className="mt-0">
                    <h2 className="text-xl font-semibold text-hotel-ink mb-4">{datesChosen ? "Rooms for your dates" : "Room options"}</h2>
                    <div className="space-y-6">
                        {roomsPending ? (
                            <div className="space-y-4" aria-label="Loading rooms">{[0, 1].map((key) => <Skeleton key={key} className="h-48 rounded-2xl" />)}</div>
                        ) : roomsError ? (
                            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">We couldn’t load room availability. <Button variant="outline" size="sm" className="ml-2" onClick={onRetryRooms}>Try again</Button></div>
                        ) : rooms && rooms.length > 0 ? (
                            rooms.map((room) => (
                                    <article key={room._id} className="rounded-2xl border border-gray-200 bg-white p-4 flex flex-col md:flex-row gap-6 shadow-sm">
                                        <Link to={`/hotels/${room.hotel_id}/room/${room._id}${stayLink}`} className="relative md:w-1/3 shrink-0" aria-label={`See photos and details of ${room.name}`}>
                                            <SafeImage
                                                size={320}
                                                src={room.image}
                                                alt={room.name}
                                                className="w-full h-48 object-cover rounded-xl"
                                            />
                                            {(room.gallery_images?.length ?? 0) > 0 && (
                                                <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">
                                                    <Images className="h-3.5 w-3.5" aria-hidden /> {(room.gallery_images?.length ?? 0) + 1} photos
                                                </span>
                                            )}
                                        </Link>
                                        <div className="md:w-2/3 flex flex-col justify-between">
                                            <div>
                                                <Link to={`/hotels/${room.hotel_id}/room/${room._id}${stayLink}`} className="text-lg font-semibold text-hotel-ink hover:text-hotel-blue">{room.name}</Link>
                                                {datesChosen && room.availability && room.units_left != null && room.units_left <= 2 && (
                                                    <span className="ml-2 rounded bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                                                        {room.units_left === 1 ? "Last room for your dates" : `Only ${room.units_left} left for your dates`}
                                                    </span>
                                                )}
                                                <p className="text-gray-600 mt-1">{room.description}</p>
                                                <div className="flex items-center mt-2 text-gray-600">
                                                    <Users className="h-4 w-4 mr-1" />
                                                    <span>Up to {room.capacity} guests</span>
                                                </div>
                                                <div className="flex items-center mt-2 text-gray-600">
                                                    <Users className="h-4 w-4 mr-1" />
                                                    <span>{room.adults} adults</span>
                                                    {room.children > 0 && (
                                                        <>
                                                            / <span>{room.children} children</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                                                <div>
                                                    {room.discount ? (
                                                        <div className="text-sm">
                                                            <span className="line-through text-gray-500 mr-2">{formatPrice(room.price)}</span>
                                                            <span className="text-lg font-semibold text-green-600">
                                                                {formatPrice(nightlyRate(room.price, room.discount))}
                                                            </span>
                                                            <span className="text-sm text-gray-600"> / night</span>
                                                            <span className="ml-2 whitespace-nowrap text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                                                                {room.discount}% OFF
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <div>
                                                            <span className="text-lg font-semibold text-hotel-ink">{formatPrice(room.price)}</span>
                                                            <span className="text-sm text-gray-600"> / night</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {datesChosen && room.availability && room.stay_total != null && (
                                                    <p className="ml-auto text-right text-sm text-gray-600">
                                                        <span className="block font-semibold text-hotel-ink">{formatPrice(room.stay_total)}</span>
                                                        for {room.stay_nights} {room.stay_nights === 1 ? "night" : "nights"}, incl. GST
                                                    </p>
                                                )}
                                                <Button
                                                    variant={selectedRoom === room._id ? "secondary" : "default"}
                                                    className={selectedRoom === room._id ? "bg-gray-100" : "bg-hotel-blue hover:bg-hotel-dark-blue"}
                                                    onClick={() => {
                                                        setSelectedRoom(room._id);
                                                        document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' });
                                                    }}
                                                    disabled={datesChosen && !room.availability}
                                                >
                                                    {datesChosen && !room.availability ? 'Sold out for your dates' : selectedRoom === room._id ? 'Selected' : datesChosen ? 'Reserve' : 'Choose this room'}
                                                </Button>

                                            </div>
                                        </div>
                                    </article>
                            ))
                        ) : (
                            <p className="rounded-xl border border-dashed p-6 text-sm text-gray-600">No room types are listed for this stay yet.</p>
                        )}
                    </div>
                </TabsContent>



                <TabsContent value="amenities" className="mt-0">
                    <h2 className="text-xl font-semibold text-hotel-ink mb-4">All Amenities</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4">
                        {amenities && typeof amenities === 'object' ? (
                            Object.entries(amenities)
                                .filter(([key, value]) => value === true)
                                .map(([key, value], index) => (
                                    <div key={key + index} className="flex items-center">
                                        <CheckIcon className="h-4 w-4 text-hotel-blue mr-2" />
                                        <span className="text-gray-600">{key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</span> {/* Format key */}
                                    </div>
                                ))
                        ) : (
                            <p className="text-gray-600">No amenities available</p>
                        )}
                    </div>
                </TabsContent>
                <TabsContent value="rules" className="mt-0">
                    <h2 className="text-xl font-semibold text-hotel-ink mb-4">House rules</h2>
                    <dl className="mb-6 grid max-w-md grid-cols-2 gap-4">
                        {[["Check-in", `From ${hotel.check_in_time || "14:00"}`], ["Check-out", `Until ${hotel.check_out_time || "11:00"}`]].map(([label, value]) => (
                            <div key={label} className="rounded-xl border p-4">
                                <dt className="flex items-center gap-1.5 text-sm text-gray-500"><Clock className="h-4 w-4" aria-hidden /> {label}</dt>
                                <dd className="mt-1 font-semibold text-hotel-ink">{value}</dd>
                            </div>
                        ))}
                    </dl>
                    {hotel.policies?.length ? (
                        <ul className="space-y-3">
                            {hotel.policies.map((rule) => (
                                <li key={rule} className="flex gap-2 text-gray-600"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-hotel-blue" aria-hidden />{rule}</li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-600">The hotel hasn't listed any other rules. Ask at the front desk about anything specific.</p>
                    )}
                    {hotel.deposit_percent ? (
                        <p className="mt-6 rounded-lg bg-hotel-light-blue/60 p-4 text-sm text-gray-700">
                            <span className="font-medium text-hotel-ink">Pay at the hotel:</span> pay {hotel.deposit_percent}% online to hold your room and the rest when you arrive, or pay everything now.
                        </p>
                    ) : null}
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default HotelInfoTabs;
