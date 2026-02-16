import Header from "@/components/Header";
import Hero from "@/components/Hero";
import FeaturedProperties from "@/components/FeaturedProperties";
import HowItWorks from "@/components/HowItWorks";
import Stats from "@/components/Stats";
import MapDiscovery from "@/components/MapDiscovery";
import UserTypes from "@/components/UserTypes";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background w-full overflow-x-hidden selection:bg-gold/30">
      <Header />
      
      <main>
        {/* SCROLL TARGETS 
          We use empty divs or wrappers with IDs so the Header links (#buy, #rent) 
          have a destination to scroll to.
          
          'scroll-mt-28' adds a margin-top to the scroll position so the 
          fixed header doesn't overlap the content.
        */}
        
        {/* All main actions (Buy/Rent/Sell/Lease) direct to the Hero/Search section */}
        <section id="buy" className="scroll-mt-28 relative">
          <div id="rent" className="absolute -top-28" />
          <div id="sell" className="absolute -top-28" />
          <div id="lease" className="absolute -top-28" />
          <Hero />
        </section>

        <section id="stats">
          <Stats />
        </section>

        {/* Featured Properties Section */}
        <section id="properties" className="scroll-mt-28">
          <FeaturedProperties />
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="scroll-mt-28">
          <HowItWorks />
        </section>

        <section id="map-discovery" className="scroll-mt-28">
          <MapDiscovery />
        </section>

        <section id="user-types">
          <UserTypes />
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;