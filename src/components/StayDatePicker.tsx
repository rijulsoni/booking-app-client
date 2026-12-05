import { useMemo, useState } from "react";
import { addDays, differenceInCalendarDays, format, isAfter, isBefore, isSameDay, parseISO, startOfDay } from "date-fns";
import { CalendarDays, X } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { formatPrice } from "@/lib/money";
import type { DayContentProps } from "react-day-picker";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

interface StayDatePickerProps {
  checkIn?: Date;
  checkOut?: Date;
  onChange: (checkIn: Date | undefined, checkOut: Date | undefined) => void;
  /** "search": the borderless fields of the hero search bar. "form": bordered fields in a booking card. */
  variant?: "search" | "form";
  /** Nights (yyyy-MM-dd) the chosen room is sold out: no check-in on them, and a stay can't run through them. */
  soldOut?: string[];
  maxNights?: number;
  /** Nightly price per date (yyyy-MM-dd), shown under each day. */
  prices?: Record<string, number>;
  className?: string;
}

// "₹5.2k" so a price fits under the day number.
const shortPrice = (value: number) =>
  value >= 1000 ? `₹${(value / 1000).toFixed(value >= 10000 ? 0 : 1).replace(/\.0$/, "")}k` : formatPrice(value).replace(/\.00$/, "");

/**
 * Check-in and check-out as two fields that open one shared calendar: the first click picks
 * check-in, the second picks check-out, and the nights in between are highlighted.
 */
