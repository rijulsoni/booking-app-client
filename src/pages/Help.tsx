import { usePageMeta } from "@/hooks/use-page-meta";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Link } from "react-router-dom";

const questions = [
  { question: "How do I find stays available for my dates?", answer: "Enter a destination, check-in and check-out dates, and guest count in search. Results include stays with rooms that fit your guests and have availability across those dates. You can adjust filters or choose another date range if a stay is sold out." },
  { question: "When will I see the full price?", answer: "Open a hotel, choose a room and dates, and review the server-calculated price breakdown before continuing to payment. It shows the room subtotal, any listed discount, taxes, platform fee, and total." },
  { question: "When is my booking confirmed?", answer: "A booking is confirmed after the payment provider verifies payment. The confirmation screen and email include your booking reference and stay details. You can also find it under My Bookings." },
  { question: "Can I cancel a booking?", answer: "Eligible bookings can be cancelled from My Bookings. Before you confirm, the page shows the refund amount and the deadline that applies to that booking. Once a stay has started, online cancellation is unavailable." },
  { question: "How do refunds work?", answer: "When a cancellation qualifies for a refund, it is sent back to the payment method used for the booking. The amount and status appear in My Bookings. Bank processing times can vary." },
  { question: "Who can leave a review?", answer: "Guests can review a completed stay from My Bookings. Reviews appear publicly only if the guest chooses the public sharing option; the guest's name and email are not shown." },
  { question: "Where are my saved stays stored?", answer: "Saved stays and recently viewed hotels are stored in this browser on this device, so you can compare places without creating an account. They are not synced across devices." },
  { question: "Why do I need to confirm my email?", answer: "A confirmed email lets us send booking details and helps protect your account. Use the verification message sent after sign-up, or resend it from your profile." },
];

const Help = () => {
  usePageMeta("Help centre", "Answers about bookings, payments, cancellations and refunds.");
  return (
  <div className="flex min-h-screen flex-col">
    <Header />
    <main className="container mx-auto flex-1 px-4 py-10 md:py-14">
      <div className="mx-auto max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-[.14em] text-hotel-blue">HELP CENTRE</span>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-hotel-ink md:text-4xl">Answers before you book.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">Clear information about finding a room, paying, changing plans, and managing your trips.</p>
        <Accordion type="single" collapsible className="mt-8">
          {questions.map(({ question, answer }, index) => (
            <AccordionItem key={question} value={`question-${index}`}>
              <AccordionTrigger className="text-left text-sm font-semibold text-hotel-ink">{question}</AccordionTrigger>
              <AccordionContent className="text-sm leading-6 text-gray-600">{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 sm:flex sm:items-center sm:justify-between sm:gap-5">
          <div><h2 className="font-semibold text-hotel-ink">Still need a hand?</h2><p className="mt-1 text-sm text-gray-600">Send us a message and include your booking reference if you have one.</p></div>
          <Link to="/contact" className="mt-4 inline-flex shrink-0 text-sm font-semibold text-hotel-blue hover:underline sm:mt-0">Contact support →</Link>
        </div>
      </div>
    </main>
    <Footer />
  </div>
  );
};

export default Help;
