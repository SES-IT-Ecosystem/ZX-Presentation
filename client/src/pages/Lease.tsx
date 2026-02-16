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
import { Search, SlidersHorizontal, MapPin, Building } from "lucide-react";

// Mock Data for Lease Page
const leaseProperties = [
  {
    id: "l1",
    title: "Premium Office Space in Cyber City",
    location: "Gurugram, Haryana, India",
    price: "₹85",
    priceType: "/sqft/month",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop&q=60",
    beds: 0,
    baths: 4,
    sqft: 5000,
    type: "lease" as const,
    isAvailable: true,
    isVerified: true,
    daysActive: 12,
    category: "Office"
  },
  {
    id: "l2",
    title: "High-Traffic Retail Showroom",
    location: "Sheikh Zayed Road, Dubai",
    price: "AED 350,000",
    priceType: "/year",
    image: "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=800&auto=format&fit=crop&q=60",
    beds: 0,
    baths: 2,
    sqft: 2200,
    type: "lease" as const,
    isAvailable: true,
    isVerified: true,
    daysActive: 5,
    category: "Retail"
  },
  {
    id: "l3",
    title: "Industrial Warehouse & Logistics Hub",
    location: "Bhiwandi, Mumbai, India",
    price: "₹3.5 Lakh",
    priceType: "/month",
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&auto=format&fit=crop&q=60",
    beds: 0,
    baths: 2,
    sqft: 15000,
    type: "lease" as const,
    isAvailable: true,
    isVerified: false,
    daysActive: 20,
    category: "Industrial"
  },
  {
    id: "l4",
    title: "Co-working Space Floor",
    location: "Business Bay, Dubai",
    price: "AED 45,000",
    priceType: "/month",
    image: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&auto=format&fit=crop&q=60",
    beds: 0,
    baths: 6,
    sqft: 4000,
    type: "lease" as const,
    isAvailable: false,
    isVerified: true,
    daysActive: 2,
    category: "Office"
  },
];

const Lease = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState([0, 500]); 
  const [propertyType, setPropertyType] = useState("all");

  // Filter Logic
  const filteredProperties = leaseProperties.filter(property => {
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
              Commercial <span className="text-gradient-gold">Leasing</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Discover premium office spaces, retail outlets, and industrial warehouses available for long-term lease.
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
                  placeholder="Search by city, zone or building..." 
                  className="pl-9 bg-secondary/50"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Property Type Dropdown */}
              <div className="md:col-span-3">
                <Select value={propertyType} onValueChange={setPropertyType}>
                  <SelectTrigger className="bg-secondary/50">
                    <SelectValue placeholder="Lease Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="office">Office Space</SelectItem>
                    <SelectItem value="retail">Retail / Showroom</SelectItem>
                    <SelectItem value="industrial">Industrial / Warehouse</SelectItem>
                    <SelectItem value="land">Commercial Land</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Price Range */}
              <div className="md:col-span-3 px-2">
                <div className="flex justify-between text-xs mb-2 text-muted-foreground">
                  <span>Budget Range</span>
                  <span>(k)</span>
                </div>
                <Slider 
                  defaultValue={[0, 500]} 
                  max={1000} 
                  step={10} 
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
                <Building className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <h3 className="text-lg font-medium">No properties found</h3>
                <p>Try adjusting your filters to find more spaces.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Lease;