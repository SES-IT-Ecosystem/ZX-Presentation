import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Search, MapPin, Home, Building, Key, FileText, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useDestination } from "@/context/DestinationContext";

const Hero = () => {
  const [activeTab, setActiveTab] = useState<"buy" | "rent" | "sell" | "lease">("buy");
  const { destination, setDestination } = useDestination();
  const { toast } = useToast();

  const handleSearch = () => {
    toast({
      title: "Searching...",
      description: `Finding ${activeTab} properties in ${destination === 'india' ? 'India' : 'Dubai'}...`,
    });
  };

  const tabs = [
    { id: "buy", label: "Buy", icon: Home },
    { id: "rent", label: "Rent", icon: Key },
    { id: "sell", label: "Sell", icon: Building },
    { id: "lease", label: "Lease", icon: FileText },
  ] as const;

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 gradient-hero" />
      
      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-10 w-72 h-72 bg-gold/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-gold/5 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-gold/5 to-transparent rounded-full" />
      </div>

      {/* Grid Pattern Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
      />

      {/* Main Content Container - THIS WAS LIKELY MISSING OR BROKEN */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          
          {/* Destination Switcher */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex justify-center mb-8"
          >
            <div className="inline-flex items-center bg-primary-foreground/10 backdrop-blur-sm rounded-full p-1.5 border border-primary-foreground/20">
              <button
                onClick={() => setDestination("india")}
                className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                  destination === "india"
                    ? "bg-primary-foreground text-primary shadow-lg"
                    : "text-primary-foreground/70 hover:text-primary-foreground"
                }`}
              >
                <span className="text-lg">🇮🇳</span>
                India
              </button>
              <button
                onClick={() => setDestination("dubai")}
                className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                  destination === "dubai"
                    ? "bg-primary-foreground text-primary shadow-lg"
                    : "text-primary-foreground/70 hover:text-primary-foreground"
                }`}
              >
                <span className="text-lg">🇦🇪</span>
                Dubai
              </button>
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-primary-foreground leading-tight mb-6"
          >
            Find Your Perfect{" "}
            <span className="text-gradient-gold">Property</span>
            <br />
            <span className="text-3xl md:text-5xl lg:text-6xl">
              in {destination === "india" ? "India" : "Dubai"}
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-primary-foreground/70 max-w-2xl mx-auto mb-10"
          >
            Hassle-free, transparent, and reliable. Experience real-time listings with our unique availability guarantee system.
          </motion.p>

          {/* Search Box */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="bg-background rounded-2xl p-2 shadow-xl max-w-4xl mx-auto"
          >
            {/* Tabs */}
            <div className="flex gap-1 mb-4 p-1 bg-secondary rounded-xl">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                    activeTab === tab.id
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="flex flex-col md:flex-row gap-3 p-2">
              <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-secondary/50 rounded-xl">
                <MapPin className="w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={`Search in ${destination === "india" ? "Mumbai, Delhi..." : "Dubai Marina, Downtown..."}`}
                  className="flex-1 bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
                />
              </div>
              {/* FIXED: Removed invalid 'variant="hero"' and added onClick */}
              <Button className="md:w-auto bg-primary text-primary-foreground hover:bg-primary/90" onClick={handleSearch}>
                <Search className="w-5 h-5 mr-2" />
                Search
              </Button>
            </div>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex flex-wrap justify-center gap-6 mt-10 text-primary-foreground/60"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-gold" />
              <span className="text-sm">Real-time Listings</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-gold" />
              <span className="text-sm">Verified Properties</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-gold" />
              <span className="text-sm">No Outdated Ads</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-gold" />
              <span className="text-sm">Trusted Brokers</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M0 120L48 108C96 96 192 72 288 66C384 60 480 72 576 78C672 84 768 84 864 78C960 72 1056 60 1152 60C1248 60 1344 72 1392 78L1440 84V120H1392C1344 120 1248 120 1152 120C1056 120 960 120 864 120C768 120 672 120 576 120C480 120 384 120 288 120C192 120 96 120 48 120H0Z"
            fill="hsl(var(--background))"
          />
        </svg>
      </div>
    </section>
  );
};

export default Hero;