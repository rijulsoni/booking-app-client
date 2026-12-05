import { usePageMeta } from "@/hooks/use-page-meta";
import { Link } from "react-router-dom";
import { ArrowRight, BadgeIndianRupee, CalendarX2, FileText, MessageSquareQuote, Search, ShieldCheck, Wallet } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeImage from "@/components/SafeImage";
import { Button } from "@/components/ui/button";
import { useHotels } from "@/lib/queries";

// Everything on this page describes how the product actually works; no invented history or numbers.
const PROMISES = [
  { icon: BadgeIndianRupee, title: "The full price, up front", text: "Room rate, discount, 18% GST and the ₹20 platform fee are itemised before you pay. The total you see is the total you're charged." },
  { icon: CalendarX2, title: "Free cancellation window", text: "Cancel up to 48 hours before check-in for a full refund to the account you paid from. Every booking shows the exact deadline." },
  { icon: Wallet, title: "Pay now or at the hotel", text: "Where a hotel allows it, pay a share online to hold the room and the rest when you arrive." },
  { icon: MessageSquareQuote, title: "Reviews from real stays", text: "Only guests who completed a stay can review it, and only if they choose to share it publicly." },
  { icon: FileText, title: "GST invoices for work trips", text: "Add your company's GSTIN at checkout and the invoice shows CGST and SGST, or IGST across states." },
  { icon: ShieldCheck, title: "Secure payments", text: "Payments go through Razorpay with UPI, cards, netbanking or wallets. We never see or store your card details." },
];

const STEPS = [
  { title: "Search your dates", text: "Pick a city and dates. Every hotel and room shows live availability and the total for your stay." },
  { title: "Choose a room", text: "Compare photos, capacity, house rules and the nightly price, including weekend and festival rates." },
  { title: "Book and relax", text: "Pay securely, get your confirmation by email, and change dates or cancel from My bookings." },
];

const About = () => {
  usePageMeta("Our story", "Why StayAweigh shows the full price with GST up front, and how booking with us works.");
  const hotels = useHotels();
  const hotelCount = hotels.data?.length ?? 0;
  const cityCount = new Set((hotels.data ?? []).map((hotel) => hotel.city)).size;
  const cover = hotels.data?.find((hotel) => hotel.image)?.image;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />
      <main className="flex-1">
        {/* Intro */}
        <section className="border-b bg-gray-50">
          <div className="container mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
            <div>
              <span className="travel-kicker">OUR STORY</span>
              <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-hotel-ink md:text-5xl">
                Hotel booking without the surprise at checkout.
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-8 text-gray-600">
                Too many booking sites show a low nightly rate, then add taxes and fees on the last screen. StayAweigh shows the whole
                price, GST included, from the moment you pick your dates, so the number you compare is the number you pay.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-hotel-blue hover:bg-hotel-dark-blue"><Link to="/hotels">Find a stay <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
                <Button asChild size="lg" variant="outline"><Link to="/help">How booking works</Link></Button>
              </div>
            </div>
            <div className="relative">
              <SafeImage size={960} src={cover} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-lg" />
              {hotelCount > 0 && (
                <div className="absolute -bottom-5 left-5 flex gap-6 rounded-xl border bg-white px-5 py-3 shadow-md">
                  <div><p className="text-2xl font-semibold tabular-nums text-hotel-ink">{hotelCount}</p><p className="text-xs text-gray-600">hotels to book</p></div>
                  <div><p className="text-2xl font-semibold tabular-nums text-hotel-ink">{cityCount}</p><p className="text-xs text-gray-600">{cityCount === 1 ? "city" : "cities"} across India</p></div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Promises */}
        <section className="container mx-auto max-w-6xl px-4 py-16 md:py-20" aria-labelledby="promises-heading">
          <div className="max-w-2xl">
            <span className="travel-kicker">WHAT WE PROMISE</span>
            <h2 id="promises-heading" className="mt-3 text-3xl font-semibold tracking-tight text-hotel-ink md:text-4xl">Clear prices, flexible plans, honest reviews.</h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PROMISES.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-xl border p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-hotel-light-blue text-hotel-blue"><Icon className="h-5 w-5" aria-hidden /></span>
                <h3 className="mt-4 font-semibold text-hotel-ink">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">{text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="border-y bg-gray-50" aria-labelledby="steps-heading">
          <div className="container mx-auto max-w-6xl px-4 py-16 md:py-20">
            <span className="travel-kicker">HOW IT WORKS</span>
            <h2 id="steps-heading" className="mt-3 text-3xl font-semibold tracking-tight text-hotel-ink md:text-4xl">From search to check-in in three steps.</h2>
            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="rounded-xl bg-white p-6 shadow-sm">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-hotel-blue text-sm font-semibold text-white">{index + 1}</span>
                  <h3 className="mt-4 font-semibold text-hotel-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-600">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Closing */}
        <section className="container mx-auto max-w-6xl px-4 py-16 md:py-20">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-hotel-ink px-8 py-10 text-white md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Ready to plan your next stay?</h2>
              <p className="mt-2 text-white/80">Search by city and dates and see the full price before you book.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-white text-hotel-ink hover:bg-white/90"><Link to="/hotels"><Search className="mr-2 h-4 w-4" />Browse hotels</Link></Button>
              <Button asChild size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"><Link to="/contact">Contact us</Link></Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default About;
