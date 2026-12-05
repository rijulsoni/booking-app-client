import { useState } from "react";
import { MoreHorizontal, Search } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDebounce } from "@/hooks/use-debounce";
import { errorMessage } from "@/lib/auth";
import { useAdminBookings, useUpdateBookingStatus } from "../api";
import { BOOKING_STATUSES, type BookingStatus } from "../types";
import { StatusBadge } from "../components/StatusBadge";
import { Pager } from "../components/Pager";
import { EmptyState, ErrorState } from "../components/QueryState";
import { PageHeader } from "../components/PageHeader";
import { formatCurrency, formatDate, titleCase } from "../format";

const ALL = "all";

const BookingsPage = () => {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<BookingStatus | typeof ALL>(ALL);
  const [search, setSearch] = useState("");
  const q = useDebounce(search.trim());

  const { data, isLoading, isError, error, refetch, isFetching } = useAdminBookings({
    page,
    status: status === ALL ? undefined : status,
    q: q || undefined,
  });
  const updateStatus = useUpdateBookingStatus();

  const changeStatus = (id: string, next: BookingStatus) =>
    updateStatus.mutate(
      { id, status: next },
      {
        onSuccess: () => toast.success(`Booking marked ${next}`),
        onError: (err) => toast.error(errorMessage(err)),
      }
    );

  return (
    <>
      <PageHeader title="Bookings" description="Every booking across the hotels you manage." />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search guest name or email"
            className="pl-9"
            aria-label="Search bookings"
          />
        </div>
        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value as BookingStatus | typeof ALL);
            setPage(1);
          }}
        >
          <SelectTrigger className="sm:w-44" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All statuses</SelectItem>
            {BOOKING_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {titleCase(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isError ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : (
        <Card>
          <CardContent className={isFetching && !isLoading ? "p-0 opacity-70 transition-opacity" : "p-0"}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Guest</TableHead>
                  <TableHead>Hotel / room</TableHead>
                  <TableHead>Stay</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="w-10">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading &&
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={6}>
                        <Skeleton className="h-6 w-full" />
                      </TableCell>
                    </TableRow>
                  ))}
                {data?.bookings.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell>
                      <p className="font-medium">{b.guest_name ?? "—"}</p>
                      <p className="text-xs text-muted-foreground">{b.guest_email}</p>
                    </TableCell>
                    <TableCell>
                      <p>{b.hotel?.name ?? "—"}</p>
                      <p className="text-xs text-muted-foreground">
                        {b.room ? `${b.room.name ?? ""} ${b.room.room_type}`.trim() : "—"}
                      </p>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <p>{formatDate(b.check_in)}</p>
                      <p className="text-xs text-muted-foreground">
                        {b.nights ?? "?"} nights · {b.guests ?? "?"} guests
                      </p>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={b.status} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{formatCurrency(b.total_price)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={`Actions for booking ${b.id}`}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-white">
                          <DropdownMenuLabel>Set status</DropdownMenuLabel>
                          {BOOKING_STATUSES.filter((s) => s !== b.status).map((s) => (
                            <DropdownMenuItem key={s} onClick={() => changeStatus(b.id, s)}>
                              {titleCase(s)}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {!isLoading && !data?.bookings.length && <EmptyState message="No bookings match these filters." />}
          </CardContent>
        </Card>
      )}

      {data && data.total_pages > 0 && (
        <Pager page={page} totalPages={data.total_pages} totalCount={data.total_count} onChange={setPage} />
      )}
    </>
  );
};

export default BookingsPage;
