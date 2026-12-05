import SafeImage from "@/components/SafeImage";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { errorMessage } from "@/lib/auth";
import { useSaveRoom } from "../api";
import { ROOM_TYPES, type AdminRoom, type RoomInput } from "../types";
import { PhotoUpload } from "./PhotoUpload";

const schema = z.object({
  name: z.string().trim().min(1, "Required"),
  room_number: z.coerce.number().int().positive(),
  room_type: z.enum(["Standard", "Deluxe", "Suite"]),
  price: z.coerce.number().positive("Must be greater than 0"),
  discount: z.coerce.number().min(0).max(100).nullable().default(0),
  weekend_price: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().positive("Must be greater than 0").nullable()),
  capacity: z.coerce.number().int().positive(),
  units: z.coerce.number().int().positive("At least 1"),
  adults: z.coerce.number().int().min(0),
  children: z.coerce.number().int().min(0),
  description: z.string().trim().min(1, "Required"),
  is_featured: z.boolean().default(false),
  image: z.union([z.literal(""), z.string().trim().url("Must be a full URL")]).default(""),
  gallery: z.string().default(""),
});
type FormValues = z.infer<typeof schema>;

const toValues = (room?: AdminRoom | null): FormValues => ({
  name: room?.name ?? "",
  room_number: room?.room_number ?? 1,
  room_type: room?.room_type ?? "Standard",
  price: room?.price ?? 100,
  discount: room?.discount ?? 0,
  weekend_price: room?.weekend_price ?? null,
  capacity: room?.capacity ?? 2,
  units: room?.units ?? 1,
  adults: room?.adults ?? 2,
  children: room?.children ?? 0,
  description: room?.description ?? "",
  is_featured: Boolean(room?.is_featured),
  image: room?.image ?? "",
  gallery: (room?.gallery_images ?? []).join("\n"),
});

interface Props {
  hotelId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room?: AdminRoom | null;
}

const NUMBER_FIELDS: [keyof FormValues, string][] = [
  ["room_number", "Room number"],
  ["price", "List price per night (₹)"],
  ["weekend_price", "Fri & Sat price (₹, optional)"],
  ["discount", "Discount (%)"],
  ["units", "Rooms of this type"],
  ["capacity", "Capacity"],
  ["adults", "Adults"],
  ["children", "Children"],
];

export const RoomFormDialog = ({ hotelId, open, onOpenChange, room }: Props) => {
  const save = useSaveRoom(hotelId);
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: toValues(room) });

  useEffect(() => {
    if (open) form.reset(toValues(room));
  }, [open, room, form]);

  const onSubmit = ({ gallery, ...values }: FormValues) =>
    save.mutate(
      {
        id: room?._id,
        room: {
          ...(values as RoomInput),
          gallery_images: gallery
            .split(/\s+/)
            .map((url) => url.trim())
            .filter(Boolean),
        },
      },
      {
        onSuccess: () => {
          toast.success(room ? "Room updated" : "Room created");
          onOpenChange(false);
        },
        onError: (err) => toast.error(errorMessage(err)),
      }
    );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{room ? `Edit room ${room.room_number}` : "Add room"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="room_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ROOM_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {NUMBER_FIELDS.map(([name, label]) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{label}</FormLabel>
                      <FormControl>
                        <Input type="number" step="any" {...field} value={(field.value as number | null) ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-[1fr_auto_120px] sm:items-end">
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Photo URL</FormLabel>
                    <FormControl>
                      <Input placeholder="https://…" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <PhotoUpload onUploaded={(url) => form.setValue("image", url, { shouldDirty: true })} />
              <SafeImage size={240} src={form.watch("image")} alt="Room preview" className="h-20 w-full rounded-md object-cover" />
            </div>
            <FormField
              control={form.control}
              name="gallery"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between gap-3">
                    <FormLabel>More photo URLs (one per line)</FormLabel>
                    <PhotoUpload
                      multiple
                      label="Upload photos"
                      onUploaded={(url) => form.setValue("gallery", [form.getValues("gallery").trim(), url].filter(Boolean).join("\n"), { shouldDirty: true })}
                    />
                  </div>
                  <FormControl>
                    <Textarea rows={3} placeholder="https://…" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="is_featured"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-md border px-3 py-2">
                  <FormLabel className="mt-0">Featured room</FormLabel>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-hotel-blue hover:bg-hotel-dark-blue" disabled={save.isPending}>
                {save.isPending ? "Saving…" : room ? "Save changes" : "Create room"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
