import React from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Check, CalendarDays, MapPin, Users } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/dateFormat";
import { formatPrice } from "@/lib/money";

interface ConfirmationSectionProps {
  bookingNumber: string;
  hotelName: string;
  roomName: string;
  guests: number;
  checkIn: string;
  checkOut: string;
  guestName: string;
  email: string;
  total: number;
  /** What the guest still owes at the hotel (part-payment bookings). */
  balanceDue?: number;
  onDone: () => void;
}

export const ConfirmationSection: React.FC<ConfirmationSectionProps> = ({
  bookingNumber,
  hotelName,
  roomName,
  guests,
  checkIn,
  checkOut,
  guestName,
  email,
  total,
  balanceDue = 0,
  onDone,
}) => {
  const navigate = useNavigate();
  
  React.useEffect(() => {
    // Clear checkout progress from localStorage upon successful booking
    localStorage.removeItem('checkoutProgress');
  }, []);
  
  return (
    <div className="text-center py-4">
      <motion.div 
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 mb-6"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
      >
        <Check className="h-10 w-10 text-green-600" />
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-3xl text-hotel-ink mb-3">
          Booking Confirmed!
        </h2>
        
        <Badge variant="outline" className="mb-6 bg-green-50 text-green-700 border-green-200 hover:bg-green-50">
          Booking ID {bookingNumber}
        </Badge>
        
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          Thank you for your reservation, <strong>{guestName}</strong>. A confirmation email has been sent to <strong>{email}</strong>.
        </p>
      </motion.div>
      
      <motion.div 
        className="bg-hotel-light-blue rounded-lg p-6 max-w-md mx-auto mb-8 border border-hotel-blue/10 shadow-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="space-y-4 text-left">
          <div className="flex items-start">
            <MapPin className="h-5 w-5 text-hotel-ink mr-2 mt-0.5" />
            <div>
              <span className="text-sm text-gray-500 block">Hotel:</span>
              <p className="font-medium">{hotelName}</p>
            </div>
          </div>
          
          <div className="flex items-start">
            <CalendarDays className="h-5 w-5 text-hotel-ink mr-2 mt-0.5" />
            <div>
              <span className="text-sm text-gray-500 block">Stay:</span>
              <p className="font-medium">{formatDate(checkIn)} to {formatDate(checkOut)}</p>
            </div>
          </div>

          <div className="flex items-start">
            <Users className="h-5 w-5 text-hotel-ink mr-2 mt-0.5" />
            <div><span className="text-sm text-gray-500 block">Room and guests:</span><p className="font-medium">{roomName} · {guests} {guests === 1 ? "guest" : "guests"}</p></div>
          </div>
          
          <div className="flex items-start">
            <Check className="h-5 w-5 text-hotel-blue mr-2 mt-0.5" />
            <div>
              <span className="text-sm text-gray-500 block">Paid:</span>
              <p className="font-medium">{formatPrice(total)}</p>
              {balanceDue > 0 && <p className="text-sm text-gray-600">{formatPrice(balanceDue)} to pay at the hotel</p>}
            </div>
          </div>
        </div>
      </motion.div>
      
      <motion.div 
        className="flex flex-col sm:flex-row justify-center gap-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        <Button 
          onClick={() => { onDone(); navigate("/"); }}
          variant="outline"
          className="border-hotel-blue text-hotel-ink"
        >
          Back to Home
        </Button>
        <Button 
          onClick={() => { onDone(); navigate("/bookings"); }}
          className="bg-hotel-blue hover:bg-hotel-dark-blue text-white"
        >
          View My Bookings
        </Button>
      </motion.div>

      <motion.p 
        className="text-sm text-gray-500 mt-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
      >
        Need to modify your reservation? Visit the My Bookings page or contact our customer service.
      </motion.p>
    </div>
  );
};
