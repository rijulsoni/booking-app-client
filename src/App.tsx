import { useAppDispatch } from "@/redux/hooks";
import { lazy, Suspense, useEffect } from "react";
import { useSelector } from "react-redux";
import { Loader2 } from "lucide-react";

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { RootState } from "./redux/store/store";
import { fetchUser } from "./redux/slices/userSlice";
import { syncSavedHotels } from "./lib/guest-lists";
import PrivateRoute from "./pages/PrivateRoute";
import { hasSession } from "./lib/auth";

// The home page ships in the main bundle; every other page is downloaded when first opened.
const Hotels = lazy(() => import("./pages/Hotels"));
const HotelDetails = lazy(() => import("./pages/HotelDetails"));
const RoomDetails = lazy(() => import("./pages/RoomDetails"));
const Deals = lazy(() => import("./pages/Deals"));
const SavedStays = lazy(() => import("./pages/SavedStays"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Help = lazy(() => import("./pages/Help"));
const SignIn = lazy(() => import("./pages/SignIn"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));
const Checkout = lazy(() => import("./pages/Checkout"));
const MyBookings = lazy(() => import("./pages/MyBooking"));
const UserProfile = lazy(() => import("./pages/Profile"));
const EditProfile = lazy(() => import("./pages/EditProfile"));

// Admin pages are only downloaded by people who open the dashboard.
const AdminLayout = lazy(() => import("./features/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./features/admin/pages/DashboardPage"));
const AdminBookings = lazy(() => import("./features/admin/pages/BookingsPage"));
const AdminOccupancy = lazy(() => import("./features/admin/pages/OccupancyPage"));
const AdminReports = lazy(() => import("./features/admin/pages/ReportsPage"));
const AdminHotels = lazy(() => import("./features/admin/pages/HotelsPage"));
const AdminRooms = lazy(() => import("./features/admin/pages/RoomsPage"));
const AdminUsers = lazy(() => import("./features/admin/pages/UsersPage"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchOnWindowFocus: false, retry: 1 },
  },
});

const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center">
    <Loader2 className="h-8 w-8 animate-spin text-hotel-blue" />
  </div>
);

const App = () => {
  const dispatch = useAppDispatch();
  const { userInfo, status } = useSelector((state: RootState) => state.user);

  // Restore the session from a saved token once on start-up.
  useEffect(() => {
    if (hasSession() && !userInfo && status === "idle") {
      dispatch(fetchUser());
    }
  }, [userInfo, status, dispatch]);

  // Once signed in, merge this browser's saved stays with the account's.
  const userId = userInfo?._id;
  useEffect(() => {
    if (userId) syncSavedHotels();
  }, [userId]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/hotels" element={<Hotels />} />
            <Route path="/hotels/:id" element={<HotelDetails />} />
            <Route path="/hotels/:hotelId/room/:roomId" element={<RoomDetails />} />
            <Route path="/deals" element={<Deals />} />
            <Route path="/saved" element={<SavedStays />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/help" element={<Help />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            {/* Guests can check out without an account; one is created for them at payment. */}
            <Route path="/checkout" element={<Checkout />} />
            <Route element={<PrivateRoute />}>
            <Route path="/bookings" element={<MyBookings />} />
            <Route path="/profile" element={<UserProfile />} />
            <Route path="/profile/edit" element={<EditProfile />} />
            </Route>
            <Route element={<PrivateRoute adminOnly />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="occupancy" element={<AdminOccupancy />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="hotels" element={<AdminHotels />} />
                <Route path="hotels/:hotelId/rooms" element={<AdminRooms />} />
                <Route element={<PrivateRoute superAdminOnly />}>
                  <Route path="users" element={<AdminUsers />} />
                </Route>
              </Route>
            </Route>
            {/* Catch-all 404 route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
