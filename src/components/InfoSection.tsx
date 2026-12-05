import { BadgeCheck, BedDouble, MapPin, WalletCards } from "lucide-react";

const highlights = [
  { icon: MapPin, title: "Search by destination", detail: "Start with the city you want to visit" },
  { icon: BedDouble, title: "Compare real rooms", detail: "See photos, capacity, and amenities" },
  { icon: WalletCards, title: "Know the total", detail: "Review the price before you pay" },
  { icon: BadgeCheck, title: "Book with clarity", detail: "Your stay details stay visible at checkout" },
];

const InfoSection = () => (
  <section className="travel-promises" aria-label="Booking with StayAweigh">
    <div className="travel-promises__inner">
      {highlights.map(({ icon: Icon, title, detail }) => (
        <div className="travel-promise" key={title}>
          <span className="travel-promise__icon"><Icon size={19} /></span>
          <span><strong>{title}</strong><small>{detail}</small></span>
        </div>
      ))}
    </div>
  </section>
);

export default InfoSection;
