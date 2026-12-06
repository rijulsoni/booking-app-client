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
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/auth";
import { useSaveHotel } from "../api";
import { useHotel } from "@/lib/queries";
import type { AdminHotel, HotelFeatures, HotelInput } from "../types";
import { titleCase } from "../format";
import { PhotoUpload } from "./PhotoUpload";

const FEATURES: (keyof HotelFeatures)[] = [
  "gym", "swimming_pool", "spa", "restaurant", "bar", "parking", "conference_room",
  "business_center", "elevator", "cctv_cameras", "reception", "security", "daily_housekeeping", "card_payment",
];

const schema = z.object({
  name: z.string().trim().min(1, "Required"),
  address: z.string().trim().min(1, "Required"),
  city: z.string().trim().min(1, "Required"),
  state: z.string().trim().min(1, "Required"),
  country: z.string().trim().min(1, "Required"),
  zip: z.string().trim().length(6, "Zip must be exactly 6 characters"),
  rating: z.coerce.number().int("Whole stars only").min(0).max(5),
  description: z.string().trim().default(""),
  isFeatured: z.boolean().default(false),
  image: z.union([z.literal(""), z.string().trim().url("Must be a full URL")]).default(""),
  gallery: z.string().default(""),
  features: z.array(z.string()).default([]),
  latitude: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().min(-90).max(90).nullable()),
  longitude: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().min(-180).max(180).nullable()),
  check_in_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Like 14:00"),
  check_out_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Like 11:00"),
  policies: z.string().default(""),
  gstin: z.union([z.literal(""), z.string().trim().toUpperCase().regex(/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "Not a valid GSTIN")]).default(""),
  deposit_percent: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().int().min(1, "1–99").max(99, "1–99").nullable()),
});
type FormValues = z.infer<typeof schema>;

const toValues = (hotel?: AdminHotel | null): FormValues => ({
  name: hotel?.name ?? "",
  address: hotel?.address ?? "",
  city: hotel?.city ?? "",
  state: hotel?.state ?? "",
  country: hotel?.country ?? "",
  zip: hotel?.zip ?? "",
  rating: Math.round(hotel?.rating ?? 0),
  description: hotel?.description ?? "",
  isFeatured: Boolean(hotel?.isFeatured),
  image: hotel?.image ?? "",
  gallery: (hotel?.gallery_images ?? []).join("\n"),
  features: [],
  latitude: hotel?.latitude ?? null,
  longitude: hotel?.longitude ?? null,
  check_in_time: hotel?.check_in_time || "14:00",
  check_out_time: hotel?.check_out_time || "11:00",
  policies: (hotel?.policies ?? []).join("\n"),
  gstin: hotel?.gstin ?? "",
  deposit_percent: hotel?.deposit_percent ?? null,
});

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hotel?: AdminHotel | null;
}

