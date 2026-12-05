import { useAppDispatch } from "@/redux/hooks";
import { Link } from "react-router-dom";
import { ArrowUpRight, BedDouble, Menu, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import UserAvatar from "./UserAvatar";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store/store";
import { signOut } from "@/redux/slices/userSlice";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const Header = () => {
  const { userInfo, status } = useSelector((state: RootState) => state.user);
  const navigation = useNavigate();
  const dispatch = useAppDispatch();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(signOut());
    navigation('/signin');
    toast.success('Logged out successfully');
  };

  return (
    <header className="travel-header">
      <div className="travel-header__inner">
        <Link to="/" className="travel-brand" aria-label="StayAweigh home">
          <span className="travel-brand__mark"><BedDouble size={19} strokeWidth={2.4} /></span>
          <span>stay<span className="travel-brand__light">aweigh</span></span>
        </Link>
        <nav className="travel-nav" aria-label="Main navigation">
          <Link to="/hotels">Find a stay</Link>
          <Link to="/deals">Offers</Link>
          <Link to="/saved">Saved stays</Link>
          <Link to="/about">Our story</Link>
          {userInfo && <Link to="/bookings">My bookings</Link>}
        </nav>
        <div className="travel-header__actions">
          {status === "loading" ? <Skeleton className="w-24 h-9" /> : userInfo ? <UserAvatar userInfo={userInfo} onLogout={handleLogout} /> : (
            <>
              <Link to="/signin" className="travel-login"><User size={16} /> Sign in</Link>
              <Link to="/register" className="travel-join">Join us <ArrowUpRight size={15} /></Link>
            </>
          )}
          <Button variant="ghost" size="icon" className="travel-menu min-[621px]:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><Menu size={21} /></Button>
        </div>
      </div>
      {menuOpen && <nav className="travel-mobile-nav" aria-label="Mobile navigation">
        <Link to="/hotels" onClick={() => setMenuOpen(false)}>Find a stay</Link>
        <Link to="/deals" onClick={() => setMenuOpen(false)}>Offers</Link>
        <Link to="/saved" onClick={() => setMenuOpen(false)}>Saved stays</Link>
        <Link to="/about" onClick={() => setMenuOpen(false)}>Our story</Link>
        {userInfo && <Link to="/bookings" onClick={() => setMenuOpen(false)}>My bookings</Link>}
        {!userInfo && <Link to="/signin" onClick={() => setMenuOpen(false)}>Sign in</Link>}
      </nav>}
    </header>
  );
};

export default Header;
