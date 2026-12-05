import { useState } from "react";
import { format, subDays } from "date-fns";
import { BedDouble, Download, IndianRupee, Percent, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import api from "@/lib/api";
import { errorMessage } from "@/lib/auth";
import { usePageMeta } from "@/hooks/use-page-meta";
import { useAdminHotels, useReport, type ReportQuery } from "../api";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";
import { DailyNightsChart } from "../components/charts";
import { ErrorState } from "../components/QueryState";
import { formatCurrency, formatNumber } from "../format";

const ALL = "all";
const day = (d: Date) => format(d, "yyyy-MM-dd");

/** Occupancy, average daily rate and revenue per available room for a period, plus a CSV of bookings. */
const ReportsPage = () => {
  usePageMeta("Reports · Admin");
  const hotels = useAdminHotels();
  const [hotelId, setHotelId] = useState(ALL);
  // "to" is the day after the last night counted.
  const [from, setFrom] = useState(() => day(subDays(new Date(), 29)));
  const [to, setTo] = useState(() => day(new Date()));
  const params: ReportQuery = { from, to: day(new Date(new Date(to).getTime() + 86_400_000)), ...(hotelId !== ALL && { hotel_id: hotelId }) };
  const report = useReport(params);
  const data = report.data;
  const [downloading, setDownloading] = useState(false);

  const downloadCsv = async () => {
    setDownloading(true);
    try {
      const response = await api.get<Blob>("/admin/reports.csv", { params, responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `bookings-${from}-to-${to}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(errorMessage(err, "Could not download the CSV"));
    } finally {
      setDownloading(false);
    }
  };

  const percent = (value: number | null | undefined) => (value == null ? "—" : `${(value * 100).toFixed(1)}%`);

  return (
    <>
      <PageHeader
        title="Reports"
        description="Room revenue is the stay price after discount, before GST and fees."
        actions={
          <Button variant="outline" onClick={downloadCsv} disabled={downloading}>
            <Download className="mr-2 h-4 w-4" /> {downloading ? "Preparing…" : "Bookings CSV"}
          </Button>
        }
      />

      <div className="mb-6 flex flex-wrap items-end gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="report-hotel">Hotel</Label>
          <Select value={hotelId} onValueChange={setHotelId}>
            <SelectTrigger id="report-hotel" className="w-60"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All my hotels</SelectItem>
              {hotels.data?.map((hotel) => <SelectItem key={hotel._id} value={hotel._id}>{hotel.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="report-from">First night</Label>
          <Input id="report-from" type="date" value={from} max={to} onChange={(e) => e.target.value && setFrom(e.target.value)} className="w-44" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="report-to">Last night</Label>
          <Input id="report-to" type="date" value={to} min={from} onChange={(e) => e.target.value && setTo(e.target.value)} className="w-44" />
        </div>
        <div className="flex gap-2">
          {[["Last 30 days", 29, 0], ["Next 30 days", -1, -30]].map(([label, back, ahead]) => (
            <Button
              key={label as string}
              variant="ghost"
              size="sm"
              onClick={() => {
                setFrom(day(subDays(new Date(), back as number)));
                setTo(day(subDays(new Date(), ahead as number)));
              }}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {report.isError ? (
        <ErrorState error={report.error} onRetry={() => report.refetch()} />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Occupancy" icon={Percent} loading={report.isPending} value={percent(data?.occupancy)}
              hint={data ? `${formatNumber(data.room_nights_sold)} of ${formatNumber(data.room_nights_available)} room-nights` : undefined} />
            <StatCard label="Average daily rate" icon={BedDouble} loading={report.isPending} value={data?.adr == null ? "—" : formatCurrency(data.adr)} hint="Room revenue ÷ room-nights sold" />
            <StatCard label="RevPAR" icon={TrendingUp} loading={report.isPending} value={data?.revpar == null ? "—" : formatCurrency(data.revpar)} hint="Room revenue ÷ room-nights available" />
            <StatCard label="Room revenue" icon={IndianRupee} loading={report.isPending} value={formatCurrency(data?.room_revenue)}
              hint={data ? `${formatNumber(data.cancellations)} cancellations in the period` : undefined} />
          </div>
          <DailyNightsChart data={data?.daily} loading={report.isPending} />
        </>
      )}
    </>
  );
};

export default ReportsPage;
