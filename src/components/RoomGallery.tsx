import { useEffect, useState } from "react";
import { Images } from "lucide-react";
import SafeImage from "@/components/SafeImage";
import GalleryModal from "@/components/GalleryModal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RoomGalleryProps {
  name: string;
  image?: string | null;
  gallery?: string[] | null;
  /** Badges etc. drawn over the main photo. */
  overlay?: React.ReactNode;
}

/** Main room photo with clickable thumbnails and a full-screen gallery. */
const RoomGallery = ({ name, image, gallery, overlay }: RoomGalleryProps) => {
  const photos = [image, ...(gallery ?? [])].filter(Boolean) as string[];
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => setActive(0), [image]);

  return (
    <div className="space-y-3">
      <div className="relative h-[300px] overflow-hidden rounded-lg md:h-[400px]">
        <SafeImage size={900} src={photos[active]} alt={`${name} photo ${active + 1}`} loading="eager" className="h-full w-full object-cover" />
        {overlay}
        {photos.length > 1 && (
          <Button
            size="sm"
            className="absolute bottom-4 right-4 bg-white text-hotel-blue shadow hover:bg-gray-100"
            onClick={() => setOpen(true)}
          >
            <Images className="mr-2 h-4 w-4" />
            View all photos ({photos.length})
          </Button>
        )}
      </div>

      {photos.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {photos.slice(0, 4).map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1} of ${name}`}
              aria-pressed={active === i}
              className={cn(
                "h-20 overflow-hidden rounded-md ring-offset-2 transition md:h-24",
                active === i ? "ring-2 ring-hotel-blue" : "opacity-80 hover:opacity-100"
              )}
            >
              <SafeImage size={200} src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {photos.length > 1 && (
        <GalleryModal images={photos} open={open} onClose={() => setOpen(false)} hotelName={name} />
      )}
    </div>
  );
};

export default RoomGallery;
