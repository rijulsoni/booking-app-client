import { useEffect, useState } from "react";
import { addDays, format, isWeekend, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/use-page-meta";
import { useAdminHotels, useOccupancy } from "../api";
import { PageHeader } from "../components/PageHeader";
import { EmptyState, ErrorState } from "../components/QueryState";
import type { OccupancyNight } from "../types";

const DAYS = 14;

// One hue, light to dark, by share of rooms booked (sequential scale). Text stays in text colours.
const shade = (night: OccupancyNight, units: number) => {
  if (night.closed) return "bg-[repeating-linear-gradient(135deg,#f3f4f6_0_6px,#e5e7eb_6px_8px)] text-gray-600";
  const share = units ? night.booked / units : 0;
  if (share === 0) return "bg-white text-gray-400";
  if (share < 0.5) return "bg-blue-100 text-gray-900";
  if (share < 1) return "bg-blue-300 text-gray-900";
  return "bg-blue-700 text-white";
};

const describe = (roomName: string, night: OccupancyNight, units: number) => {
  const when = format(parseISO(night.date), "EEEE d MMMM");
  if (night.closed) return `${roomName}, ${when}: closed${night.closure_reason ? ` (${night.closure_reason})` : ""}`;
  const guests = night.guests.map((g) => `${g.name}${g.arriving ? " (arriving)" : ""}${g.status === "pending" ? " (unpaid hold)" : ""}`).join(", ");
  return `${roomName}, ${when}: ${night.booked} of ${units} booked${guests ? `. ${guests}` : ""}`;
};

/** Who is staying, per room type and night, for one hotel. */
const OccupancyPage = () => {
  usePageMeta("Occupancy · Admin");
  const hotels = useAdminHotels();
  const [hotelId, setHotelId] = useState("");
  const [from, setFrom] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const occupancy = useOccupancy(hotelId, from, DAYS);
  const [selected, setSelected] = useState<{ room: string; units: number; night: OccupancyNight } | null>(null);

  useEffect(() => {
    if (!hotelId && hotels.data?.length) setHotelId(hotels.data[0]._id);
  }, [hotels.data, hotelId]);

  const shift = (days: number) => setFrom((value) => format(addDays(parseISO(value), days), "yyyy-MM-dd"));
  const data = occupancy.data;

  return (
    <>
      <PageHeader title="Occupancy" description="Rooms booked each night. Select a night to see who's staying." />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Select value={hotelId} onValueChange={setHotelId}>
          <SelectTrigger className="w-64" aria-label="Hotel">
            <SelectValue placeholder="Choose a hotel" />
          </SelectTrigger>
          <SelectContent>
            {hotels.data?.map((hotel) => (
              <SelectItem key={hotel._id} value={hotel._id}>{hotel.name}, {hotel.city}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label="Previous two weeks" onClick={() => shift(-DAYS)}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="outline" size="sm" onClick={() => setFrom(format(new Date(), "yyyy-MM-dd"))}>Today</Button>
          <Button variant="outline" size="icon" aria-label="Next two weeks" onClick={() => shift(DAYS)}><ChevronRight className="h-4 w-4" /></Button>
        </div>
        <span className="text-sm text-muted-foreground">
          {format(parseISO(from), "d MMM")} – {format(addDays(parseISO(from), DAYS - 1), "d MMM yyyy")}
        </span>
      </div>

      {occupancy.isError ? (
        <ErrorState error={occupancy.error} onRetry={() => occupancy.refetch()} />
      ) : (
        <Card>
          <CardContent className="overflow-x-auto p-0">
            {occupancy.isPending || !data ? (
              <Skeleton className="m-4 h-48" />
            ) : !data.rooms.length ? (
              <EmptyState message="This hotel has no rooms yet." />
            ) : (
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="sticky left-0 z-10 min-w-[180px] bg-white px-4 py-3 text-left font-medium">Room type</th>
                    {data.dates.map((date) => (
                      <th key={date} scope="col" className={cn("min-w-[52px] px-1 py-3 text-center text-xs font-medium", isWeekend(parseISO(date)) ? "text-gray-900" : "text-muted-foreground")}>
                        <span className="block">{format(parseISO(date), "EEE")}</span>
                        <span className="block text-sm">{format(parseISO(date), "d")}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.rooms.map((room) => (
                    <tr key={room.id} className="border-t">
                      <th scope="row" className="sticky left-0 z-10 bg-white px-4 py-2 text-left font-normal">
                        <span className="block font-medium">{room.name}</span>
                        <span className="text-xs text-muted-foreground">{room.units} {room.units === 1 ? "room" : "rooms"}</span>
                      </th>
                      {room.nights.map((night) => (
                        <td key={night.date} className="p-0.5">
                          <button
                            type="button"
                            className={cn("h-10 w-full rounded text-xs font-medium tabular-nums outline-none ring-offset-1 focus-visible:ring-2 focus-visible:ring-hotel-blue", shade(night, room.units))}
                            aria-label={describe(room.name, night, room.units)}
                            title={describe(room.name, night, room.units)}
                            onClick={() => setSelected({ room: room.name, units: room.units, night })}
                          >
                            {night.closed ? "–" : `${night.booked}/${room.units}`}
                          </button>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground" aria-label="Legend">
        {[["bg-white border", "Empty"], ["bg-blue-100", "Under half booked"], ["bg-blue-300", "Half or more"], ["bg-blue-700", "Full"], ["bg-[repeating-linear-gradient(135deg,#f3f4f6_0_6px,#e5e7eb_6px_8px)] border", "Closed"]].map(([swatch, label]) => (
          <span key={label} className="flex items-center gap-1.5"><span className={cn("inline-block h-3 w-4 rounded-sm", swatch)} aria-hidden />{label}</span>
        ))}
      </div>

      {selected && (
        <Card className="mt-4" aria-live="polite">
          <CardContent className="p-4 text-sm">
            <p className="font-medium">{selected.room} · {format(parseISO(selected.night.date), "EEEE d MMMM yyyy")}</p>
            {selected.night.closed ? (
              <p className="mt-1 text-muted-foreground">Closed{selected.night.closure_reason ? `: ${selected.night.closure_reason}` : ""}.</p>
            ) : selected.night.guests.length ? (
              <ul className="mt-2 space-y-1">
                {selected.night.guests.map((guest) => (
                  <li key={guest.id}>
                    {guest.name}
                    {guest.arriving && <span className="ml-2 rounded bg-emerald-50 px-1.5 py-0.5 text-xs text-emerald-800">Arriving</span>}
                    {guest.status === "pending" && <span className="ml-2 rounded bg-amber-50 px-1.5 py-0.5 text-xs text-amber-800">Unpaid hold</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-muted-foreground">All {selected.units} free.</p>
            )}
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default OccupancyPage;
