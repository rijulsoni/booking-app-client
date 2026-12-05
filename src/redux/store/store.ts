import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../slices/userSlice";
import bookingReducer from "../slices/bookingSlice";

// Redux holds only client state: who is signed in and the booking being checked out.
// Data from the API (hotels, rooms, bookings) is fetched and cached with react-query (see lib/queries.ts).
export const store = configureStore({
  reducer: {
    user: userReducer,
    booking: bookingReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
