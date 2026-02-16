import { useState } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Search, SlidersHorizontal, MapPin } from "lucide-react";

// Mock Data for Rent Page
const rentProperties = [
  {
    id: "r1",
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
    category: "Apartment"
  },
  {
    id: "r2",
    title: "Cozy 2BHK Near Metro Station",
    location: "Andheri East, Mumbai, India",
    price: "₹45,000",
    priceType: "/month",
    image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&auto=format&fit=crop&q=60",
    beds: 2,
    baths: 2,
    sqft: 1100,
    type: "rent" as const,
    isAvailable: true,
    isVerified: true,
    daysActive: 5,
    category: "Apartment"
  },
  {
    id: "r3",
    title: "Luxury Villa with Garden",
    location: "Jumeirah Golf Estates, Dubai",
    price: "AED 450,000",
    priceType: "/year",
    image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&auto=format&fit=crop&q=60",
    beds: 4,
    baths: 5,
    sqft: 5200,
    type: "rent" as const,
    isAvailable: true,
    isVerified: true,
    daysActive: 12,
    category: "Villa"
  },
  {
    id: "r4",
    title: "Spacious Office Space",
    location: "Hitech City, Hyderabad, India",
    price: "₹1.2 Lakh",
    priceType: "/month",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop&q=60",
    beds: 0,
    baths: 2,
    sqft: 2500,
    type: "rent" as const,
    isAvailable: true,
    isVerified: false,
    daysActive: 8,
    category: "Commercial"
  },
];

const Rent = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState([0, 500]); // 0 to 500k
  const [propertyType, setPropertyType] = useState("all");

  // Filter Logic
  const filteredProperties = rentProperties.filter(property => {
    const matchesSearch = property.location.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          property.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = propertyType === "all" || property.category.toLowerCase() === propertyType;
    
    return matchesSearch && matchesType;
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-grow pt-24 pb-16">
        <div className="container mx-auto px-4">
          
          {/* Header Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10"
          >
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Properties for <span className="text-gradient-gold">Rent</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Find your next home or office from our verified listings of rental properties.
            </p>
          </motion.div>

          {/* Filters Bar */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card border border-border rounded-xl p-4 mb-8 shadow-sm"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              
              {/* Search */}
              <div className="md:col-span-5 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search by location, city or community..." 
                  className="pl-9 bg-secondary/50"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Property Type Dropdown */}
              <div className="md:col-span-3">
                <Select value={propertyType} onValueChange={setPropertyType}>
                  <SelectTrigger className="bg-secondary/50">
                    <SelectValue placeholder="Property Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="apartment">Apartment</SelectItem>
                    <SelectItem value="villa">Villa</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Price Range */}
              <div className="md:col-span-3 px-2">
                <div className="flex justify-between text-xs mb-2 text-muted-foreground">
                  <span>Monthly Budget</span>
                  <span>(k)</span>
                </div>
                <Slider 
                  defaultValue={[0, 500]} 
                  max={500} 
                  step={5} 
                  value={priceRange}
                  onValueChange={setPriceRange}
                  className="py-2"
                />
              </div>

              {/* Advanced Filter Toggle */}
              <div className="md:col-span-1 flex justify-end">
                <Button variant="outline" size="icon" className="w-10 h-10">
                  <SlidersHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {filteredProperties.length > 0 ? (
              filteredProperties.map((property, index) => (
                <PropertyCard key={property.id} property={property} index={index} />
              ))
            ) : (
              <div className="col-span-full text-center py-20 text-muted-foreground">
                <MapPin className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <h3 className="text-lg font-medium">No properties found</h3>
                <p>Try adjusting your search criteria.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Rent;