export const HotelFormDialog = ({ open, onOpenChange, hotel }: Props) => {
  const save = useSaveHotel();
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: toValues(hotel) });

  // The hotel list has no amenities, so load this hotel's current ones to edit them.
  const detail = useHotel(open && hotel ? hotel._id : undefined);
  const amenities = detail.data?.amenities;

  useEffect(() => {
    if (open) form.reset(toValues(hotel));
  }, [open, hotel, form]);

  useEffect(() => {
    if (open && amenities) {
      const current = FEATURES.filter((f) => (amenities as unknown as Record<string, unknown>)[f] === true);
      form.setValue("features", current, { shouldDirty: false });
    }
  }, [open, amenities, form]);

  const onSubmit = ({ features, gallery, policies, ...values }: FormValues) => {
    const payload: HotelInput = {
      ...(values as Required<typeof values>),
      policies: policies.split("\n").map((rule) => rule.trim()).filter(Boolean),
      gallery_images: gallery
        .split(/\s+/)
        .map((url) => url.trim())
        .filter(Boolean),
      // Skip amenities until the current ones have loaded, so a quick save can't wipe them.
      ...(hotel && !amenities && detail.isPending ? {} : { features_attributes: Object.fromEntries(FEATURES.map((f) => [f, features.includes(f)])) }),
    };
    save.mutate(
      { id: hotel?._id, hotel: payload },
      {
        onSuccess: () => {
          toast.success(hotel ? "Hotel updated" : "Hotel created");
          onOpenChange(false);
        },
        onError: (err) => toast.error(errorMessage(err)),
      }
    );
  };

  const text = (name: "name" | "address" | "city" | "state" | "country" | "zip" | "image" | "description" | "check_in_time" | "check_out_time" | "gstin", label: string, placeholder?: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input placeholder={placeholder} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{hotel ? `Edit ${hotel.name}` : "Add hotel"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {text("name", "Name")}
              {text("address", "Address")}
              {text("city", "City")}
              {text("state", "State")}
              {text("country", "Country")}
              {text("zip", "PIN code")}
              <FormField
                control={form.control}
                name="rating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Star category (0 if unrated)</FormLabel>
                    <FormControl>
                      <Input type="number" step="1" min={0} max={5} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="isFeatured"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-md border px-3 py-2 sm:mt-8">
                    <FormLabel className="mt-0">Featured on homepage</FormLabel>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-[1fr_auto_120px] sm:items-end">
              {text("image", "Cover photo URL")}
              <PhotoUpload onUploaded={(url) => form.setValue("image", url, { shouldDirty: true })} />
              <SafeImage size={240} src={form.watch("image")} alt="Cover preview" className="h-20 w-full rounded-md object-cover" />
            </div>
            <FormField
              control={form.control}
              name="gallery"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between gap-3">
                    <FormLabel>Gallery photo URLs (one per line)</FormLabel>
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
            <fieldset className="space-y-4 rounded-lg border p-4">
              <legend className="px-1 text-sm font-medium">Stay details</legend>
              <div className="grid gap-4 sm:grid-cols-4">
                {text("check_in_time", "Check-in from", "14:00")}
                {text("check_out_time", "Check-out by", "11:00")}
                {(["latitude", "longitude"] as const).map((name) => (
                  <FormField
                    key={name}
                    control={form.control}
                    name={name}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{titleCase(name)}</FormLabel>
                        <FormControl>
                          <Input type="number" step="any" placeholder={name === "latitude" ? "15.5553" : "73.7517"} {...field} value={field.value ?? ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
              </div>
              <p className="-mt-2 text-xs text-muted-foreground">Coordinates put an exact pin on the hotel map. In Google Maps, right-click the hotel and copy the numbers.</p>
              <FormField
                control={form.control}
                name="policies"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>House rules (one per line)</FormLabel>
                    <FormControl>
                      <Textarea rows={4} placeholder={"Government photo ID needed at check-in\nNo smoking inside rooms"} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                {text("gstin", "Hotel GSTIN (for tax invoices)", "22AAAAA0000A1Z5")}
                <FormField
                  control={form.control}
                  name="deposit_percent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Part payment: % paid online</FormLabel>
                      <FormControl>
                        <Input type="number" min={1} max={99} placeholder="Blank = full payment only" {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </fieldset>
            <FormField
                control={form.control}
                name="features"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amenities{hotel && detail.isPending ? " (loading…)" : ""}</FormLabel>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {FEATURES.map((feature) => (
                        <label key={feature} className="flex items-center gap-2 text-sm">
                          <Checkbox
                            checked={field.value.includes(feature)}
                            onCheckedChange={(checked) =>
                              field.onChange(
                                checked ? [...field.value, feature] : field.value.filter((f) => f !== feature)
                              )
                            }
                          />
                          {titleCase(feature)}
                        </label>
                      ))}
                    </div>
                  </FormItem>
                )}
              />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-hotel-blue hover:bg-hotel-dark-blue" disabled={save.isPending}>
                {save.isPending ? "Saving…" : hotel ? "Save changes" : "Create hotel"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
