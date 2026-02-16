import { motion } from "framer-motion";
import PropertyCard from "./PropertyCard";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const properties = [
  {
    id: "1",
    title: "Luxurious 3BHK Apartment with Sea View",
    location: "Bandra West, Mumbai, India",
    price: "₹2.5 Cr",
    priceType: "",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&auto=format&fit=crop&q=60",
    beds: 3,
    baths: 3,
    sqft: 2100,
    type: "buy" as const,
    isAvailable: true,
    isVerified: true,
    daysActive: 5,
  },
  {
    id: "2",
    title: "Modern Studio in Dubai Marina",
    location: "Dubai Marina, Dubai, UAE",
    price: "AED 8,500",
    priceType: "/month",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&auto=format&fit=crop&q=60",
    beds: 1,
    baths: 1,
    sqft: 650,
    type: "rent" as const,
    isAvailable: true,
    isVerified: true,
    daysActive: 2,
  },
  {
    id: "3",
    title: "Premium Office Space for Lease",
    location: "Cyber City, Gurugram, India",
    price: "₹85",
    priceType: "/sqft/month",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop&q=60",
    beds: 0,
    baths: 2,
    sqft: 5000,
    type: "lease" as const,
    isAvailable: true,
    isVerified: false,
    daysActive: 12,
  },
  {
    id: "4",
    title: "Penthouse with Private Pool",
    location: "Palm Jumeirah, Dubai, UAE",
    price: "AED 15M",
    priceType: "",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=60",
    beds: 5,
    baths: 6,
    sqft: 8500,
    type: "buy" as const,
    isAvailable: true,
    isVerified: true,
    daysActive: 1,
  },
  {
    id: "5",
    title: "Cozy 2BHK Near Metro Station",
    location: "Andheri East, Mumbai, India",
    price: "₹45,000",
    priceType: "/month",
    image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&auto=format&fit=crop&q=60",
    beds: 2,
    baths: 2,
    sqft: 1100,
    type: "rent" as const,
    isAvailable: false,
    isVerified: true,
    daysActive: 28,
  },
  {
    id: "6",
    title: "Villa with Garden in Downtown",
    location: "Downtown Dubai, UAE",
    price: "AED 25,000",
    priceType: "/month",
    image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&auto=format&fit=crop&q=60",
    beds: 4,
    baths: 4,
    sqft: 4200,
    type: "rent" as const,
    isAvailable: true,
    isVerified: true,
    daysActive: 8,
  },
];

const FeaturedProperties = () => {
  return (
    <section className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <span className="text-gold font-medium text-sm tracking-wider uppercase mb-2 block">
              Featured Listings
            </span>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
              Properties You'll <span className="text-gradient-gold">Love</span>
            </h2>
            <p className="text-muted-foreground mt-3 max-w-lg">
              Handpicked properties with verified availability status. No ghost listings, no outdated ads.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <Button variant="outline" className="group">
              View All Properties
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </motion.div>
        </div>

        {/* Properties Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {properties.map((property, index) => (
            <PropertyCard key={property.id} property={property} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProperties;
