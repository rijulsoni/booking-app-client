import { ArrowDownRight, Sparkles } from "lucide-react";
import SearchBox from "@/components/SearchBox";

const HeroSection = () => (
  <section className="travel-hero">
    <div className="travel-hero__image" aria-hidden="true" />
    <div className="travel-hero__shade" aria-hidden="true" />
    <div className="travel-hero__content">
      <div className="travel-hero__copy">
        <div className="travel-eyebrow"><Sparkles size={14} /> FIND YOUR NEXT STAY</div>
        <h1>Find a stay<br />you’ll love.</h1>
        <p>Search available hotels by destination, dates, and guests.</p>
        <a className="travel-hero__explore" href="#stays">Browse available stays <ArrowDownRight size={17} /></a>
      </div>
    </div>
    <SearchBox />
  </section>
);

export default HeroSection;
