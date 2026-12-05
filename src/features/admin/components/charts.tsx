import { useState } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { DashboardData, ReportData } from "../types";
import { format, parseISO } from "date-fns";
import { formatAxisCurrency, formatCurrency, formatMonth, formatNumber, titleCase } from "../format";

// Single-series charts: one validated hue (reference palette slot 1), no legend needed.
const SERIES = "#257de0";
const GRID = "#ececec";
const AXIS_TEXT = "#6b7280";

const tooltipStyle = {
  borderRadius: 8,
  border: "1px solid #e5e7eb",
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  fontSize: 12,
};

interface ChartCardProps {
  title: string;
  subtitle: string;
  loading?: boolean;
  chart: React.ReactNode;
  table: React.ReactNode;
}

/** A card with a chart and an equivalent table view. */
export const ChartCard = ({ title, subtitle, loading, chart, table }: ChartCardProps) => {
  const [view, setView] = useState<"chart" | "table">("chart");
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <div className="flex rounded-md border p-0.5 text-xs" role="tablist" aria-label={`${title} view`}>
          {(["chart", "table"] as const).map((v) => (
            <Button
              key={v}
              role="tab"
              aria-selected={view === v}
              variant={view === v ? "secondary" : "ghost"}
              size="sm"
              className="h-6 px-2 text-xs capitalize"
              onClick={() => setView(v)}
            >
              {v}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>{loading ? <Skeleton className="h-64 w-full" /> : view === "chart" ? chart : table}</CardContent>
    </Card>
  );
};

export const RevenueChart = ({ data, loading }: { data?: DashboardData["revenue_by_month"]; loading?: boolean }) => {
  const rows = data ?? [];
  return (
    <ChartCard
      title="Revenue"
      subtitle="Confirmed and completed bookings, last 6 months"
      loading={loading}
      chart={
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 20, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={GRID} strokeWidth={1} />
              <XAxis
                dataKey="month"
                tickFormatter={(m) => formatMonth(m)}
                tickLine={false}
                axisLine={{ stroke: GRID }}
                tick={{ fill: AXIS_TEXT, fontSize: 12 }}
              />
              <YAxis
                tickFormatter={formatAxisCurrency}
                tickLine={false}
                axisLine={false}
                tick={{ fill: AXIS_TEXT, fontSize: 12 }}
                width={64}
              />
              <Tooltip
                cursor={{ fill: "rgba(37,125,224,0.06)" }}
                contentStyle={tooltipStyle}
                labelFormatter={(m) => formatMonth(String(m), true)}
                formatter={(value: number, _name, item) => [
                  `${formatCurrency(value)} · ${formatNumber(item.payload.bookings)} bookings`,
                  "Revenue",
                ]}
              />
              <Bar dataKey="revenue" fill={SERIES} radius={[4, 4, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
      table={
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead className="text-right">Bookings</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.month}>
                <TableCell>{formatMonth(row.month, true)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(row.bookings)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatCurrency(row.revenue)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      }
    />
  );
};

export const StatusChart = ({ data, loading }: { data?: DashboardData["bookings_by_status"]; loading?: boolean }) => {
  const rows = (data ?? []).map((row) => ({ ...row, label: titleCase(row.status) }));
  return (
    <ChartCard
      title="Bookings by status"
      subtitle="All time"
      loading={loading}
      chart={
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} layout="vertical" margin={{ top: 8, right: 40, left: 8, bottom: 0 }}>
              <CartesianGrid horizontal={false} stroke={GRID} strokeWidth={1} />
              <XAxis type="number" allowDecimals={false} hide />
              <YAxis
                type="category"
                dataKey="label"
                tickLine={false}
                axisLine={{ stroke: GRID }}
                tick={{ fill: AXIS_TEXT, fontSize: 12 }}
                width={84}
              />
              <Tooltip
                cursor={{ fill: "rgba(37,125,224,0.06)" }}
                contentStyle={tooltipStyle}
                formatter={(value: number) => [formatNumber(value), "Bookings"]}
              />
              <Bar dataKey="count" fill={SERIES} radius={[0, 4, 4, 0]} maxBarSize={24}>
                <LabelList dataKey="count" position="right" fill="#374151" fontSize={12} formatter={formatNumber} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
      table={
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Bookings</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.status}>
                <TableCell>{row.label}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(row.count)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      }
    />
  );
};

/** Room-nights sold per day in a report period (one measure, one axis; revenue in the tooltip and table). */
export const DailyNightsChart = ({ data, loading }: { data?: ReportData["daily"]; loading?: boolean }) => {
  const rows = data ?? [];
  const day = (d: string) => format(parseISO(d), rows.length > 45 ? "d MMM" : "EEE d");
  return (
    <ChartCard
      title="Room-nights sold per day"
      subtitle="Confirmed and completed stays"
      loading={loading}
      chart={
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={GRID} strokeWidth={1} />
              <XAxis dataKey="date" tickFormatter={day} tickLine={false} axisLine={{ stroke: GRID }} tick={{ fill: AXIS_TEXT, fontSize: 12 }} minTickGap={16} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: AXIS_TEXT, fontSize: 12 }} width={32} />
              <Tooltip
                cursor={{ fill: "rgba(37,125,224,0.06)" }}
                contentStyle={tooltipStyle}
                labelFormatter={(d) => format(parseISO(String(d)), "EEE d MMM yyyy")}
                formatter={(value: number, _name, item) => [`${formatNumber(value)} · ${formatCurrency(item.payload.revenue)} room revenue`, "Room-nights"]}
              />
              <Bar dataKey="nights" fill={SERIES} radius={[4, 4, 0, 0]} maxBarSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
      table={
        <div className="max-h-64 overflow-y-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Room-nights</TableHead>
                <TableHead className="text-right">Room revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.date}>
                  <TableCell>{format(parseISO(row.date), "EEE d MMM yyyy")}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(row.nights)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCurrency(row.revenue)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      }
    />
  );
};
