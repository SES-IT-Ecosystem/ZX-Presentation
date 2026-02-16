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

// Mock Data for Buy Page
const buyProperties = [
  {
    id: "b1",
    title: "Luxurious 3BHK Apartment with Sea View",
    location: "Bandra West, Mumbai",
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
    category: "Apartment"
  },
  {
    id: "b2",
    title: "Penthouse with Private Pool",
    location: "Palm Jumeirah, Dubai",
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
    category: "Villa"
  },
  {
    id: "b3",
    title: "Modern Villa in Gated Community",
    location: "Whitefield, Bangalore",
    price: "₹4.2 Cr",
    priceType: "",
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800&auto=format&fit=crop&q=60",
    beds: 4,
    baths: 4,
    sqft: 3200,
    type: "buy" as const,
    isAvailable: true,
    isVerified: true,
    daysActive: 12,
    category: "Villa"
  },
  {
    id: "b4",
    title: "Seaside Plot for Development",
    location: "Alibaug, Maharashtra",
    price: "₹1.8 Cr",
    priceType: "",
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop&q=60",
    beds: 0,
    baths: 0,
    sqft: 5000,
    type: "buy" as const,
    isAvailable: true,
    isVerified: false,
    daysActive: 30,
    category: "Plot"
  },
];

const Buy = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState([0, 100]); // 0 to 100 Cr/AED
  const [propertyType, setPropertyType] = useState("all");

  // Filter Logic
  const filteredProperties = buyProperties.filter(property => {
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
              Properties for <span className="text-gradient-gold">Sale</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Explore our curated list of verified properties available for purchase in top locations.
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
                  placeholder="Search by location or project..." 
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
                    <SelectItem value="plot">Plot</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Price Range */}
              <div className="md:col-span-3 px-2">
                <div className="flex justify-between text-xs mb-2 text-muted-foreground">
                  <span>Price Range</span>
                  <span>Any</span>
                </div>
                <Slider 
                  defaultValue={[0, 100]} 
                  max={100} 
                  step={1} 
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
                <p>Try adjusting your search filters.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Buy;