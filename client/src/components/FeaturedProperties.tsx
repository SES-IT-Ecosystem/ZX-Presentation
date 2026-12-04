import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import PropertyCard from "./PropertyCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, RefreshCw } from "lucide-react";
import { fetchProperties, Property } from "@/lib/spreadsheet";
import { toast } from "sonner";

const FeaturedProperties = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProperties = async (showToast = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchProperties();
      if (data !== null) {
        // Show latest 6 properties
        setProperties(data.slice(0, 6));
        if (showToast) {
          toast.success("Featured listings updated from spreadsheet!");
        }
      } else {
        setError("Failed to load properties from spreadsheet");
        if (showToast) {
          toast.error("Failed to sync listings from spreadsheet.");
        }
      }
    } catch (err) {
      setError("Failed to load properties");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProperties();
  }, []);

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
            <div className="flex gap-2 items-center">
              <Button variant="outline" className="group">
                View All Properties
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadProperties(true)}
                disabled={isLoading}
                className="h-9 text-xs border-border"
              >
                <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? "animate-spin" : ""}`} />
                {isLoading ? "Syncing..." : "Sync"}
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Properties Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card rounded-2xl overflow-hidden border border-border animate-pulse">
                <div className="aspect-[4/3] bg-muted" />
                <div className="p-5 space-y-4">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-6 bg-muted rounded w-1/2" />
                  <div className="h-4 bg-muted rounded w-full" />
                  <div className="h-4 bg-muted rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>{error}</p>
            <Button variant="outline" onClick={() => loadProperties(true)} className="mt-4">
              <RefreshCw className="w-4 h-4 mr-2" /> Retry
            </Button>
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {properties.map((property, index) => (
              <PropertyCard key={property.id} property={property} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <p>No properties found in spreadsheet.</p>
            <Button variant="outline" onClick={() => loadProperties(true)} className="mt-4">
              <RefreshCw className="w-4 h-4 mr-2" /> Refresh
            </Button>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedProperties;
