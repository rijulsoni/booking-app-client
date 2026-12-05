
import { Link } from "react-router-dom";
import { BedDouble, ArrowUpRight } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-[#111820] text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand and About */}
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="mb-4 flex items-center gap-2.5" aria-label="StayAweigh home">
              <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-hotel-blue">
                <BedDouble className="h-[18px] w-[18px]" strokeWidth={2.4} />
              </span>
              <span className="text-xl font-extrabold tracking-tight">
                stay<span className="font-medium text-[#8fb2ff]">aweigh</span>
              </span>
            </Link>
            <p className="mb-4 text-gray-300">
              Find a stay that fits your trip, with clear availability and pricing before you book.
            </p>
          </div>
          
          {/* Quick Links */}
          <div className="col-span-1">
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/hotels" className="text-gray-300 hover:text-white transition-colors">Browse Hotels</Link></li>
              <li><Link to="/deals" className="text-gray-300 hover:text-white transition-colors">Special Offers</Link></li>
              <li><Link to="/bookings" className="text-gray-300 hover:text-white transition-colors">My Bookings</Link></li>
              <li><Link to="/about" className="text-gray-300 hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/help" className="text-gray-300 hover:text-white transition-colors">Help & FAQs</Link></li>
              <li><Link to="/contact" className="text-gray-300 hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>
          
          {/* Support */}
          <div className="col-span-1">
            <h3 className="mb-4 text-lg font-semibold">Need a hand?</h3>
            <ul className="space-y-2">
              <li><Link to="/help" className="text-gray-300 transition-colors hover:text-white">Help & FAQs</Link></li>
              <li><Link to="/contact" className="inline-flex items-center gap-1 text-gray-300 transition-colors hover:text-white">Contact support <ArrowUpRight className="h-3.5 w-3.5" /></Link></li>
            </ul>
          </div>
          
          {/* Trip planning */}
          <div className="col-span-1">
            <h3 className="mb-4 text-lg font-semibold">Plan your trip</h3>
            <ul className="space-y-2">
              <li><Link to="/hotels" className="text-gray-300 transition-colors hover:text-white">Browse stays</Link></li>
              <li><Link to="/saved" className="text-gray-300 transition-colors hover:text-white">Saved stays</Link></li>
              <li><Link to="/bookings" className="text-gray-300 transition-colors hover:text-white">Your bookings</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/20 mt-8 pt-8 text-center text-gray-300 text-sm">
          <p>&copy; {new Date().getFullYear()} StayAweigh. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
