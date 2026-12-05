import SafeImage from "@/components/SafeImage";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarRange, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { errorMessage } from "@/lib/auth";
import { useAdminHotels, useDeleteRoom, useHotelRooms } from "../api";
import type { AdminRoom } from "../types";
import { RoomFormDialog } from "../components/RoomFormDialog";
import { RoomScheduleDialog } from "../components/RoomScheduleDialog";
import { ConfirmDelete } from "../components/ConfirmDelete";
import { EmptyState, ErrorState } from "../components/QueryState";
import { PageHeader } from "../components/PageHeader";
import { formatCurrency } from "../format";

const RoomsPage = () => {
  const { hotelId = "" } = useParams();
  const { data: hotels } = useAdminHotels();
  const hotel = hotels?.find((h) => h._id === hotelId);
  const { data: rooms, isLoading, isError, error, refetch } = useHotelRooms(hotelId);
  const deleteRoom = useDeleteRoom(hotelId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminRoom | null>(null);
  const [scheduling, setScheduling] = useState<AdminRoom | null>(null);

  const openDialog = (room: AdminRoom | null) => {
    setEditing(room);
    setDialogOpen(true);
  };

  const remove = (room: AdminRoom) =>
    deleteRoom.mutate(room._id, {
      onSuccess: () => toast.success(`Room ${room.room_number} deleted`),
      onError: (err) => toast.error(errorMessage(err)),
    });

  const sorted = [...(rooms ?? [])].sort((a, b) => a.room_number - b.room_number);

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
        <Link to="/admin/hotels">
          <ArrowLeft className="h-4 w-4" /> All hotels
        </Link>
      </Button>
      <PageHeader
        title={hotel ? `${hotel.name} rooms` : "Rooms"}
        description={hotel ? `${hotel.city}, ${hotel.country}` : undefined}
        actions={
          <Button className="bg-hotel-blue hover:bg-hotel-dark-blue" onClick={() => openDialog(null)}>
            <Plus className="h-4 w-4" /> Add room
          </Button>
        }
      />

      {isError ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Room</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Capacity</TableHead>
                  <TableHead className="text-right">Price / night</TableHead>
                  <TableHead>Today</TableHead>
                  <TableHead className="w-24">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading &&
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={6}>
                        <Skeleton className="h-6 w-full" />
                      </TableCell>
                    </TableRow>
                  ))}
                {sorted.map((room) => (
                  <TableRow key={room._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <SafeImage size={64} src={room.image} alt="" className="h-10 w-14 shrink-0 rounded object-cover" />
                        <div>
                          <p className="font-medium">
                            #{room.room_number} {room.name}
                          </p>
                          {room.is_featured && <Badge variant="secondary" className="mt-1">Featured</Badge>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{room.room_type}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {room.capacity} ({room.adults}A / {room.children}C)
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCurrency(room.price)}
                      {room.discount ? <span className="ml-1 text-xs text-muted-foreground">−{room.discount}%</span> : null}
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{room.availability ? "Available" : "Occupied"}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" aria-label={`Seasonal prices and closed dates for ${room.name}`} title="Prices and dates" onClick={() => setScheduling(room)}>
                          <CalendarRange className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label={`Edit room ${room.room_number}`} onClick={() => openDialog(room)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <ConfirmDelete
                          title={`Delete room ${room.room_number}?`}
                          description="This cannot be undone."
                          onConfirm={() => remove(room)}
                        >
                          <Button variant="ghost" size="icon" aria-label={`Delete room ${room.room_number}`}>
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </ConfirmDelete>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {!isLoading && !sorted.length && <EmptyState message="No rooms yet." />}
          </CardContent>
        </Card>
      )}

      <RoomFormDialog hotelId={hotelId} open={dialogOpen} onOpenChange={setDialogOpen} room={editing} />
      <RoomScheduleDialog room={scheduling} onOpenChange={(open) => !open && setScheduling(null)} />
    </>
  );
};

export default RoomsPage;
