import { CheckCircle2, CircleDot, Clock, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BookingStatus } from "../types";

// Status always ships with an icon and a label, never color alone.
const STYLES: Record<BookingStatus, { className: string; icon: typeof Clock; label: string }> = {
  pending: { className: "bg-amber-50 text-amber-800 border-amber-200", icon: Clock, label: "Pending" },
  confirmed: { className: "bg-blue-50 text-blue-800 border-blue-200", icon: CircleDot, label: "Confirmed" },
  completed: { className: "bg-emerald-50 text-emerald-800 border-emerald-200", icon: CheckCircle2, label: "Completed" },
  cancelled: { className: "bg-gray-100 text-gray-700 border-gray-200", icon: XCircle, label: "Cancelled" },
  expired: { className: "bg-gray-50 text-gray-500 border-gray-200", icon: Clock, label: "Unpaid, expired" },
};

export const StatusBadge = ({ status }: { status: BookingStatus }) => {
  const style = STYLES[status] ?? STYLES.pending;
  const Icon = style.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        style.className
      )}
    >
      <Icon className="h-3 w-3" aria-hidden />
      {style.label}
    </span>
  );
};
