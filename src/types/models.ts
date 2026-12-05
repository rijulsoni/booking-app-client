// Shapes of the records the Rails API returns. Mongo ids come back as `_id` strings.

export interface Hotel {
  _id: string;
  name: string;
  user_id: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zip: string;
  rating: number;
  guest_rating?: number | null;
  review_count?: number;
  description: string;
  isFeatured?: boolean;
  amenities?: string[];
  gallery_images?: string[] | null;
  image?: string;
  starting_price?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  /** "14:00" */
  check_in_time?: string | null;
  check_out_time?: string | null;
  /** House rules, one per line. */
  policies?: string[] | null;
  gstin?: string | null;
  /** When set, guests may pay this percentage online and the rest at the hotel. */
  deposit_percent?: number | null;
  /** Confirmed bookings in the last 7 days (hotel page only). */
  recent_bookings?: number;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface RoomFeatures {
  tv: boolean;
  attached_bathroom: boolean;
  geyser: boolean;
  air_conditioning: boolean;
  heating: boolean;
  double_bed: boolean;
  king_bed: boolean;
  room_service: boolean;
  balcony: boolean;
}

export interface Room {
  _id: string;
  hotel_id: string;
  name: string;
  room_number: number;
  price: number;
  description: string;
  capacity: number;
  adults: number;
  children: number;
  room_type: string;
  discount?: number | null;
  is_featured?: boolean | null;
  features?: RoomFeatures | null;
  availability?: boolean;
  /** How many identical rooms of this type the hotel has. */
  units?: number;
  /** Units still free for the requested dates. */
  units_left?: number;
  /** List price on Friday and Saturday nights, if different. */
  weekend_price?: number | null;
  /** Total for the requested dates (when dates were sent). */
  stay_total?: number;
  stay_nights?: number;
  image?: string;
  gallery_images?: string[] | null;
}

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed" | "expired";

export interface Booking {
  _id: string;
  hotel_id: string;
  room_id: string;
  hotel: Hotel;
  room: Room;
  status: BookingStatus;
  check_in: string;
  check_out: string;
  guests: number;
  nights: number;
  total_price: number;
  guest_name: string;
  guest_email: string;
  guest_phone?: string;
  guest_special_requests?: string;
  razorpay_payment_id?: string | null;
  refund_amount?: number | null;
  refund_status?: string | null;
  cancellation_reason?: string | null;
  /** Only on confirmed bookings: what cancelling now would refund. */
  cancellation?: { free_cancellation_hours: number; free_until: string; refund_amount: number };
  review?: string | null;
  rating?: number | null;
  review_public?: boolean;
  payment_plan?: "full" | "deposit";
  amount_paid?: number;
  balance_due?: number;
  billing_name?: string | null;
  billing_gstin?: string | null;
  created_at?: string;
}

export interface HotelReview {
  id: string;
  rating: number;
  review: string;
  guest: string;
  room_name?: string | null;
  created_at?: string | null;
}

export interface HotelReviewsResult {
  reviews: HotelReview[];
  average_rating: number | null;
  review_count: number;
}
