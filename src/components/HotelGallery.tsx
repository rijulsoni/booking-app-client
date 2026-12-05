import SafeImage from "@/components/SafeImage";
import { Button } from "@/components/ui/button";
import { Images } from "lucide-react";
import GalleryModal from "@/components/GalleryModal";
import { useState } from "react";
import type { Hotel } from "@/types/models";

const THUMB_SLOTS = 4;

const HotelGallery = ({ hotel }: { hotel: Hotel }) => {
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const gallery = (hotel.gallery_images ?? []).filter(Boolean);
  const allPhotos = [hotel.image, ...gallery].filter(Boolean) as string[];
  // Always fill the 2x2 grid; empty slots show the fallback photo.
  const thumbs = Array.from({ length: THUMB_SLOTS }, (_, i) => gallery[i] ?? null);

  return (
    <div className="relative mb-5 grid grid-cols-1 gap-3 md:mb-6 md:grid-cols-4 md:gap-4">
      <div className="md:col-span-2 row-span-2">
        <SafeImage size={900}
          src={hotel.image}
          alt={hotel.name}
          className="w-full h-[260px] rounded-2xl object-cover md:h-[400px]"
          loading="eager"
        />
      </div>
      {thumbs.map((img, i) => (
        <SafeImage size={420}
          key={i}
          src={img}
          alt={`${hotel.name} photo ${i + 2}`}
          className="hidden w-full rounded-xl object-cover md:block md:h-[192px]"
        />
      ))}
      {allPhotos.length > 1 && (
        <>
          <Button
            className="absolute bottom-4 right-4 bg-white text-hotel-blue hover:bg-gray-100 shadow"
            onClick={() => setIsGalleryOpen(true)}
          >
            <Images className="mr-2 h-4 w-4" />
            View all photos ({allPhotos.length})
          </Button>
          <GalleryModal
            images={allPhotos}
            open={isGalleryOpen}
            onClose={() => setIsGalleryOpen(false)}
            hotelName={hotel.name}
          />
        </>
      )}
    </div>
  );
};

export default HotelGallery;
