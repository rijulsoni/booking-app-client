import { useQuery } from "@tanstack/react-query";
import { Hospital, Landmark, Plane, TrainFront, type LucideIcon } from "lucide-react";
import api from "@/lib/api";

// Nearby places come from our API, which asks Google Places and caches the answer for a day.
type Kind = "airport" | "transport" | "sight" | "hospital";
interface Place { name: string; kind: Kind; km: number }

const KINDS: Record<Kind, { label: string; icon: LucideIcon }> = {
  airport: { label: "Airport", icon: Plane },
  transport: { label: "Station", icon: TrainFront },
  sight: { label: "Sight", icon: Landmark },
  hospital: { label: "Hospital", icon: Hospital },
};

const formatKm = (km: number) => (km < 1 ? `${Math.max(50, Math.round((km * 1000) / 50) * 50)} m` : `${km.toFixed(km < 10 ? 1 : 0)} km`);

const NearbyPlaces = ({ hotelId }: { hotelId: string }) => {
  const nearby = useQuery({
    queryKey: ["hotels", hotelId, "nearby"],
    queryFn: async () => (await api.get<{ places: Place[]; attribution: string | null }>(`/hotels/${hotelId}/nearby`)).data,
    staleTime: 60 * 60 * 1000,
    retry: false,
  });

  // Optional extra: show it only once it has loaded, and nothing if it fails or is empty.
  if (!nearby.isSuccess || nearby.data.places.length === 0) return null;

  return (
    <div className="mt-5">
      <h3 className="mb-3 text-sm font-semibold text-hotel-ink">What's nearby</h3>
      <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        {nearby.data.places.map((place) => {
          const { icon: Icon, label } = KINDS[place.kind] ?? KINDS.sight;
          return (
            <li key={`${place.kind}-${place.name}`} className="flex items-center gap-3 border-b border-gray-100 py-2 text-sm">
              <Icon className="h-4 w-4 shrink-0 text-hotel-blue" aria-hidden />
              <span className="min-w-0 flex-1 truncate text-gray-800">{place.name}<span className="sr-only"> ({label})</span></span>
              <span className="shrink-0 tabular-nums text-gray-600">{formatKm(place.km)}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-gray-500">
        Straight-line distances.{nearby.data.attribution === "Google" && " Powered by Google."}
      </p>
    </div>
  );
};

export default NearbyPlaces;
