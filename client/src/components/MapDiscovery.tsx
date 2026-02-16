import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MapPin, Filter, Layers, Navigation, ZoomIn } from "lucide-react";

const MapDiscovery = () => {
  return (
    <section className="py-20 md:py-32 bg-background overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <span className="text-gold font-medium text-sm tracking-wider uppercase mb-2 block">
              Map-Based Discovery
            </span>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6">
              Explore Properties on{" "}
              <span className="text-gradient-gold">Interactive Maps</span>
            </h2>
            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              Visualize your next home or office location with our powerful map interface. 
              See neighborhood amenities, commute times, and property clusters at a glance.
            </p>

            <div className="space-y-4 mb-8">
              <FeatureItem 
                icon={MapPin} 
                title="Location Intelligence"
                description="See schools, hospitals, transit, and more near each property"
              />
              <FeatureItem 
                icon={Filter} 
                title="Smart Filters"
                description="Filter by price, size, amenities while viewing the map"
              />
              <FeatureItem 
                icon={Navigation} 
                title="Commute Calculator"
                description="Know exactly how long it takes to reach work or school"
              />
            </div>

            <Button variant="gold" size="lg" className="group">
              Explore Map View
              <ZoomIn className="w-4 h-4 transition-transform group-hover:scale-110" />
            </Button>
          </motion.div>

          {/* Map Mockup */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative bg-card rounded-3xl overflow-hidden border border-border shadow-2xl">
              {/* Map Image */}
              <div className="aspect-[4/3] bg-gradient-to-br from-secondary to-muted relative">
                {/* Fake Map Grid */}
                <div 
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage: `
                      linear-gradient(to right, hsl(var(--border)) 1px, transparent 1px),
                      linear-gradient(to bottom, hsl(var(--border)) 1px, transparent 1px)
                    `,
                    backgroundSize: '40px 40px'
                  }}
                />
                
                {/* Map Streets */}
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 300">
                  <path d="M0 150 H 400" stroke="hsl(var(--border))" strokeWidth="8" fill="none" />
                  <path d="M200 0 V 300" stroke="hsl(var(--border))" strokeWidth="8" fill="none" />
                  <path d="M100 0 V 300" stroke="hsl(var(--border))" strokeWidth="4" fill="none" />
                  <path d="M300 0 V 300" stroke="hsl(var(--border))" strokeWidth="4" fill="none" />
                  <path d="M0 75 H 400" stroke="hsl(var(--border))" strokeWidth="4" fill="none" />
                  <path d="M0 225 H 400" stroke="hsl(var(--border))" strokeWidth="4" fill="none" />
                </svg>

                {/* Property Markers */}
                <PropertyMarker x="25%" y="30%" price="₹45K" isActive />
                <PropertyMarker x="45%" y="55%" price="₹2.5Cr" />
                <PropertyMarker x="70%" y="25%" price="₹85K" />
                <PropertyMarker x="60%" y="70%" price="AED 8.5K" isActive />
                <PropertyMarker x="35%" y="75%" price="₹1.2Cr" />
                <PropertyMarker x="80%" y="50%" price="AED 15M" isActive />

                {/* Center Pin (Selected) */}
                <motion.div 
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <div className="w-8 h-8 bg-gold rounded-full flex items-center justify-center shadow-gold">
                    <MapPin className="w-4 h-4 text-primary" />
                  </div>
                  <div className="w-3 h-3 bg-gold/50 rounded-full mx-auto -mt-1" />
                </motion.div>
              </div>

              {/* Map Controls */}
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <button className="w-10 h-10 bg-background rounded-lg shadow-md flex items-center justify-center hover:bg-secondary transition-colors">
                  <ZoomIn className="w-5 h-5 text-foreground" />
                </button>
                <button className="w-10 h-10 bg-background rounded-lg shadow-md flex items-center justify-center hover:bg-secondary transition-colors">
                  <Layers className="w-5 h-5 text-foreground" />
                </button>
              </div>

              {/* Search Bar Overlay */}
              <div className="absolute top-4 left-4 right-16">
                <div className="bg-background rounded-lg shadow-md px-4 py-3 flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Search this area...</span>
                </div>
              </div>

              {/* Property Preview Card */}
              <div className="absolute bottom-4 left-4 right-4 bg-background rounded-xl shadow-lg p-4">
                <div className="flex gap-4">
                  <div className="w-20 h-20 rounded-lg bg-secondary overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=200&auto=format&fit=crop&q=60" 
                      alt="Property" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                      <span className="text-xs text-success font-medium">Available</span>
                    </div>
                    <h4 className="font-semibold text-foreground text-sm mb-1">3BHK Sea View Apt</h4>
                    <p className="text-xs text-muted-foreground mb-2">Bandra West, Mumbai</p>
                    <p className="font-bold text-gold">₹2.5 Cr</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              viewport={{ once: true }}
              className="absolute -top-6 -right-6 bg-gold text-primary px-4 py-2 rounded-full shadow-gold font-semibold text-sm"
            >
              India ↔ Dubai
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const FeatureItem = ({ icon: Icon, title, description }: { icon: any; title: string; description: string }) => (
  <div className="flex items-start gap-4">
    <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center shrink-0">
      <Icon className="w-5 h-5 text-gold" />
    </div>
    <div>
      <h4 className="font-semibold text-foreground mb-1">{title}</h4>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  </div>
);

const PropertyMarker = ({ x, y, price, isActive = false }: { x: string; y: string; price: string; isActive?: boolean }) => (
  <motion.div
    className="absolute"
    style={{ left: x, top: y }}
    initial={{ scale: 0 }}
    whileInView={{ scale: 1 }}
    transition={{ duration: 0.4, delay: Math.random() * 0.3 }}
    viewport={{ once: true }}
  >
    <div className={`px-2 py-1 rounded-full text-xs font-medium shadow-md ${
      isActive 
        ? 'bg-gold text-primary' 
        : 'bg-background text-foreground border border-border'
    }`}>
      {price}
    </div>
  </motion.div>
);

export default MapDiscovery;
