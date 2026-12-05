import { Link, NavLink, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowLeft, BarChart3, BedDouble, CalendarCheck, CalendarRange, Hotel, LayoutDashboard, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RootState } from "@/redux/store/store";
import { titleCase } from "./format";

const NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/admin/occupancy", label: "Occupancy", icon: CalendarRange },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  { to: "/admin/hotels", label: "Hotels & rooms", icon: Hotel },
  { to: "/admin/users", label: "Users", icon: Users, superAdminOnly: true },
];

const AdminLayout = () => {
  const { userInfo } = useSelector((state: RootState) => state.user);
  const items = NAV.filter((item) => !item.superAdminOnly || userInfo?.role === "super_admin");

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
      isActive ? "bg-hotel-blue text-white" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
    );

  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      <aside className="border-b bg-white md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-5 py-4 md:block">
          <Link to="/" className="flex items-center gap-2">
            <BedDouble className="h-6 w-6 text-hotel-blue" />
            <span className="text-lg font-semibold text-hotel-blue">StayAweigh</span>
          </Link>
          <p className="text-xs text-muted-foreground md:mt-1">{titleCase(userInfo?.role ?? "")}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0" aria-label="Admin">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              <span className="whitespace-nowrap">{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="hidden px-3 md:absolute md:bottom-4 md:block md:w-60">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            <ArrowLeft className="h-4 w-4" /> Back to site
          </Link>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
