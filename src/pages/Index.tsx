import { usePageMeta } from "@/hooks/use-page-meta";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import FeaturedSection from "@/components/FeaturedSection";
import InfoSection from "@/components/InfoSection";
import DestinationSection from "@/components/DestinationSection";
import FeaturedRooms from "@/components/FeaturedRooms";
import SpecialOffers from "@/components/SpecialOffers";
import RecentlyViewedSection from "@/components/RecentlyViewedSection";

const Index = () => {
  usePageMeta("");
  return (
    <div className="travel-home flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <HeroSection />
        <InfoSection />
        <FeaturedSection />
        <FeaturedRooms />
        <SpecialOffers />
        <RecentlyViewedSection />
        <DestinationSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
