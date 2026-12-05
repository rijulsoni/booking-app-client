import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { Loader2 } from "lucide-react";
import { RootState } from "@/redux/store/store";
import { isAdmin } from "@/redux/slices/userSlice";
import { hasSession } from "@/lib/auth";

interface PrivateRouteProps {
  /** Only allow hotel admins and super admins. */
  adminOnly?: boolean;
  /** Only allow super admins. */
  superAdminOnly?: boolean;
}

const FullPageSpinner = () => (
  <div className="flex min-h-screen items-center justify-center">
    <Loader2 className="h-8 w-8 animate-spin text-hotel-blue" />
  </div>
);

const PrivateRoute = ({ adminOnly = false, superAdminOnly = false }: PrivateRouteProps) => {
  const { userInfo, status } = useSelector((state: RootState) => state.user);
  const location = useLocation();

  if (!userInfo) {
    // A saved token means the profile is still loading (App fetches it on start).
    if (hasSession() && status !== "failed") return <FullPageSpinner />;
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  }

  if (adminOnly && !isAdmin(userInfo)) {
    return <Navigate to="/" replace />;
  }

  if (superAdminOnly && userInfo.role !== "super_admin") {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
};

export default PrivateRoute;
