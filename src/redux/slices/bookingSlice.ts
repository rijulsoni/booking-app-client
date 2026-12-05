import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Quote } from "@/lib/quote";

/** The stay being checked out. Dates are "yyyy-MM-dd" strings so the store stays serialisable. */
export interface BookingState {
  hotelId: string | null;
  hotelName: string | null;
  roomId: string | null;
  roomName: string | null;
  roomType: string | null;
  roomImage: string | null;
  checkIn: string | null;
  checkOut: string | null;
  guests: string;
  /** Server quote shown before payment; the server re-prices when the booking is created. */
  quote: Quote | null;
}

const initialState: BookingState = {
  hotelId: null,
  hotelName: null,
  roomId: null,
  roomName: null,
  roomType: null,
  roomImage: null,
  checkIn: null,
  checkOut: null,
  guests: "1",
  quote: null,
};

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    setBookingDetails(state, action: PayloadAction<Partial<BookingState>>) {
      return { ...state, ...action.payload };
    },
    clearBooking() {
      return initialState;
    },
  },
});

export const { setBookingDetails, clearBooking } = bookingSlice.actions;
export default bookingSlice.reducer;
