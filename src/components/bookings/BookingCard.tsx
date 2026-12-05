import { formatPrice } from "@/lib/money"
import { formatDate } from "@/lib/dateFormat"
import SafeImage from "@/components/SafeImage";
import type { Booking } from "@/types/models"
import api from "@/lib/api"
import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Download, Moon, Star, Ticket, Users } from "lucide-react"
import { Link } from "react-router-dom"
import { differenceInCalendarDays, format, parseISO } from "date-fns"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { useAddReview, useCancelBooking } from "@/lib/queries"
import { errorMessage } from "@/lib/auth"
import { toast } from "sonner"
import ChangeDatesDialog from "@/components/bookings/ChangeDatesDialog"

export type BookingProps = Pick<
  Booking,
  "_id" | "hotel" | "room" | "check_in" | "check_out" | "guests" | "status" | "total_price" | "rating" | "review"
  | "cancellation" | "refund_amount" | "refund_status" | "cancellation_reason" | "review_public"
  | "payment_plan" | "amount_paid" | "balance_due"
>

export const BookingCard: React.FC<BookingProps> = ({
  _id,
  hotel,
  room,
  check_in,
  check_out,
  guests,
  status,
  total_price,
  rating,
  review = "",
  cancellation,
  refund_amount,
  cancellation_reason,
  review_public,
  payment_plan,
  amount_paid,
  balance_due,
}) => {
  const [isChangeOpen, setIsChangeOpen] = useState(false)
  const canChange = status === "confirmed" && Boolean(cancellation && cancellation.refund_amount > 0)
  const [isReviewOpen, setIsReviewOpen] = useState(false)
  const [currentRating, setCurrentRating] = useState<number>(rating || 0)
  const [hoveredRating, setHoveredRating] = useState<number>(0)
  const [currentReview, setCurrentReview] = useState<string>(review)
  const [reviewPublic, setReviewPublic] = useState(Boolean(review_public))

  const cancelBooking = useCancelBooking()
  const addReview = useAddReview(hotel._id)

  const getStatusColor = () => {
    switch (status) {
      case "confirmed":
        return "bg-blue-50 text-blue-800 border-blue-200"
      case "completed":
        return "bg-green-100 text-green-800 border-green-200"
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200"
      case "pending":
        return "bg-amber-100 text-amber-800 border-amber-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  // The PDF endpoint requires the auth header, so fetch it as a blob instead of a plain link.
  const handleViewDetails = async (bookingId: string) => {
    try {
      const { data } = await api.get(`/bookings/${bookingId}/download_pdf`, { responseType: "blob" })
      const url = URL.createObjectURL(data)
      const link = document.createElement("a")
      link.href = url
      link.download = `booking-${bookingId}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch {
      toast.error("Could not download the booking PDF.")
    }
  }

  const handleCancelBooking = async (bookingId: string) => {
    try {
      toast.success(await cancelBooking.mutateAsync(bookingId))
    } catch (error) {
      toast.error(errorMessage(error, "Failed to cancel booking."))
    }
  }

  const renderStars = (selected: number, hovered: number) => [...Array(5)].map((_, i) => {
    const value = i + 1
    const filled = hovered ? i < hovered : i < selected
    return <button key={value} type="button" className="rounded p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hotel-blue" aria-label={`${value} ${value === 1 ? "star" : "stars"}`} aria-pressed={selected === value} onMouseEnter={() => setHoveredRating(value)} onMouseLeave={() => setHoveredRating(0)} onFocus={() => setHoveredRating(value)} onBlur={() => setHoveredRating(0)} onClick={() => setCurrentRating(value)}><Star className={`h-6 w-6 ${filled ? "fill-amber-400 text-amber-500" : "text-gray-300"}`} /></button>
  })

  const handleSubmitReview = async () => {
    try {
      await addReview.mutateAsync({ bookingId: _id, rating: currentRating, review: currentReview, isPublic: reviewPublic })
      toast.success("Review submitted successfully!")
      setIsReviewOpen(false)
    } catch {
      toast.error("Failed to submit review. Please try again.")
    }
  }
  

  const today = new Date(new Date().toDateString())
  const checkInDate = parseISO(check_in)
  const daysAway = differenceInCalendarDays(checkInDate, today)
  const nights = Math.max(1, differenceInCalendarDays(parseISO(check_out), checkInDate))
  const upcoming = (status === "confirmed" || status === "pending") && daysAway >= 0
  const staying = status === "confirmed" && daysAway < 0 && differenceInCalendarDays(parseISO(check_out), today) > 0
  const statusLabel = status === "pending" ? "Awaiting payment" : staying ? "Staying now" : status.charAt(0).toUpperCase() + status.slice(1)
  const reference = _id.slice(-8).toUpperCase()

  return (
    <div>
      <Card className="overflow-hidden border-gray-200 shadow-sm transition-shadow hover:shadow-md">
        <div className="flex flex-col sm:flex-row">
          <Link to={`/hotels/${hotel._id}`} className="relative block h-40 shrink-0 sm:h-auto sm:w-56" aria-label={`Open ${hotel.name}`}>
            <SafeImage size={320} src={room.image || hotel.image} alt="" className="h-full w-full object-cover" />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="truncate text-lg font-semibold text-hotel-ink">
                  <Link to={`/hotels/${hotel._id}`} className="hover:text-hotel-blue">{hotel.name}</Link>
                </h3>
                <p className="text-sm text-gray-600">{room.name}{hotel.city ? ` · ${hotel.city}` : ""}</p>
              </div>
              <Badge variant="outline" className={`shrink-0 font-medium ${getStatusColor()}`}>{statusLabel}</Badge>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-700">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-hotel-blue" aria-hidden />
                <span className="font-medium">{format(checkInDate, "EEE d MMM")}</span>
                <span aria-hidden>→</span>
                <span className="font-medium">{format(parseISO(check_out), "EEE d MMM yyyy")}</span>
              </span>
              <span className="inline-flex items-center gap-1.5"><Moon className="h-4 w-4 text-hotel-blue" aria-hidden />{nights} {nights === 1 ? "night" : "nights"}</span>
              <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4 text-hotel-blue" aria-hidden />{guests} {guests === 1 ? "guest" : "guests"}</span>
              <span className="inline-flex items-center gap-1.5 text-gray-500"><Ticket className="h-4 w-4" aria-hidden />Ref {reference}</span>
            </div>

            {upcoming && status === "confirmed" && (
              <p className="mt-3 inline-flex w-fit rounded-full bg-hotel-light-blue px-2.5 py-0.5 text-xs font-medium text-hotel-ink">
                {daysAway === 0 ? "Check-in today" : daysAway === 1 ? "Check-in tomorrow" : `Check-in in ${daysAway} days`}
              </p>
            )}
            {status === "pending" && (
              <p className="mt-3 text-sm text-amber-800">This room is held while you pay. Unpaid holds expire after 30 minutes.</p>
            )}
            {status === "cancelled" && (
              <p className="mt-3 text-sm text-gray-600">
                {refund_amount
                  ? `Refund of ${formatPrice(refund_amount)} issued. It reaches your account in 5–7 working days.`
                  : cancellation_reason === "room_sold_out"
                    ? "The room sold out while you were paying. Contact support about your refund."
                    : "Cancelled. No payment was refunded."}
              </p>
            )}
            {status === "confirmed" && cancellation && !staying && (
              <p className="mt-3 text-sm text-gray-600">
                {cancellation.refund_amount > 0 ? `Free cancellation until ${formatDate(cancellation.free_until)}.` : "Free cancellation has ended for this booking."}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-gray-100 pt-4 sm:mt-auto">
              <div>
                <p className="text-lg font-semibold tabular-nums text-hotel-ink">{formatPrice(total_price)}</p>
                {status === "confirmed" && balance_due ? (
                  <p className="text-xs text-gray-600">Paid {formatPrice(amount_paid ?? 0)} · {formatPrice(balance_due)} due at the hotel</p>
                ) : (
                  <p className="text-xs text-gray-500">Total incl. GST</p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {status !== "pending" && status !== "expired" && (
                  <Button variant="ghost" size="sm" onClick={() => handleViewDetails(_id)}>
                    <Download className="mr-1.5 h-4 w-4" /> Confirmation PDF
                  </Button>
                )}
                {canChange && (
                  <Button variant="outline" size="sm" onClick={() => setIsChangeOpen(true)}>Change dates</Button>
                )}
                {(status === "confirmed" || status === "pending") && !staying && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800">Cancel</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Cancel your booking?</AlertDialogTitle>
                        <AlertDialogDescription>
                          {status === "pending"
                            ? "This unpaid reservation will be cancelled and its room hold released. No payment has been captured."
                            : cancellation && cancellation.refund_amount > 0
                            ? `You'll get a refund of ${formatPrice(cancellation.refund_amount)} to the account you paid from, in 5–7 working days.`
                            : `Free cancellation ends ${cancellation?.free_cancellation_hours ?? 48} hours before check-in, so this booking won't be refunded.`}{" "}
                          This can't be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Keep booking</AlertDialogCancel>
                        <AlertDialogAction className="bg-red-600 hover:bg-red-700" disabled={cancelBooking.isPending} onClick={() => handleCancelBooking(_id)}>
                          {cancelBooking.isPending ? "Cancelling…" : "Cancel booking"}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
                {status === "completed" && (
                  <Button variant="outline" size="sm" className="border-amber-300 text-amber-800 hover:bg-amber-50" onClick={() => setIsReviewOpen(true)}>
                    <Star className="mr-1.5 h-4 w-4" /> {rating ? "Edit review" : "Review your stay"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {canChange && (
        <ChangeDatesDialog
          open={isChangeOpen}
          onOpenChange={setIsChangeOpen}
          booking={{ _id, hotel, room, check_in, check_out, payment_plan, amount_paid, total_price }}
        />
      )}

      <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Review your stay at {hotel.name}</DialogTitle>
            <DialogDescription>
              Share your experience to help other travelers
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex flex-col items-center space-y-2">
              <p className="text-sm text-gray-500">Your rating</p>
              <div className="flex gap-1">
                {renderStars(currentRating, hoveredRating)}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="review" className="text-sm font-medium">
                Your review
              </label>
              <Textarea
                id="review"
                placeholder="Tell us about your experience..."
                className="h-32"
                value={currentReview}
                onChange={(e) => setCurrentReview(e.target.value)}
              />
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-3 text-sm leading-5 text-gray-700">
              <Checkbox checked={reviewPublic} onCheckedChange={(checked) => setReviewPublic(checked === true)} className="mt-0.5" />
              <span>Share this review publicly as a verified guest. Your name and email will stay private.</span>
            </label>
          </div>

          <DialogFooter className="flex sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsReviewOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={currentRating === 0 || addReview.isPending}
              onClick={handleSubmitReview}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
            >
              {addReview.isPending ? "Saving…" : review ? "Update Review" : "Submit Review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
