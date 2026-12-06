import SafeImage from "@/components/SafeImage";
import { useState } from "react";
import { Link } from "react-router-dom";
import { BedDouble, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { errorMessage } from "@/lib/auth";
import { useAdminHotels, useDeleteHotel } from "../api";
import type { AdminHotel } from "../types";
import { HotelFormDialog } from "../components/HotelFormDialog";
import { ConfirmDelete } from "../components/ConfirmDelete";
import { EmptyState, ErrorState } from "../components/QueryState";
import { PageHeader } from "../components/PageHeader";
import { formatCurrency } from "../format";

const HotelsPage = () => {
  const { data: hotels, isLoading, isError, error, refetch } = useAdminHotels();
  const deleteHotel = useDeleteHotel();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminHotel | null>(null);

  const openDialog = (hotel: AdminHotel | null) => {
    setEditing(hotel);
    setDialogOpen(true);
  };

  const remove = (hotel: AdminHotel) =>
    deleteHotel.mutate(hotel._id, {
      onSuccess: () => toast.success(`${hotel.name} deleted`),
      onError: (err) => toast.error(errorMessage(err)),
    });

  return (
    <>
      <PageHeader
        title="Hotels & rooms"
        description="Add, edit, and remove hotels. Open a hotel to manage its rooms."
        actions={
          <Button className="bg-hotel-blue hover:bg-hotel-dark-blue" onClick={() => openDialog(null)}>
            <Plus className="h-4 w-4" /> Add hotel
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
                  <TableHead>Hotel</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead className="text-right">Stars</TableHead>
                  <TableHead className="text-right">Rooms</TableHead>
                  <TableHead className="text-right">From</TableHead>
                  <TableHead className="w-32">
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
                {hotels?.map((hotel) => (
                  <TableRow key={hotel._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <SafeImage size={64} src={hotel.image} alt="" className="h-10 w-14 shrink-0 rounded object-cover" />
                        <span className="font-medium">{hotel.name}</span>
                        {hotel.isFeatured && <Badge variant="secondary">Featured</Badge>}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {hotel.city}, {hotel.country}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {hotel.rating ? (
                        <><Star className="mr-1 inline h-3 w-3 fill-amber-400 text-amber-400" aria-hidden />{Math.round(hotel.rating)}</>
                      ) : "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{hotel.rooms_count}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {hotel.starting_price != null ? formatCurrency(hotel.starting_price) : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button asChild variant="ghost" size="icon" aria-label={`Rooms of ${hotel.name}`}>
                          <Link to={`/admin/hotels/${hotel._id}/rooms`}>
                            <BedDouble className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="icon" aria-label={`Edit ${hotel.name}`} onClick={() => openDialog(hotel)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <ConfirmDelete
                          title={`Delete ${hotel.name}?`}
                          description="This also deletes all of its rooms. This cannot be undone."
                          onConfirm={() => remove(hotel)}
                        >
                          <Button variant="ghost" size="icon" aria-label={`Delete ${hotel.name}`}>
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </ConfirmDelete>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {!isLoading && !hotels?.length && <EmptyState message="No hotels yet. Add your first one." />}
          </CardContent>
        </Card>
      )}

      <HotelFormDialog open={dialogOpen} onOpenChange={setDialogOpen} hotel={editing} />
    </>
  );
};

export default HotelsPage;
