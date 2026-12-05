import { Link } from "react-router-dom";
import { User as UserIcon, LogOut, LayoutDashboard, CalendarCheck } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { isAdmin, type User } from "@/redux/slices/userSlice";

interface UserAvatarProps {
  userInfo: User;
  onLogout: () => void;
}

const initials = (name?: string) =>
  name
    ? name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join("")
    : "U";

const UserAvatar = ({ userInfo, onLogout }: UserAvatarProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div
          role="button"
          tabIndex={0}
          className="relative h-8 w-8 rounded-full border-2 hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer overflow-hidden"
        >
          <Avatar className="h-8 w-8 rounded-full">
            <AvatarImage
              src={userInfo?.profile_picture_url}
              alt={userInfo?.name || "User"}
            />
            <AvatarFallback>
              {initials(userInfo?.name)}
            </AvatarFallback>
          </Avatar>
        </div>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56 bg-white" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">
              {userInfo?.name}
            </p>
            <p className="text-xs leading-none text-muted-foreground">
              {userInfo?.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isAdmin(userInfo) && (
          <DropdownMenuItem asChild>
            <Link to="/admin" className="flex items-center w-full">
              <LayoutDashboard className="mr-2 h-4 w-4" />
              <span>Admin dashboard</span>
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild>
          <Link to="/profile" className="flex items-center w-full">
            <UserIcon className="mr-2 h-4 w-4" />
            <span>Profile</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/bookings" className="flex items-center w-full">
            <CalendarCheck className="mr-2 h-4 w-4" />
            <span>My bookings</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout} className="cursor-pointer">
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserAvatar;