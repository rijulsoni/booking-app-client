import { Link } from "react-router-dom";
import { BedDouble, CalendarCheck, CalendarClock, DollarSign, Hotel, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useDashboard } from "../api";
import { StatCard } from "../components/StatCard";
import { StatusBadge } from "../components/StatusBadge";
import { RevenueChart, StatusChart } from "../components/charts";
import { EmptyState, ErrorState } from "../components/QueryState";
import { PageHeader } from "../components/PageHeader";
import { formatCurrency, formatDate, formatNumber } from "../format";

const DashboardPage = () => {
  const { data, isLoading, isError, error, refetch } = useDashboard();

  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;

  const totals = data?.totals;
  const stats = [
    { label: "Revenue", value: formatCurrency(totals?.revenue), icon: DollarSign, hint: "Confirmed + completed" },
    { label: "Bookings", value: formatNumber(totals?.bookings), icon: CalendarCheck },
    { label: "Upcoming check-ins", value: formatNumber(totals?.upcoming_check_ins), icon: CalendarClock },
    {
      label: "Hotels",
      value: formatNumber(totals?.hotels),
      icon: Hotel,
      hint: `${formatNumber(totals?.rooms)} rooms`,
    },
    ...(totals?.users != null ? [{ label: "Users", value: formatNumber(totals.users), icon: Users }] : []),
  ];

  return (
    <>
      <PageHeader title="Overview" description="How your hotels are doing." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} loading={isLoading} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart data={data?.revenue_by_month} loading={isLoading} />
        </div>
        <StatusChart data={data?.bookings_by_status} loading={isLoading} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Recent bookings</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/admin/bookings">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {!isLoading && !data?.recent_bookings.length ? (
              <EmptyState message="No bookings yet." />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Guest</TableHead>
                    <TableHead>Hotel</TableHead>
                    <TableHead>Check-in</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.recent_bookings.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">{b.guest_name ?? "—"}</TableCell>
                      <TableCell>{b.hotel?.name ?? "—"}</TableCell>
                      <TableCell className="whitespace-nowrap">{formatDate(b.check_in)}</TableCell>
                      <TableCell>
                        <StatusBadge status={b.status} />
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{formatCurrency(b.total_price)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top hotels by revenue</CardTitle>
          </CardHeader>
          <CardContent>
            {!isLoading && !data?.top_hotels.length ? (
              <EmptyState message="No paid bookings yet." />
            ) : (
              <ol className="space-y-3">
                {data?.top_hotels.map((hotel, i) => (
                  <li key={hotel.hotel_id} className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-600">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">{hotel.name ?? "Deleted hotel"}</p>
                      <p className="text-xs text-muted-foreground">
                        <BedDouble className="mr-1 inline h-3 w-3" aria-hidden />
                        {formatNumber(hotel.bookings)} bookings
                      </p>
                    </div>
                    <span className="text-sm font-medium tabular-nums">{formatCurrency(hotel.revenue)}</span>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default DashboardPage;