const StayDatePicker = ({ checkIn, checkOut, onChange, variant = "form", soldOut = [], maxNights = 30, prices, className }: StayDatePickerProps) => {
  const [open, setOpen] = useState(false);
  // Which date the next click sets.
  const [picking, setPicking] = useState<"checkIn" | "checkOut">("checkIn");
  const isMobile = useIsMobile();
  const today = startOfDay(new Date());
  const nights = checkIn && checkOut ? differenceInCalendarDays(checkOut, checkIn) : 0;
  const [hovered, setHovered] = useState<Date>();

  const soldOutDays = useMemo(() => soldOut.map((d) => parseISO(d)), [soldOut]);
  const isSoldOut = (day: Date) => soldOutDays.some((d) => isSameDay(d, day));
  // While choosing check-out: the latest possible date (you may leave on the morning a sold-out night starts).
  const lastCheckOut = useMemo(() => {
    if (!checkIn) return undefined;
    const cap = addDays(checkIn, maxNights);
    const nextSoldOut = soldOutDays.filter((d) => isAfter(d, checkIn)).sort((a, b) => a.getTime() - b.getTime())[0];
    return nextSoldOut && isBefore(nextSoldOut, cap) ? nextSoldOut : cap;
  }, [checkIn, maxNights, soldOutDays]);
  const choosingCheckOut = picking === "checkOut" && Boolean(checkIn);

  const isDisabled = (day: Date) => {
    if (isBefore(day, today)) return true;
    if (choosingCheckOut && isAfter(day, checkIn!)) return isAfter(day, lastCheckOut!);
    return isSoldOut(day); // a check-in (or a new one, when clicking before the current check-in)
  };

  // Preview the stay while the guest moves towards a check-out date.
  const preview =
    choosingCheckOut && hovered && isAfter(hovered, checkIn!) && !isDisabled(hovered) ? { from: checkIn!, to: hovered } : undefined;
  const previewNights = preview ? differenceInCalendarDays(preview.to, preview.from) : 0;

  const openFor = (field: "checkIn" | "checkOut") => {
    setPicking(field === "checkOut" && !checkIn ? "checkIn" : field);
    setOpen(true);
  };

  const pickDay = (day: Date) => {
    if (picking === "checkIn" || !checkIn || !isBefore(checkIn, day)) {
      // A new check-in keeps the old check-out only if it is still after it.
      onChange(day, checkOut && isBefore(day, checkOut) ? checkOut : undefined);
      setPicking("checkOut");
      return;
    }
    onChange(checkIn, day);
    setOpen(false);
    setPicking("checkIn");
  };

  // Prices on days show where cheaper nights are; the cheapest visible prices are highlighted.
  const showPrices = Boolean(prices && Object.keys(prices).length);
  const cheapest = useMemo(() => (prices ? Math.min(...Object.values(prices)) : 0), [prices]);
  const DayContent = ({ date }: DayContentProps) => {
    const price = prices?.[format(date, "yyyy-MM-dd")];
    return (
      <span className="flex flex-col items-center leading-none">
        <span>{format(date, "d")}</span>
        {price != null && !isDisabled(date) && (
          <span className={cn("mt-0.5 text-[10px] font-normal", price <= cheapest ? "text-emerald-700" : "text-gray-500", "group-aria-selected:text-inherit")}>
            {shortPrice(price)}
          </span>
        )}
      </span>
    );
  };

  const field = (which: "checkIn" | "checkOut") => {
    const value = which === "checkIn" ? checkIn : checkOut;
    const active = open && picking === which;
    const label = which === "checkIn" ? "Check-in" : "Check-out";
    return (
      <button
        type="button"
        onClick={() => openFor(which)}
        aria-expanded={open}
        className={cn(
          "stay-dates__field flex min-w-0 flex-col items-start text-left outline-none transition-colors",
          variant === "form" &&
            "rounded-md border border-input bg-background px-3 py-2 hover:border-gray-300 focus-visible:ring-2 focus-visible:ring-ring",
          variant === "form" && active && "border-hotel-blue ring-1 ring-hotel-blue",
          variant === "search" && "stay-dates__field--search",
          variant === "search" && active && "is-active"
        )}
      >
        <span className={cn(variant === "form" ? "text-xs font-medium text-gray-500" : "stay-dates__label")}>
          {variant === "search" && <CalendarDays size={15} aria-hidden />}
          {label}
        </span>
        <span
          className={cn(
            "w-full truncate",
            variant === "form" ? "mt-0.5 text-sm" : "stay-dates__value",
            value ? "font-semibold text-gray-900" : "font-normal text-gray-500"
          )}
        >
          {value ? format(value, isMobile ? "d MMM" : "EEE, d MMM") : "Add date"}
        </span>
        {value && <span className="sr-only">{format(value, " yyyy")}</span>}
      </button>
    );
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div className={cn("stay-dates grid grid-cols-2", variant === "form" ? "gap-3" : "stay-dates--search", className)}>
          {field("checkIn")}
          {field("checkOut")}
        </div>
      </PopoverAnchor>
      <PopoverContent className="w-auto p-0" align="start" sideOffset={8} onOpenAutoFocus={(e) => e.preventDefault()}>
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-medium text-hotel-ink">
            {picking === "checkIn" ? "Choose your check-in date" : "Now choose your check-out date"}
          </p>
          {(checkIn || checkOut) && (
            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800"
              onClick={() => {
                onChange(undefined, undefined);
                setPicking("checkIn");
              }}
            >
              <X className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>
        <Calendar
          mode="range"
          selected={{ from: checkIn, to: checkOut }}
          onDayClick={(day, modifiers) => !modifiers.disabled && pickDay(day)}
          onDayMouseEnter={(day) => setHovered(day)}
          onDayMouseLeave={() => setHovered(undefined)}
          modifiers={{ preview: preview ?? [], soldOut: soldOutDays }}
          modifiersClassNames={{
            preview: "bg-hotel-light-blue/70 rounded-none",
            soldOut: "line-through decoration-gray-400",
          }}
          numberOfMonths={isMobile ? 1 : 2}
          defaultMonth={checkIn ?? today}
          disabled={isDisabled}
          showOutsideDays={false}
          components={showPrices ? { DayContent } : undefined}
          classNames={{
            ...(showPrices && {
              cell: "h-11 w-11 text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
              day: "group inline-flex h-11 w-11 items-center justify-center rounded-md p-0 text-sm font-normal hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-selected:opacity-100",
              head_cell: "text-muted-foreground rounded-md w-11 font-normal text-[0.8rem]",
            }),
            day_range_start: "day-range-start rounded-l-md !bg-hotel-blue !text-white",
            day_range_end: "day-range-end rounded-r-md !bg-hotel-blue !text-white",
            day_range_middle: "aria-selected:!bg-hotel-light-blue aria-selected:!text-hotel-ink rounded-none",
            day_today: "font-semibold text-hotel-blue",
          }}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs text-gray-500">
          <span className="font-medium text-gray-700">
            {previewNights > 0
              ? `${previewNights} ${previewNights === 1 ? "night" : "nights"} · ${format(checkIn!, "d MMM")} – ${format(preview!.to, "d MMM")}`
              : nights > 0
                ? `${nights} ${nights === 1 ? "night" : "nights"} · ${format(checkIn!, "d MMM")} – ${format(checkOut!, "d MMM yyyy")}`
                : `Stays of up to ${maxNights} nights`}
          </span>
          <span className="flex gap-3">
            {showPrices && <span>Nightly price after discount, before GST</span>}
            {soldOutDays.length > 0 && <span><span className="line-through">12</span> = sold out</span>}
          </span>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default StayDatePicker;
