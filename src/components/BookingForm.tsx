import { useAppDispatch } from "@/redux/hooks";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { setBookingDetails } from "@/redux/slices/bookingSlice";
import { useNavigate } from "react-router-dom";
import StayDatePicker from "@/components/StayDatePicker";
import { useRoomAvailability } from "@/lib/queries";
import type { Room } from "@/types/models";
import { formatPrice, nightlyRate } from "@/lib/money";
import { useQuote } from "@/lib/quote";
import PriceBreakdown from "@/components/PriceBreakdown";
import { Loader2, ShieldCheck } from "lucide-react";
import { formatDate } from "@/lib/dateFormat";

interface BookingFormProps {
    rooms: Room[];
    selectedRoom: string | null;
    setSelectedRoom: (roomId: string | null) => void;
    checkIn: Date | undefined;
    setCheckIn: (date: Date | undefined) => void;
    checkOut: Date | undefined;
    setCheckOut: (date: Date | undefined) => void;
    guests: string;
    setGuests: (guests: string) => void;
    hotelId: string | undefined;
    hotelName: string | undefined;
    className?: string;
    hideRoomSelector?: boolean;
    roomsPending?: boolean;
    roomsError?: boolean;
    onRetryRooms?: () => void;
}

const BookingForm = ({
    rooms,
    selectedRoom,
    setSelectedRoom,
    checkIn,
    setCheckIn,
    checkOut,
    setCheckOut,
    guests,
    setGuests,
    hotelId,
    hotelName,
    className = "lg:w-1/3",
    hideRoomSelector = false,
    roomsPending = false,
    roomsError = false,
    onRetryRooms,
}: BookingFormProps) => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const selectedRoomDetails = rooms?.find((room) => room._id === selectedRoom);
    const quote = useQuote(hotelId, selectedRoom, checkIn, checkOut);
    const availability = useRoomAvailability(hotelId, selectedRoom);
    const tooManyGuests = Boolean(selectedRoomDetails && Number(guests) > Number(selectedRoomDetails.capacity));

    const handleBooking = () => {
        if (!selectedRoomDetails || !checkIn || !checkOut || !quote.data) {
            toast.error("Choose a room and your dates first");
            return;
        }
        // No account needed: guests can check out with just an email (an account is created at payment).
        dispatch(setBookingDetails({
            hotelId: hotelId ?? null,
            hotelName: hotelName ?? null,
            roomId: selectedRoomDetails._id,
            roomName: selectedRoomDetails.name,
            roomType: selectedRoomDetails.room_type,
            roomImage: selectedRoomDetails.image ?? null,
            checkIn: format(checkIn, "yyyy-MM-dd"),
            checkOut: format(checkOut, "yyyy-MM-dd"),
            guests,
            quote: quote.data,
        }));
        navigate("/checkout");
    };

    if (!rooms?.length) {
        return (
            <div className={className}>
                <div className="rounded-2xl border border-gray-200 bg-white p-5 text-sm text-gray-600 shadow-sm">
                    {roomsPending ? <div aria-label="Loading rooms" className="space-y-3"><Loader2 className="h-5 w-5 animate-spin text-hotel-blue" /><div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" /><div className="h-10 animate-pulse rounded bg-gray-100" /></div> : roomsError ? <>We couldn’t load rooms right now. <Button variant="link" className="px-1" onClick={onRetryRooms}>Try again</Button></> : "No room types are currently listed at this hotel."}
                </div>
            </div>
        );
    }

    return (
        <div className={className} id="booking-form">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6 lg:sticky lg:top-6">
                <h2 className="mb-4 text-xl font-semibold tracking-tight text-hotel-ink">Check availability</h2>

                <div className="space-y-4">
                    {!hideRoomSelector && <div>
                        <label htmlFor="booking-room" className="block text-sm font-medium text-gray-700 mb-1">Room</label>
                        <Select value={selectedRoom ?? undefined} onValueChange={setSelectedRoom}>
                            <SelectTrigger id="booking-room">
                                <SelectValue placeholder="Choose a room" />
                            </SelectTrigger>
                            <SelectContent>
                                {rooms.map((room) => (
                                    <SelectItem key={room._id} value={room._id.toString()} disabled={room.availability === false}>
                                        {room.name} · {formatPrice(nightlyRate(room.price, room.discount))}/night{room.availability === false ? " · Sold out for these dates" : ""}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>}

                    <div>
                        <span className="mb-1 block text-sm font-medium text-gray-700">Dates</span>
                        <StayDatePicker
                            soldOut={availability.data?.sold_out}
                            maxNights={availability.data?.max_nights}
                            prices={availability.data?.prices}
                            checkIn={checkIn}
                            checkOut={checkOut}
                            onChange={(from, to) => {
                                setCheckIn(from);
                                setCheckOut(to);
                            }}
                        />
                        {availability.isError && <p role="status" className="mt-2 text-xs text-amber-800">Sold-out nights couldn’t load. We’ll still confirm availability for the dates you choose.</p>}
                    </div>

                    <div>
                        <label htmlFor="booking-guests" className="block text-sm font-medium text-gray-700 mb-1">Guests</label>
                        <Select value={guests} onValueChange={setGuests}>
                            <SelectTrigger id="booking-guests">
                                <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                                {[1, 2, 3, 4, 5, 6].map((n) => (
                                    <SelectItem key={n} value={String(n)}>
                                        {n} {n === 1 ? "guest" : "guests"}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {tooManyGuests && (
                            <p className="mt-1 text-xs text-red-600">This room fits up to {selectedRoomDetails.capacity} guests.</p>
                        )}
                    </div>

                    {quote.isFetching && !quote.data && (
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Loader2 className="h-4 w-4 animate-spin" /> Working out your price…
                        </div>
                    )}
                    {quote.isError && <div role="alert" className="text-sm text-red-600">Could not get a price for these dates. <Button variant="link" className="h-auto px-1 py-0 text-red-700" onClick={() => quote.refetch()}>Try again</Button></div>}
                    {!quote.data && !quote.isFetching && !quote.isError && (
                        <p className="text-xs leading-5 text-gray-500">
                            {hideRoomSelector ? "Choose your dates to see the total before you reserve." : "Choose a room and dates to see the total before you reserve."}
                        </p>
                    )}
                    {quote.data && !quote.data.available && (
                        <p role="alert" className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                            This room is sold out for some of these nights. Try other dates{hideRoomSelector ? "" : " or another room"}.
                        </p>
                    )}
                    {quote.data?.available && <PriceBreakdown quote={quote.data} className="rounded-md bg-gray-50 p-4" />}
                    {quote.data?.available && quote.data.cancellation && (
                        <div className="flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-xs leading-5 text-emerald-900">
                            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                            <span>{quote.data.cancellation.refundable ? `Free cancellation until ${formatDate(quote.data.cancellation.free_until)}.` : `Free cancellation ends ${quote.data.cancellation.free_cancellation_hours} hours before check-in; this stay is now non-refundable.`} The exact refund amount is shown again before you confirm a cancellation.</span>
                        </div>
                    )}

                    <Button
                        onClick={handleBooking}
                        className="w-full bg-hotel-blue hover:bg-hotel-dark-blue text-white"
                        disabled={!selectedRoom || !checkIn || !checkOut || !quote.data?.available || tooManyGuests}
                    >
                        {quote.data?.available ? `Reserve · ${formatPrice(quote.data.total)}` : "Reserve"}
                    </Button>
                    <p className="text-center text-xs text-gray-500">You won't be charged until the payment step.</p>
                </div>
            </div>
        </div>
    );
};

export default BookingForm;
