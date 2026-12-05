import type { User, UserRole } from "@/redux/slices/userSlice";

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed" | "expired";
export const BOOKING_STATUSES: BookingStatus[] = ["pending", "confirmed", "cancelled", "completed", "expired"];

export interface Paginated {
  current_page: number;
  total_pages: number;
  total_count: number;
}

export interface AdminBooking {
  id: string;
  status: BookingStatus;
  check_in: string;
  check_out: string;
  nights: number | null;
  guests: number | null;
  total_price: number | null;
  guest_name: string | null;
  guest_email: string | null;
  hotel: { id: string; name: string; city: string } | null;
  room: { id: string; name: string; room_type: string } | null;
  created_at: string;
}

export interface DashboardData {
  totals: {
    revenue: number;
    bookings: number;
    upcoming_check_ins: number;
    hotels: number;
    rooms: number;
    users: number | null;
  };
  bookings_by_status: { status: BookingStatus; count: number }[];
  revenue_by_month: { month: string; revenue: number; bookings: number }[];
  top_hotels: { hotel_id: string; name: string | null; revenue: number; bookings: number }[];
  recent_bookings: AdminBooking[];
}

export interface HotelFeatures {
  gym?: boolean;
  swimming_pool?: boolean;
  spa?: boolean;
  restaurant?: boolean;
  bar?: boolean;
  parking?: boolean;
  conference_room?: boolean;
  business_center?: boolean;
  elevator?: boolean;
  cctv_cameras?: boolean;
  reception?: boolean;
  security?: boolean;
  daily_housekeeping?: boolean;
  card_payment?: boolean;
}

export interface AdminHotel {
  _id: string;
  name: string;
  user_id: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zip: string;
  rating: number;
  description: string;
  isFeatured?: boolean;
  image?: string | null;
  gallery_images?: string[] | null;
  starting_price: number | null;
  rooms_count: number;
  latitude?: number | null;
  longitude?: number | null;
  check_in_time?: string | null;
  check_out_time?: string | null;
  policies?: string[] | null;
  gstin?: string | null;
  deposit_percent?: number | null;
}

export type HotelInput = Omit<AdminHotel, "_id" | "user_id" | "starting_price" | "rooms_count"> & {
  features_attributes?: HotelFeatures;
};

export type RoomType = "Standard" | "Deluxe" | "Suite";
export const ROOM_TYPES: RoomType[] = ["Standard", "Deluxe", "Suite"];

export interface AdminRoom {
  _id: string;
  hotel_id: string;
  name: string;
  room_number: number;
  price: number;
  description: string;
  capacity: number;
  adults: number;
  children: number;
  room_type: RoomType;
  discount: number | null;
  is_featured: boolean | null;
  units?: number | null;
  weekend_price?: number | null;
  image?: string | null;
  gallery_images?: string[] | null;
  availability?: boolean;
}

export type RoomInput = Omit<AdminRoom, "_id" | "hotel_id" | "availability">;

export interface RoomRate {
  _id: string;
  name: string;
  starts_on: string;
  ends_on: string;
  price: number;
}

export interface RoomClosure {
  _id: string;
  starts_on: string;
  ends_on: string;
  reason?: string | null;
}

export interface OccupancyNight {
  date: string;
  booked: number;
  closed: boolean;
  closure_reason?: string | null;
  guests: { id: string; name: string; status: string; arriving: boolean }[];
}

export interface OccupancyData {
  from: string;
  to: string;
  dates: string[];
  rooms: { id: string; name: string; units: number; nights: OccupancyNight[] }[];
}

export interface ReportData {
  from: string;
  to: string;
  room_nights_available: number;
  room_nights_sold: number;
  occupancy: number | null;
  room_revenue: number;
  adr: number | null;
  revpar: number | null;
  cancellations: number;
  daily: { date: string; nights: number; revenue: number }[];
}

export type AdminUser = User;
export type { UserRole };
