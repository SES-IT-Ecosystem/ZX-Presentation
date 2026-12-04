import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Bed, Bath, Square, Heart, Eye, Clock, CheckCircle, ChevronLeft, ChevronRight, Building2, Home, MapPin as MapPinIcon, Warehouse, Store, Shield } from "lucide-react";
import { Property } from "@/lib/spreadsheet";
import PropertyDetailModal from "./PropertyDetailModal";

interface PropertyCardProps {
  property: Property;
  index?: number;
}

const PropertyCard = ({ property, index = 0 }: PropertyCardProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageUrlIndex, setImageUrlIndex] = useState(0);
  const [showDetail, setShowDetail] = useState(false);
  const [allImagesFailed, setAllImagesFailed] = useState(false);
  
  // Each image now has multiple URL formats to try
  const imageGroups = property.images.length > 0 ? property.images : [property.image];
  const hasMultipleImages = imageGroups.length > 1;

  // Try next URL format for current image
  const handleImageError = () => {
    const currentGroup = imageGroups[currentImageIndex];
    const urls = Array.isArray(currentGroup) ? currentGroup : [currentGroup];
    
    if (imageUrlIndex < urls.length - 1) {
      setImageUrlIndex(prev => prev + 1);
    } else if (currentImageIndex < imageGroups.length - 1) {
      // Try next image
      setCurrentImageIndex(prev => prev + 1);
      setImageUrlIndex(0);
    } else {
      setAllImagesFailed(true);
    }
  };

  const getCurrentImageUrl = () => {
    const currentGroup = imageGroups[currentImageIndex];
    const urls = Array.isArray(currentGroup) ? currentGroup : [currentGroup];
    return urls[imageUrlIndex] || urls[0] || property.image;
  };

  const currentImage = getCurrentImageUrl();

  const openDetail = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setShowDetail(true);
  };

  const goToPrevious = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (imageGroups.length > 0) {
      setCurrentImageIndex(prev => (prev === 0 ? imageGroups.length - 1 : prev - 1));
      setImageUrlIndex(0);
    }
  };

  const goToNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (imageGroups.length > 0) {
      setCurrentImageIndex(prev => (prev === imageGroups.length - 1 ? 0 : prev + 1));
      setImageUrlIndex(0);
    }
  };

  // Reset URL index when image changes
  useEffect(() => {
    setImageUrlIndex(0);
    setAllImagesFailed(false);
  }, [currentImageIndex]);

  // Property type info with icons
  const getPropertyTypeInfo = (category: string, subType: string) => {
    const lowerCat = category.toLowerCase();
    const lowerSub = subType.toLowerCase();
    
    if (lowerCat.includes("commercial") || lowerSub.includes("office") || lowerSub.includes("retail") || 
        lowerSub.includes("warehouse") || lowerSub.includes("industrial") || lowerSub.includes("co-working")) {
      if (lowerSub.includes("office") || lowerSub.includes("corporate") || lowerSub.includes("workspace") || lowerSub.includes("it park")) {
        return { label: "Office Space", icon: Building2, color: "bg-blue-500/90" };
      }
      if (lowerSub.includes("retail") || lowerSub.includes("shop") || lowerSub.includes("showroom")) {
        return { label: "Retail Space", icon: Store, color: "bg-purple-500/90" };
      }
      if (lowerSub.includes("warehouse") || lowerSub.includes("godown") || lowerSub.includes("storage") || lowerSub.includes("industrial") || lowerSub.includes("logistics")) {
        return { label: "Warehouse", icon: Warehouse, color: "bg-orange-500/90" };
      }
      if (lowerSub.includes("co-working") || lowerSub.includes("coworking") || lowerSub.includes("shared office") || lowerSub.includes("managed office")) {
        return { label: "Co-working", icon: Building2, color: "bg-teal-500/90" };
      }
      if (lowerSub.includes("medical") || lowerSub.includes("clinic") || lowerSub.includes("hospital")) {
        return { label: "Medical", icon: Shield, color: "bg-red-500/90" };
      }
      return { label: subType, icon: Building2, color: "bg-blue-500/90" };
    }
    
    if (lowerCat.includes("land") || lowerCat.includes("plot") || lowerSub.includes("plot") || lowerSub.includes("land")) {
      return { label: subType, icon: MapPinIcon, color: "bg-amber-500/90" };
    }
    
    // Residential
    if (lowerSub.includes("villa") || lowerSub.includes("bungalow") || lowerSub.includes("independent house")) {
      return { label: "Villa", icon: Home, color: "bg-emerald-500/90" };
    }
    if (lowerSub.includes("apartment") || lowerSub.includes("flat") || lowerSub.includes("condo")) {
      return { label: "Apartment", icon: Home, color: "bg-green-500/90" };
    }
    if (lowerSub.includes("penthouse")) {
      return { label: "Penthouse", icon: Home, color: "bg-gold-500/90" };
    }
    if (lowerSub.includes("studio")) {
      return { label: "Studio", icon: Home, color: "bg-cyan-500/90" };
    }
    if (lowerSub.includes("row house") || lowerSub.includes("townhouse")) {
      return { label: "Row House", icon: Home, color: "bg-lime-500/90" };
    }
    if (lowerSub.includes("builder floor") || lowerSub.includes("independent floor")) {
      return { label: "Builder Floor", icon: Home, color: "bg-teal-500/90" };
    }
    return { label: subType || "Residential", icon: Home, color: "bg-green-500/90" };
  };

  const propertyTypeInfo = getPropertyTypeInfo(property.propertyCategory, property.propertySubType);

  // Format size display
  const getSizeDisplay = () => {
    if (property.sqftRange) {
      return `${property.sqftRange} ${property.sizeUnit}`;
    }
    return `${property.sqft.toLocaleString()} ${property.sizeUnit}`;
  };

  // Check property type
  const isResidential = property.propertyCategory.toLowerCase().includes("residential");
  const isCommercial = property.propertyCategory.toLowerCase().includes("commercial") || 
                       property.transactionType.toLowerCase().includes("lease");
  const isLand = property.propertyCategory.toLowerCase().includes("land") || 
                 property.propertyCategory.toLowerCase().includes("plot");

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="group bg-card rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-xl transition-all duration-500"
    >
      {/* Image Container with Carousel */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {imageGroups.length > 0 && !allImagesFailed ? (
          <>
            <div className="absolute inset-0 transition-transform duration-500 ease-out" style={{ transform: `translateX(-${currentImageIndex * 100}%)` }}>
              <img
                src={currentImage}
                alt={`${property.title} - Image ${currentImageIndex + 1}`}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                onError={handleImageError}
                onClick={openDetail}
              />
            </div>
            
            {/* Image Carousel Controls */}
            {imageGroups.length > 1 && (
              <>
                <button
                  onClick={goToPrevious}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-background text-foreground"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                
                <button
                  onClick={goToNext}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-background text-foreground"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Image Indicators */}
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {imageGroups.map((_, i) => (
                    <button
                      key={i}
                      onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(i); }}
                      className={`w-2 h-2 rounded-full transition-all ${i === currentImageIndex ? "bg-gold w-6" : "bg-white/50 hover:bg-white/75"}`}
                      aria-label={`Go to image ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
            
            {/* URL Format Indicator */}
            {imageGroups[currentImageIndex] && Array.isArray(imageGroups[currentImageIndex]) && imageGroups[currentImageIndex].length > 1 && (
              <div className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm rounded-full px-2 py-1 text-xs text-muted-foreground">
                Format {imageUrlIndex + 1} / {imageGroups[currentImageIndex].length}
              </div>
            )}
          </>
        ) : (
          // Fallback placeholder - clickable
          <button
            onClick={openDetail}
            className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-muted to-muted/50 hover:from-muted hover:to-muted/50 transition-colors"
            aria-label="View property details"
          >
            <propertyTypeInfo.icon className="w-16 h-16 text-muted-foreground/50" />
          </button>
        )}

        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Top Badges */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
          <div className="flex gap-2 flex-wrap">
            {/* Availability Status */}
            <Badge 
              className={`${
                property.isAvailable 
                  ? "bg-success text-success-foreground" 
                  : "bg-muted text-muted-foreground"
              } backdrop-blur-sm flex items-center gap-1`}
            >
              <span className={`w-2 h-2 rounded-full ${property.isAvailable ? "bg-success-light animate-pulse" : "bg-muted-foreground"}`} />
              {property.isAvailable ? "Available" : "Leased"}
            </Badge>
            
            {/* Property Sub-Type Badge */}
            <Badge className={`${propertyTypeInfo.color} text-white backdrop-blur-sm flex items-center gap-1`}>
              <propertyTypeInfo.icon className="w-3 h-3" />
              {propertyTypeInfo.label}
            </Badge>

            {/* Property Category Badge */}
            <Badge className="bg-secondary text-secondary-foreground backdrop-blur-sm flex items-center gap-1 text-xs">
              {property.propertyCategory}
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

        {/* Transaction Type Badge */}
        <div className="absolute bottom-4 left-4">
          <Badge className="bg-primary text-primary-foreground capitalize">
            For {property.transactionType}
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
        <div className="flex items-baseline gap-1 mb-2 flex-wrap">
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
          <span className="text-sm line-clamp-1">{property.area || property.city}</span>
          {property.address && <span className="text-xs text-muted-foreground/70"> - {property.address}</span>}
        </div>

        {/* Features */}
        <div className="flex items-center gap-4 text-muted-foreground mb-4 flex-wrap">
          {/* Beds - only residential */}
          {isResidential && !isCommercial && !isLand && property.beds > 0 && (
            <div className="flex items-center gap-1.5">
              <Bed className="w-4 h-4" />
              <span className="text-sm">{property.beds} BHK</span>
            </div>
          )}
          
          {/* Baths - only residential */}
          {isResidential && !isCommercial && !isLand && property.baths > 0 && (
            <div className="flex items-center gap-1.5">
              <Bath className="w-4 h-4" />
              <span className="text-sm">{property.baths} Bath{property.baths > 1 ? 's' : ''}</span>
            </div>
          )}
          
          {/* Size - always show */}
          <div className="flex items-center gap-1.5">
            <Square className="w-4 h-4" />
            <span className="text-sm">{getSizeDisplay()}</span>
          </div>
          
          {/* Floor info for apartments/offices */}
          {(property.floorNumber || property.totalFloors) && !isLand && (
            <div className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              <span className="text-sm">
                {property.floorNumber ? property.floorNumber : ''}
                {property.floorNumber && property.totalFloors ? ' of ' : ''}
                {property.totalFloors || ''}
              </span>
            </div>
          )}
        </div>

        {/* Description Preview */}
        {property.description && (
          <p className="text-xs text-muted-foreground mb-4 line-clamp-2 italic">
            {property.description.substring(0, 150)}{property.description.length > 150 ? '...' : ''}
          </p>
        )}

        {/* Highlights Preview */}
        {property.highlights && (
          <div className="text-xs text-muted-foreground mb-4 line-clamp-1">
            {property.highlights.substring(0, 120)}{property.highlights.length > 120 ? '...' : ''}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span className="text-xs">{property.daysActive} days active</span>
          </div>
          <Button variant="gold" size="sm" onClick={openDetail}>
            View Details
          </Button>
        </div>
      </div>
    </motion.div>

    {/* Property Detail Modal */}
    <PropertyDetailModal property={showDetail ? property : null} onClose={() => setShowDetail(false)} />
  );
};

export default PropertyCard;