import { usePageMeta } from "@/hooks/use-page-meta";
import { useEffect, useMemo, useState } from "react";
import { format, isValid } from "date-fns";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { MapPinned, SlidersHorizontal, Star, X } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SearchBox from "@/components/SearchBox";
import HotelCard from "@/components/HotelCard";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useHotelSearch, type HotelSearchParams } from "@/lib/queries";
import { stayQuery } from "@/lib/stay";
import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";
import { formatDate } from "@/lib/dateFormat";

type SortKey = "recommended" | "price-asc" | "price-desc" | "rating";

const SORTS: Record<SortKey, string> = {
  recommended: "Recommended",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  rating: "Top rated",
};
const RATINGS = [0, 3, 4, 5];
const label = (key: string) => (key === "cctv_cameras" ? "CCTV Cameras" : key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()));
const dateParam = (date?: string | Date) => {
  if (!date) return undefined;
  const parsed = date instanceof Date ? date : new Date(date);
  return isValid(parsed) ? format(parsed, "yyyy-MM-dd") : undefined;
};

const Hotels = () => {
  usePageMeta("Hotels in India", "Compare hotels by city, price and guest rating, with live availability for your dates.");
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const search = location.state as { destination?: string; checkIn?: string | Date; checkOut?: string | Date; guests?: number | string; autoSearch?: boolean } | null;
  const checkIn = search?.checkIn ?? searchParams.get("check_in") ?? undefined;
  const checkOut = search?.checkOut ?? searchParams.get("check_out") ?? undefined;
  const guests = search?.guests ?? searchParams.get("guests") ?? undefined;
  const checkInDay = dateParam(checkIn);
  const checkOutDay = dateParam(checkOut);
  const searched = Boolean(search?.autoSearch || (checkInDay && checkOutDay));
  const destination = (search?.destination ?? searchParams.get("destination") ?? "").trim();

  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [minRating, setMinRating] = useState(0);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>("recommended");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const query = useMemo<HotelSearchParams>(() => ({
    destination: destination || undefined,
    checkIn: searched ? checkInDay : undefined,
    checkOut: searched ? checkOutDay : undefined,
    guests: searched ? guests : undefined,
    max_price: maxPrice ?? undefined,
    min_rating: minRating || undefined,
    amenities: amenities.length ? amenities : undefined,
    sort,
    page,
    per_page: 12,
  }), [destination, searched, checkIn, checkOut, guests, maxPrice, minRating, amenities, sort, page]);
  const debouncedQuery = useDebounce(query, 300);

  const searchQuery = useHotelSearch(debouncedQuery);
  const result = searchQuery.data;
  const hotels = result?.hotels ?? [];
  const loading = searchQuery.isPending || (searchQuery.isFetching && searchQuery.isPlaceholderData);
  const error = searchQuery.isError ? "Search failed" : null;
  const totalCount = result?.total_count ?? 0;
  const currentPage = result?.current_page ?? 1;
  const totalPages = result?.total_pages ?? 0;
  const availableAmenities = result?.available_amenities ?? {};
  const priceCeiling = Math.max(1000, Math.ceil((result?.price_ceiling ?? 0) / 500) * 500);
  useEffect(() => {
    setMaxPrice(null);
    setMinRating(0);
    setAmenities([]);
    setSort("recommended");
    setPage(1);
  }, [destination, searched, checkIn, checkOut, guests]);

  const amenityOptions = Object.entries(availableAmenities).sort((a, b) => b[1] - a[1]);
  const limit = maxPrice ?? priceCeiling;
  const filtered = hotels;
  const activeFilters = (maxPrice !== null && maxPrice < priceCeiling ? 1 : 0) + (minRating ? 1 : 0) + amenities.length;
  const clearFilters = () => {
    setMaxPrice(null);
    setMinRating(0);
    setAmenities([]);
    setPage(1);
  };
  const clearSearch = () => {
    clearFilters();
    setSort("recommended");
    setPage(1);
    navigate("/hotels", { replace: true, state: null });
  };
  const mapSearch = destination || [hotels[0]?.city, hotels[0]?.country].filter(Boolean).join(", ") || "hotels near me";
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapSearch)}&output=embed`;
  const mapLink = `https://maps.google.com/?q=${encodeURIComponent(mapSearch)}`;
  const resultStayParams = new URLSearchParams();
  if (destination) resultStayParams.set("destination", destination);
  if (searched) {
    const dates = stayQuery(checkInDay, checkOutDay, guests);
    if (dates) new URLSearchParams(dates.slice(1)).forEach((value, key) => resultStayParams.set(key, value));
  }
  const resultStayQuery = resultStayParams.toString();
  const resultStayLink = resultStayQuery ? `?${resultStayQuery}` : "";

  const filters = (
    <div className="space-y-8">
      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h3 className="font-semibold text-hotel-ink">Price per night</h3>
          <span className="text-sm tabular-nums text-gray-600">up to {formatPrice(limit)}</span>
        </div>
        <Slider value={[limit]} min={0} max={priceCeiling} step={50} onValueChange={([v]) => { setMaxPrice(v); setPage(1); }} aria-label="Maximum price per night" />
      </section>

      <section>
        <h3 className="mb-3 font-semibold text-hotel-ink">Guest rating</h3>
        <div className="flex flex-wrap gap-2">
          {RATINGS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => { setMinRating(r); setPage(1); }}
              aria-pressed={minRating === r}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition-colors",
                minRating === r ? "border-hotel-blue bg-hotel-light-blue text-hotel-blue" : "border-gray-200 text-gray-700 hover:border-gray-300"
              )}
            >
              {r === 0 ? "Any" : <>{r}{r < 5 && "+"} <Star className="h-3.5 w-3.5 fill-current" aria-hidden /></>}
            </button>
          ))}
        </div>
      </section>

      {amenityOptions.length > 0 && (
        <section>
          <h3 className="mb-3 font-semibold text-hotel-ink">Amenities</h3>
          <div className="space-y-2.5">
            {amenityOptions.slice(0, showAllAmenities ? amenityOptions.length : 6).map(([key, count]) => (
              <label key={key} className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-700">
                <Checkbox
                  checked={amenities.includes(key)}
                  onCheckedChange={(on) => { setAmenities((prev) => (on ? [...prev, key] : prev.filter((a) => a !== key))); setPage(1); }}
                />
                <span className="flex-1">{label(key)}</span>
                <span className="text-xs tabular-nums text-gray-400">{count}</span>
              </label>
            ))}
          </div>
          {amenityOptions.length > 6 && (
            <button
              type="button"
              className="mt-3 text-sm font-medium text-hotel-blue hover:underline"
              aria-expanded={showAllAmenities}
              onClick={() => setShowAllAmenities((expanded) => !expanded)}
            >
              {showAllAmenities ? "Show fewer amenities" : `Show all ${amenityOptions.length} amenities`}
            </button>
          )}
        </section>
      )}

      {activeFilters > 0 && (
        <Button variant="outline" className="w-full" onClick={clearFilters}>
          Clear filters ({activeFilters})
        </Button>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow">
        <div className="bg-gradient-to-r from-[#101a2b] to-[#16325f] pb-16 pt-10">
          <div className="container mx-auto px-4">
            <h1 className="mb-2 text-3xl font-semibold tracking-tight text-white md:text-4xl">Find your stay</h1>
            <p className="text-white/70">Search by city and dates to see rooms that are free.</p>
          </div>
        </div>
        <div className="container relative mx-auto -mt-12 px-4 [&_.travel-search]:static [&_.travel-search]:w-full [&_.travel-search]:translate-x-0">
          <SearchBox />
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col gap-8 lg:flex-row">
            <aside className="hidden h-fit rounded-xl border border-gray-100 bg-white p-6 shadow-sm lg:block lg:w-72 lg:shrink-0">
              <h2 className="mb-6 text-lg font-semibold text-hotel-ink">Filters</h2>
              {filters}
            </aside>

            <div className="min-w-0 flex-1">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-hotel-ink">
                    {loading ? "Finding stays…" : `${totalCount} ${totalCount === 1 ? "stay" : "stays"}`}
                    {destination ? ` in ${destination}` : ""}
                  </h2>
                  {searched && checkInDay && checkOutDay && <p className="mt-1 text-sm text-gray-500">{formatDate(checkInDay)} – {formatDate(checkOutDay)} · {guests ?? 1} {(Number(guests) || 1) === 1 ? "guest" : "guests"}</p>}
                  {(searched || destination) && (
                    <button type="button" className="mt-1 inline-flex items-center gap-1 text-sm text-hotel-blue hover:underline" onClick={clearSearch}>
                      <X className="h-3.5 w-3.5" /> Clear search and filters
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" aria-pressed={showMap} onClick={() => setShowMap((value) => !value)}>
                    <MapPinned className="mr-2 h-4 w-4" /> {showMap ? "Hide map" : "Map"}
                  </Button>
                  <Button variant="outline" className="lg:hidden" onClick={() => setShowFilters((v) => !v)}>
                    <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters{activeFilters ? ` (${activeFilters})` : ""}
                  </Button>
                  <Select value={sort} onValueChange={(v) => { setSort(v as SortKey); setPage(1); }}>
                    <SelectTrigger className="w-48" aria-label="Sort hotels">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(SORTS).map(([key, sortLabel]) => (
                        <SelectItem key={key} value={key}>
                          {sortLabel}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {showFilters && <div className="mb-6 rounded-xl border bg-white p-5 lg:hidden">{filters}</div>}

              {error ? (
                <div role="status" className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
                  <p className="font-medium text-red-800">We couldn’t load stays for these filters.</p>
                  <p className="mt-1 text-sm text-red-700">Please try again.</p>
                  <Button variant="outline" className="mt-4" onClick={() => searchQuery.refetch()}>Try again</Button>
                </div>
              ) : loading ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-80 rounded-2xl" />
                  ))}
                </div>
              ) : filtered.length ? (
                <>
                  <div className={cn(showMap && "grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,.8fr)]")}>
                    <div className={cn("grid grid-cols-1 gap-5", showMap ? "lg:grid-cols-2" : "md:grid-cols-2 2xl:grid-cols-3")}>
                      {filtered.map((hotel) => <HotelCard key={hotel._id} {...hotel} stayLink={resultStayLink} />)}
                    </div>
                    {showMap && (
                      <aside className="travel-map-panel xl:sticky xl:top-5" aria-label="Map of the selected destination">
                        <iframe title={`Map of ${mapSearch}`} src={mapEmbedUrl} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
                        <div className="travel-map-panel__footer"><span>Map area · {mapSearch}</span><a href={mapLink} target="_blank" rel="noreferrer">Open in Maps ↗</a></div>
                        <ul className="travel-map-results" aria-label="Map links for matching stays">
                          {filtered.map((hotel) => {
                            const place = [hotel.name, hotel.address, hotel.city, hotel.country].filter(Boolean).join(", ");
                            return <li key={hotel._id}><a href={`https://maps.google.com/?q=${encodeURIComponent(place)}`} target="_blank" rel="noreferrer"><MapPinned size={14} /><span><strong>{hotel.name}</strong><small>{[hotel.city, hotel.country].filter(Boolean).join(", ")}</small></span><span aria-hidden="true">↗</span></a></li>;
                          })}
                        </ul>
                      </aside>
                    )}
                  </div>
                  {totalPages > 1 && (
                    <div className="mt-8 flex items-center justify-center gap-4">
                      <Button variant="outline" disabled={currentPage <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</Button>
                      <span className="text-sm text-gray-600">Page {currentPage} of {totalPages}</span>
                      <Button variant="outline" disabled={currentPage >= totalPages || loading} onClick={() => setPage((value) => value + 1)}>Next</Button>
                    </div>
                  )}
                </>
              ) : (
                <div className="rounded-xl border border-dashed bg-white px-6 py-16 text-center">
                  <p className="text-lg font-medium text-hotel-ink">
                    {searched && !totalCount ? "No stays are available for those dates" : destination && !totalCount ? `No stays found in ${destination}` : "No stays match these filters"}
                  </p>
                  <p className="mt-1 text-gray-500">
                    {searched && !totalCount ? "Try different dates or another nearby destination." : destination && !totalCount ? "Try another destination or browse all available stays." : "Loosen a filter to see more."}
                  </p>
                  {destination && !searched && <Button variant="link" className="mt-2 text-hotel-blue" onClick={clearSearch}>Browse all stays</Button>}
                  {activeFilters > 0 && (
                    <Button variant="link" className="mt-2 text-hotel-blue" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Hotels;
