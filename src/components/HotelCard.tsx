import { useState } from "react";
import { Heart, MapPin, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { formatPrice } from "@/lib/money";
import { toggleSavedHotel, useHotelIds } from "@/lib/guest-lists";
import SafeImage from "@/components/SafeImage";

interface HotelCardProps {
  _id: string;
  name: string;
  image?: string;
  description?: string;
  starting_price?: number | null;
  rating?: number;
  guest_rating?: number | null;
  review_count?: number;
  address?: string;
  city?: string;
  country?: string;
  amenities?: string[];
  tags?: string[];
  /** "?check_in=…" so the hotel page opens with the searched stay. */
  stayLink?: string;
}

const title = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

const HotelCard = ({ _id, name, image, description, guest_rating, review_count = 0, address, city, country, starting_price, amenities = [], tags = [], stayLink = "" }: HotelCardProps) => {
  const savedIds = useHotelIds();
  const saved = savedIds.includes(_id);
  const [imageLoaded, setImageLoaded] = useState(false);
  const location = [city, country].filter(Boolean).join(", ") || address;

  const toggleSaved = () => {
    toggleSavedHotel(_id);
    toast.success(saved ? "Removed from saved stays" : "Saved for later");
  };

  return (
    <article className="travel-stay-card">
      <div className="travel-stay-card__image-wrap">
        <Link to={`/hotels/${_id}${stayLink}`} aria-label={`View ${name}`}>
          <SafeImage size={480} src={image} alt={name} className={`travel-stay-card__image ${imageLoaded ? "is-loaded" : "is-loading"}`} onLoad={() => setImageLoaded(true)} />
        </Link>
        {tags[0] && <span className="travel-stay-card__tag">{tags[0]}</span>}
        <button type="button" className="travel-stay-card__heart" onClick={toggleSaved} aria-label={saved ? `Remove ${name} from saved stays` : `Save ${name}`} aria-pressed={saved}>
          <Heart size={17} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <Link to={`/hotels/${_id}${stayLink}`} className="travel-stay-card__body travel-stay-card__content">
        <div className="travel-stay-card__title-row"><h3>{name}</h3>{review_count > 0 && guest_rating != null && <span className="travel-rating" aria-label={`${guest_rating} out of 5 from ${review_count} verified guest reviews`}><Star size={14} fill="currentColor" /> {guest_rating} <small>({review_count})</small></span>}</div>
        {location && <p className="travel-stay-card__location"><MapPin size={14} /> {location}</p>}
        {description && <p className="travel-stay-card__description">{description}</p>}
        {amenities.length > 0 && <div className="travel-stay-card__amenities" aria-label="Popular amenities">{amenities.slice(0, 3).map((amenity) => <span key={amenity}>{title(amenity)}</span>)}</div>}
        {starting_price != null && <div className="travel-stay-card__price"><span>From </span><strong>{formatPrice(starting_price)}</strong><span> / night</span></div>}
      </Link>
      {(address || city) && <a className="travel-hotel-map-link" href={`https://maps.google.com/?q=${encodeURIComponent([name, address, city, country].filter(Boolean).join(", "))}`} target="_blank" rel="noreferrer"><MapPin size={13} /> View location</a>}
    </article>
  );
};

export default HotelCard;
