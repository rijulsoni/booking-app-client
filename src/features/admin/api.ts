import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type {
  AdminBooking,
  AdminHotel,
  AdminRoom,
  AdminUser,
  BookingStatus,
  DashboardData,
  HotelInput,
  OccupancyData,
  Paginated,
  ReportData,
  RoomClosure,
  RoomInput,
  RoomRate,
  UserRole,
} from "./types";

export const adminKeys = {
  all: ["admin"] as const,
  dashboard: () => [...adminKeys.all, "dashboard"] as const,
  bookings: (params: BookingQuery) => [...adminKeys.all, "bookings", params] as const,
  hotels: () => [...adminKeys.all, "hotels"] as const,
  rooms: (hotelId: string) => [...adminKeys.all, "rooms", hotelId] as const,
  users: (params: UserQuery) => [...adminKeys.all, "users", params] as const,
  rates: (roomId: string) => [...adminKeys.all, "rates", roomId] as const,
  closures: (roomId: string) => [...adminKeys.all, "closures", roomId] as const,
  occupancy: (hotelId: string, from: string, days: number) => [...adminKeys.all, "occupancy", hotelId, from, days] as const,
  report: (params: ReportQuery) => [...adminKeys.all, "report", params] as const,
};

/* ---------- Seasonal prices and closed dates ---------- */

export const useRoomRates = (roomId?: string) =>
  useQuery({
    queryKey: adminKeys.rates(roomId ?? ""),
    queryFn: async () => (await api.get<RoomRate[]>(`/admin/rooms/${roomId}/rates`)).data,
    enabled: Boolean(roomId),
  });

export const useRoomClosures = (roomId?: string) =>
  useQuery({
    queryKey: adminKeys.closures(roomId ?? ""),
    queryFn: async () => (await api.get<RoomClosure[]>(`/admin/rooms/${roomId}/closures`)).data,
    enabled: Boolean(roomId),
  });

/** Create or delete a rate ("rates") or closure ("closures") for a room. */
export const useRoomSchedule = (roomId: string, kind: "rates" | "closures") => {
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: adminKeys.all });
  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) => api.post(`/admin/rooms/${roomId}/${kind}`, { [kind === "rates" ? "rate" : "closure"]: body }),
    onSuccess,
  });
  const remove = useMutation({ mutationFn: (id: string) => api.delete(`/admin/rooms/${roomId}/${kind}/${id}`), onSuccess });
  return { create, remove };
};

/* ---------- Occupancy and reports ---------- */

export const useOccupancy = (hotelId: string, from: string, days: number) =>
  useQuery({
    queryKey: adminKeys.occupancy(hotelId, from, days),
    queryFn: async () => (await api.get<OccupancyData>("/admin/occupancy", { params: { hotel_id: hotelId, from, days } })).data,
    enabled: Boolean(hotelId),
    placeholderData: keepPreviousData,
  });

export interface ReportQuery {
  from: string;
  to: string;
  hotel_id?: string;
}

export const useReport = (params: ReportQuery) =>
  useQuery({
    queryKey: adminKeys.report(params),
    queryFn: async () => (await api.get<ReportData>("/admin/reports", { params })).data,
    placeholderData: keepPreviousData,
  });

/* ---------- Dashboard ---------- */

export const useDashboard = () =>
  useQuery({
    queryKey: adminKeys.dashboard(),
    queryFn: async () => (await api.get<DashboardData>("/admin/dashboard")).data,
  });

/* ---------- Bookings ---------- */

export interface BookingQuery {
  page: number;
  status?: BookingStatus;
  q?: string;
}

export const useAdminBookings = (params: BookingQuery) =>
  useQuery({
    queryKey: adminKeys.bookings(params),
    queryFn: async () =>
      (await api.get<Paginated & { bookings: AdminBooking[] }>("/admin/bookings", { params })).data,
    placeholderData: keepPreviousData,
  });

export const useUpdateBookingStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: BookingStatus }) =>
      api.patch<AdminBooking>(`/admin/bookings/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

/* ---------- Hotels ---------- */

export const useAdminHotels = () =>
  useQuery({
    queryKey: adminKeys.hotels(),
    queryFn: async () => (await api.get<AdminHotel[]>("/admin/hotels")).data,
  });

export const useSaveHotel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, hotel }: { id?: string; hotel: HotelInput }) =>
      id ? api.put(`/hotels/${id}`, { hotel }) : api.post("/hotels", { hotel }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

export const useDeleteHotel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/hotels/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

/* ---------- Rooms ---------- */

export const useHotelRooms = (hotelId: string) =>
  useQuery({
    queryKey: adminKeys.rooms(hotelId),
    queryFn: async () => (await api.get<AdminRoom[]>(`/hotels/${hotelId}/rooms`)).data,
    enabled: Boolean(hotelId),
  });

export const useSaveRoom = (hotelId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, room }: { id?: string; room: RoomInput }) =>
      id ? api.put(`/hotels/${hotelId}/rooms/${id}`, { room }) : api.post(`/hotels/${hotelId}/rooms`, { room }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

export const useDeleteRoom = (hotelId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/hotels/${hotelId}/rooms/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
};

/* ---------- Users (super admin) ---------- */

export interface UserQuery {
  page: number;
  role?: UserRole;
  q?: string;
}

export const useAdminUsers = (params: UserQuery) =>
  useQuery({
    queryKey: adminKeys.users(params),
    queryFn: async () => (await api.get<Paginated & { users: AdminUser[] }>("/admin/users", { params })).data,
    placeholderData: keepPreviousData,
  });

export const useUpdateUserRole = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) => api.patch(`/admin/users/${id}`, { role }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [...adminKeys.all, "users"] }),
  });
};
