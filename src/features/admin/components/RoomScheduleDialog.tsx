import { useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { errorMessage } from "@/lib/auth";
import { useRoomClosures, useRoomRates, useRoomSchedule } from "../api";
import { formatCurrency, formatDate } from "../format";
import type { AdminRoom } from "../types";

interface Props {
  room: AdminRoom | null;
  onOpenChange: (open: boolean) => void;
}

const today = () => new Date().toISOString().slice(0, 10);

/** Seasonal prices and closed dates for one room type. */
export const RoomScheduleDialog = ({ room, onOpenChange }: Props) => {
  const roomId = room?._id ?? "";
  const rates = useRoomRates(roomId || undefined);
  const closures = useRoomClosures(roomId || undefined);
  const rateActions = useRoomSchedule(roomId, "rates");
  const closureActions = useRoomSchedule(roomId, "closures");
  const [rate, setRate] = useState({ name: "", starts_on: "", ends_on: "", price: "" });
  const [closure, setClosure] = useState({ starts_on: "", ends_on: "", reason: "" });

  const addRate = (e: FormEvent) => {
    e.preventDefault();
    rateActions.create.mutate(
      { ...rate, price: Number(rate.price) },
      {
        onSuccess: () => {
          toast.success("Seasonal price added");
          setRate({ name: "", starts_on: "", ends_on: "", price: "" });
        },
        onError: (err) => toast.error(errorMessage(err)),
      }
    );
  };

  const addClosure = (e: FormEvent) => {
    e.preventDefault();
    closureActions.create.mutate(closure, {
      onSuccess: () => {
        toast.success("Dates closed");
        setClosure({ starts_on: "", ends_on: "", reason: "" });
      },
      onError: (err) => toast.error(errorMessage(err)),
    });
  };

  const field = (id: string, label: string, input: JSX.Element) => (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {input}
    </div>
  );

  return (
    <Dialog open={Boolean(room)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Prices and dates: {room?.name}</DialogTitle>
          <DialogDescription>
            Base price {formatCurrency(room?.price)}
            {room?.weekend_price ? `, ${formatCurrency(room.weekend_price)} on Friday and Saturday nights` : ""}. Seasonal prices override both.
          </DialogDescription>
        </DialogHeader>

        <section aria-labelledby="season-heading" className="space-y-3">
          <h3 id="season-heading" className="font-semibold">Seasonal prices</h3>
          {rates.isPending ? (
            <Skeleton className="h-10" />
          ) : rates.data?.length ? (
            <ul className="divide-y rounded-md border">
              {rates.data.map((r) => (
                <li key={r._id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                  <span>
                    <span className="font-medium">{r.name}</span>
                    <span className="text-muted-foreground"> · {formatDate(r.starts_on)} – {formatDate(r.ends_on)}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="tabular-nums">{formatCurrency(r.price)}/night</span>
                    <Button variant="ghost" size="icon" aria-label={`Remove ${r.name}`} onClick={() => rateActions.remove.mutate(r._id)}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No seasonal prices. Add one for festivals, holidays or peak season.</p>
          )}
          <form onSubmit={addRate} className="grid items-end gap-3 sm:grid-cols-[1.4fr_1fr_1fr_0.9fr_auto]">
            {field("rate-name", "Season", <Input id="rate-name" required placeholder="Diwali week" value={rate.name} onChange={(e) => setRate({ ...rate, name: e.target.value })} />)}
            {field("rate-from", "First night", <Input id="rate-from" type="date" required min={today()} value={rate.starts_on} onChange={(e) => setRate({ ...rate, starts_on: e.target.value })} />)}
            {field("rate-to", "Last night", <Input id="rate-to" type="date" required min={rate.starts_on || today()} value={rate.ends_on} onChange={(e) => setRate({ ...rate, ends_on: e.target.value })} />)}
            {field("rate-price", "Price (₹)", <Input id="rate-price" type="number" required min={1} value={rate.price} onChange={(e) => setRate({ ...rate, price: e.target.value })} />)}
            <Button type="submit" disabled={rateActions.create.isPending}>Add</Button>
          </form>
        </section>

        <section aria-labelledby="closure-heading" className="mt-4 space-y-3 border-t pt-4">
          <h3 id="closure-heading" className="font-semibold">Closed dates</h3>
          <p className="text-sm text-muted-foreground">Guests can't book this room on closed nights. Dates that already have bookings can't be closed.</p>
          {closures.isPending ? (
            <Skeleton className="h-10" />
          ) : closures.data?.length ? (
            <ul className="divide-y rounded-md border">
              {closures.data.map((c) => (
                <li key={c._id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                  <span>
                    {formatDate(c.starts_on)} – {formatDate(c.ends_on)}
                    {c.reason && <span className="text-muted-foreground"> · {c.reason}</span>}
                  </span>
                  <Button variant="ghost" size="icon" aria-label={`Reopen ${formatDate(c.starts_on)} to ${formatDate(c.ends_on)}`} onClick={() => closureActions.remove.mutate(c._id)}>
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
          <form onSubmit={addClosure} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_1.4fr_auto]">
            {field("closure-from", "First night", <Input id="closure-from" type="date" required min={today()} value={closure.starts_on} onChange={(e) => setClosure({ ...closure, starts_on: e.target.value })} />)}
            {field("closure-to", "Last night", <Input id="closure-to" type="date" required min={closure.starts_on || today()} value={closure.ends_on} onChange={(e) => setClosure({ ...closure, ends_on: e.target.value })} />)}
            {field("closure-reason", "Reason (optional)", <Input id="closure-reason" placeholder="Renovation" value={closure.reason} onChange={(e) => setClosure({ ...closure, reason: e.target.value })} />)}
            <Button type="submit" variant="outline" disabled={closureActions.create.isPending}>Close dates</Button>
          </form>
        </section>
      </DialogContent>
    </Dialog>
  );
};
