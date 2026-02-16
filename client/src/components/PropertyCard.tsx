import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Bed, Bath, Square, Heart, Eye, Clock, CheckCircle } from "lucide-react";

interface PropertyCardProps {
  property: {
    id: string;
    title: string;
    location: string;
    price: string;
    priceType: string;
    image: string;
    beds: number;
    baths: number;
    sqft: number;
    type: "rent" | "buy" | "lease";
    isAvailable: boolean;
    isVerified: boolean;
    daysActive: number;
  };
  index?: number;
}

const PropertyCard = ({ property, index = 0 }: PropertyCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="group bg-card rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-xl transition-all duration-500"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={property.image}
          alt={property.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Top Badges */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
          <div className="flex gap-2">
            {/* Availability Status */}
            <Badge 
              className={`${
                property.isAvailable 
                  ? "bg-success text-success-foreground" 
                  : "bg-muted text-muted-foreground"
              } backdrop-blur-sm flex items-center gap-1`}
            >
              <span className={`w-2 h-2 rounded-full ${property.isAvailable ? "bg-success-light animate-pulse" : "bg-muted-foreground"}`} />
              {property.isAvailable ? "Available" : "Rented"}
            </Badge>
            
            {property.isVerified && (
              <Badge className="bg-gold/90 text-primary backdrop-blur-sm flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                Verified
              </Badge>
            )}
          </div>

          {/* Wishlist Button */}
          <button className="p-2 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors">
            <Heart className="w-4 h-4 text-muted-foreground hover:text-destructive transition-colors" />
          </button>
        </div>

        {/* Type Badge */}
        <div className="absolute bottom-4 left-4">
          <Badge className="bg-primary text-primary-foreground capitalize">
            For {property.type}
          </Badge>
        </div>

        {/* Quick View Button */}
        <button className="absolute bottom-4 right-4 p-2 rounded-full bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-background">
          <Eye className="w-4 h-4 text-foreground" />
        </button>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Price */}
        <div className="flex items-baseline gap-1 mb-2">
          <span className="text-2xl font-bold text-foreground">{property.price}</span>
          <span className="text-sm text-muted-foreground">{property.priceType}</span>
        </div>

        {/* Title */}
        <h3 className="font-display text-lg font-semibold text-foreground mb-2 line-clamp-1 group-hover:text-gold transition-colors">
          {property.title}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1 text-muted-foreground mb-4">
          <MapPin className="w-4 h-4" />
          <span className="text-sm line-clamp-1">{property.location}</span>
        </div>

        {/* Features */}
        <div className="flex items-center gap-4 text-muted-foreground mb-4">
          <div className="flex items-center gap-1.5">
            <Bed className="w-4 h-4" />
            <span className="text-sm">{property.beds} Beds</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="w-4 h-4" />
            <span className="text-sm">{property.baths} Baths</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Square className="w-4 h-4" />
            <span className="text-sm">{property.sqft} sqft</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span className="text-xs">{property.daysActive} days active</span>
          </div>
          <Button variant="gold" size="sm">
            View Details
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyCard;
