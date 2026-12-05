/**
 * Server data, fetched and cached with react-query. Components call these hooks instead of
 * keeping copies of server data in Redux (Redux only holds the signed-in user and the
 * checkout draft). Pages that show the same data share one request and one cache entry.
 */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { Booking, Hotel, HotelReviewsResult, Room } from "@/types/models";

export type HotelAmenities = Record<string, boolean | string> | null;
export type RoomWithAvailability = Room & { availability?: boolean; units_left?: number };

export interface HotelSearchParams {
  destination?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number | string;
  max_price?: number;
  min_rating?: number;
  amenities?: string[];
  sort?: "recommended" | "price-asc" | "price-desc" | "rating";
  page?: number;
  per_page?: number;
}

export interface HotelSearchResult {
  hotels: Hotel[];
  current_page: number;
  total_pages: number;
  total_count: number;
  price_ceiling: number;
  available_amenities: Record<string, number>;
}

const get = async <T,>(url: string, params?: object) => (await api.get<T>(url, { params })).data;

export const queryKeys = {
  hotels: ["hotels"] as const,
  featuredHotels: ["hotels", "featured"] as const,
  hotel: (id: string) => ["hotels", id] as const,
  hotelReviews: (id: string) => ["hotels", id, "reviews"] as const,
  hotelSearch: (params: HotelSearchParams) => ["hotels", "search", params] as const,
  rooms: (hotelId: string, checkIn?: string, checkOut?: string) => ["rooms", hotelId, checkIn ?? null, checkOut ?? null] as const,
  room: (hotelId: string, roomId: string) => ["rooms", hotelId, "room", roomId] as const,
  featuredRooms: ["rooms", "featured"] as const,
  roomAvailability: (hotelId: string, roomId: string) => ["rooms", hotelId, "room", roomId, "availability"] as const,
  myBookings: ["bookings", "mine"] as const,
};

export const useHotels = () =>
  useQuery({
    queryKey: queryKeys.hotels,
    queryFn: async () => {
      const data = await get<Hotel[] | { hotels: Hotel[] }>("/hotels");
      return Array.isArray(data) ? data : data.hotels;
    },
    staleTime: 5 * 60_000,
  });

export const useFeaturedHotels = () =>
  useQuery({ queryKey: queryKeys.featuredHotels, queryFn: () => get<Hotel[]>("/hotels/featured_hotel"), staleTime: 5 * 60_000 });

export const useHotel = (id?: string) =>
  useQuery({
    queryKey: queryKeys.hotel(id ?? ""),
    queryFn: () => get<{ hotel: Hotel; amenities: HotelAmenities }>(`/hotels/${id}`),
    enabled: Boolean(id),
  });

export const useHotelReviews = (hotelId?: string) =>
  useQuery({
    queryKey: queryKeys.hotelReviews(hotelId ?? ""),
    queryFn: () => get<HotelReviewsResult>(`/hotels/${hotelId}/reviews`),
    enabled: Boolean(hotelId),
    staleTime: 60_000,
  });

/** Search with filters; keeps showing the previous page of results while the next one loads. */
export const useHotelSearch = (params: HotelSearchParams) =>
  useQuery({
    queryKey: queryKeys.hotelSearch(params),
    queryFn: () => get<HotelSearchResult>("/hotels/search", params),
    placeholderData: keepPreviousData,
  });

/** Rooms of a hotel; `availability` is for the stay (yyyy-MM-dd dates), or tonight without dates. */
export const useRooms = (hotelId?: string, checkIn?: string, checkOut?: string) =>
  useQuery({
    queryKey: queryKeys.rooms(hotelId ?? "", checkIn, checkOut),
    queryFn: () =>
      get<RoomWithAvailability[]>(`/hotels/${hotelId}/rooms`, checkIn && checkOut ? { check_in: checkIn, check_out: checkOut } : undefined),
    enabled: Boolean(hotelId),
  });

export const useRoom = (hotelId?: string, roomId?: string) =>
  useQuery({
    queryKey: queryKeys.room(hotelId ?? "", roomId ?? ""),
    queryFn: () => get<RoomWithAvailability>(`/hotels/${hotelId}/rooms/${roomId}`),
    enabled: Boolean(hotelId && roomId),
  });

/** Nights (yyyy-MM-dd) on which this room is sold out, for the next 180 days. */
export const useRoomAvailability = (hotelId?: string | null, roomId?: string | null) =>
  useQuery({
    queryKey: queryKeys.roomAvailability(hotelId ?? "", roomId ?? ""),
    queryFn: () => get<{ sold_out: string[]; max_nights: number; prices?: Record<string, number> }>(`/hotels/${hotelId}/rooms/${roomId}/availability`),
    enabled: Boolean(hotelId && roomId),
    staleTime: 60_000,
  });

export const useFeaturedRooms = () =>
  useQuery({ queryKey: queryKeys.featuredRooms, queryFn: () => get<Room[]>("/rooms/featured_room"), staleTime: 5 * 60_000 });

export const useMyBookings = (enabled = true) =>
  useQuery({ queryKey: queryKeys.myBookings, queryFn: () => get<Booking[]>("/bookings"), enabled });

/** Resolves to the server's message, which says how much (if anything) is refunded. */
export const useCancelBooking = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookingId: string) => (await api.put<{ message: string }>(`/bookings/${bookingId}/cancel`)).data.message,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myBookings });
      queryClient.invalidateQueries({ queryKey: ["rooms"] }); // the room is free again
    },
  });
};

export const useAddReview = (hotelId?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ bookingId, rating, review, isPublic }: { bookingId: string; rating: number; review: string; isPublic: boolean }) =>
      (await api.post(`/bookings/${bookingId}/add_review`, { rating, review, public: isPublic })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myBookings });
      if (hotelId) queryClient.invalidateQueries({ queryKey: queryKeys.hotelReviews(hotelId) });
    },
  });
};
