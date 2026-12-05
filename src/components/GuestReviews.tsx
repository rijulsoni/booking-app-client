import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useHotelReviews } from "@/lib/queries";
import { formatDate } from "@/lib/dateFormat";

const GuestReviews = ({ hotelId }: { hotelId: string }) => {
  const query = useHotelReviews(hotelId);
  const data = query.data;

  return (
    <section className="travel-reviews" aria-labelledby="guest-reviews-heading">
      <div className="travel-reviews__heading">
        <div><span className="travel-kicker">VERIFIED STAYS</span><h2 id="guest-reviews-heading">Guest reviews</h2><p>Reviews are shared only when a guest chooses to make one public.</p></div>
        {data?.review_count ? <div className="travel-reviews__average"><Star size={17} fill="currentColor" /><strong>{data.average_rating?.toFixed(1)}</strong><span>{data.review_count} {data.review_count === 1 ? "review" : "reviews"}</span></div> : null}
      </div>
      {query.isPending ? (
        <div className="travel-reviews__grid">{[0, 1].map((key) => <div key={key} className="travel-review-card"><Skeleton className="h-4 w-28" /><Skeleton className="mt-4 h-4 w-full" /><Skeleton className="mt-2 h-4 w-4/5" /></div>)}</div>
      ) : query.isError ? (
        <div className="travel-reviews__empty" role="status"><p>Guest reviews couldn’t load just now.</p><Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button></div>
      ) : data?.reviews.length ? (
        <div className="travel-reviews__grid">
          {data.reviews.map((review) => (
            <article className="travel-review-card" key={review.id}>
              <div className="travel-review-card__top"><span className="travel-review-card__stars" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={14} fill={index < review.rating ? "currentColor" : "none"} />)}</span><span>Verified stay</span></div>
              <p className="travel-review-card__text">“{review.review}”</p>
              <div className="travel-review-card__guest"><strong>{review.guest}</strong>{review.room_name && <span>{review.room_name}</span>}{review.created_at && <time dateTime={review.created_at}>{formatDate(review.created_at)}</time>}</div>
            </article>
          ))}
        </div>
      ) : (
        <div className="travel-reviews__empty"><Star size={20} /><p>No public guest reviews yet. Completed stays can leave a verified review.</p></div>
      )}
    </section>
  );
};

export default GuestReviews;
