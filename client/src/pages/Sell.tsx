import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getStoredConfig } from "@/components/GoogleFormConfigModal";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  MapPin, 
  Square, 
  DollarSign, 
  Building2, 
  Home, 
  Key, 
  PlusCircle, 
  RefreshCw,
  ExternalLink
} from "lucide-react";
import { toast } from "sonner";
import { fetchProperties, filterByCategory, searchProperties, Property } from "@/lib/spreadsheet";

interface Ad extends Property {
  // Extend Property with any additional fields needed for Sell page
}

const Sell = () => {
  const [ads, setAds] = useState<Ad[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const config = getStoredConfig();
  const rawUrl = config.formUrl || "https://docs.google.com/forms/d/e/1FAIpQLSfsCGpmQiz-QJCvtA1kHL7zSeWT88PTvvi88KegNwUKW4U_3A/viewform";
  const embedUrl = rawUrl.replace("/formResponse", "/viewform") + "?embedded=true";

  const loadAds = async (showToast = false) => {
    setIsLoading(true);
    try {
      const properties = await fetchProperties();
      if (properties !== null) {
        // Filter for properties listed under "Sell" or "Sale"
        const filtered = filterByCategory(properties, "sell")
          .map((p, index) => ({
            ...p, // Include all Property fields
            // Keep backward compatibility
            category: p.rawCategory,
            size: p.sqft,
            rate: parseFloat(p.rawRate) || 0,
            price: p.sqft * (parseFloat(p.rawRate) || 0),
            contact: p.contact,
            createdAt: p.createdAt,
          }))
          .reverse();
        setAds(filtered);
        if (showToast) {
          toast.success("Sales listings feed refreshed!");
        }
      } else {
        toast.error("Failed to sync listings from spreadsheet.");
      }
    } catch (err) {
      console.error("Failed to load ads:", err);
      toast.error("Failed to sync listings from spreadsheet.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAds();
  }, []);

  const handleDirectWhatsAppInquiry = (ad: Ad) => {
    const config = getStoredConfig();
    const sizeStr = ad.sqftRange || `${ad.sqft.toLocaleString()} sq ft`;
    const rateStr = ad.rawRate || "Contact for info";
    const priceStr = ad.price;
    
    const inquiryMsg = `*JameenX.com Ad Inquiry*\n` +
      `---------------------------------\n` +
      `*Property:* ${ad.title}\n` +
      `*Location:* ${ad.location}\n` +
      `*Type:* ${ad.propertyType} - ${ad.transactionType}\n` +
      `*Size:* ${sizeStr}\n` +
      `*Rate:* ${rateStr}\n` +
      `*Total Price:* ${priceStr}`;

    const waLink = `https://wa.me/${config.phone}?text=${encodeURIComponent(inquiryMsg)}`;
    toast.success("Opening WhatsApp chat...");
    window.open(waLink, "_blank");
  };

  const getCategoryIcon = (categoryStr: string) => {
    const lower = categoryStr.toLowerCase();
    if (lower.includes("office") || lower.includes("commercial")) {
      return <Building2 className="w-4 h-4 text-gold" />;
    } else if (lower.includes("sale") || lower.includes("sell") || lower.includes("buy")) {
      return <Home className="w-4 h-4 text-gold" />;
    } else {
      return <Key className="w-4 h-4 text-gold" />;
    }
  };

  const filteredAds = searchProperties(ads, searchQuery);

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between selection:bg-gold/30">
      <div>
        <Header />
        
        <main className="flex-grow pt-24 pb-16">
          <div className="container mx-auto px-4">
            
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                  Properties for <span className="text-gradient-gold">Sale</span>
                </h1>
                <p className="text-muted-foreground max-w-2xl text-sm">
                  Browse verified listings of properties currently listed for Sale, synced directly from Google Sheets.
                </p>
              </motion.div>

              <div className="flex gap-2 items-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => loadAds(true)}
                  className="border-border text-foreground hover:bg-muted h-9 text-xs"
                  disabled={isLoading}
                >
                  <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? "animate-spin" : ""}`} />
                  {isLoading ? "Syncing..." : "Sync"}
                </Button>
              </div>
            </div>

            {/* Search Bar & Sync Trigger */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card border border-border rounded-xl p-4 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between mb-8"
            >
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search listings by location (e.g. Hyderabad)..."
                  className="pl-9 bg-secondary/50 w-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadAds(true)}
                className="border-border text-foreground hover:bg-muted h-9 text-xs w-full sm:w-auto"
                disabled={isLoading}
              >
                <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isLoading ? "animate-spin" : ""}`} />
                {isLoading ? "Syncing..." : "Sync Listings"}
              </Button>
            </motion.div>

            {/* Results Grid */}
            {isLoading ? (
              <div className="flex justify-center items-center py-20 text-muted-foreground text-xs">
                <RefreshCw className="w-6 h-6 animate-spin text-gold mr-2" />
                Loading properties...
              </div>
            ) : filteredAds.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {filteredAds.map((ad) => (
                  <div
                    key={ad.id}
                    className="group bg-card hover:bg-card/90 rounded-2xl border border-border/60 p-5 shadow-sm hover:shadow-gold/5 hover:border-gold/30 transition-all duration-500 flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      {/* Card Header Tag */}
                      <div className="flex items-center justify-between">
                        <Badge className="bg-secondary text-foreground text-[10px] font-semibold py-1 px-2.5 rounded-md flex items-center gap-1.5">
                          {getCategoryIcon(ad.category)}
                          {ad.category}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">{ad.createdAt}</span>
                      </div>

                      {/* Location & Spec details */}
                      <div>
                        <h3 className="font-display text-lg font-bold text-foreground group-hover:text-gold transition-colors flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-gold/80" />
                          {ad.location}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1">
                          Contact Person: {ad.contact.name}
                        </p>
                      </div>

                      {/* Specs */}
                      <div className="grid grid-cols-2 gap-3 py-3 border-t border-b border-border/40 text-xs">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Square className="w-3.5 h-3.5 text-gold/60" />
                          <span>Size: <strong>{ad.size} sqft</strong></span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <DollarSign className="w-3.5 h-3.5 text-gold/60" />
                          <span>Rate: <strong>₹{ad.rate}/sqft</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Card Price & CTA */}
                    <div className="mt-6 pt-4 border-t border-border/40">
                      <div className="flex items-baseline justify-between mb-4">
                        <span className="text-xs text-muted-foreground">Calculated Value:</span>
                        <span className="text-xl font-black text-gold">₹{ad.price.toLocaleString("en-IN")}</span>
                      </div>

                      <Button
                        onClick={() => handleDirectWhatsAppInquiry(ad)}
                        className="w-full bg-primary hover:bg-primary-foreground hover:text-primary border border-gold/30 hover:border-gold text-primary-foreground font-semibold flex items-center justify-center gap-1.5 py-4 transition-all duration-300"
                      >
                        <PlusCircle className="w-4 h-4" />
                        Inquire on WhatsApp
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 border border-dashed border-border rounded-xl text-muted-foreground text-xs">
                No properties for sale found matching your search.
              </div>
            )}

            {/* Form Button Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-16 max-w-4xl mx-auto bg-card border border-border rounded-2xl p-8 shadow-xl relative overflow-hidden text-center"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 gradient-gold" />
              <h3 className="text-lg font-bold font-display text-gold mb-3">Submit your Property Details</h3>
              <p className="text-muted-foreground text-xs max-w-md mx-auto mb-6 leading-relaxed">
                Log your size, location, and rate. Submissions will automatically sync to our spreadsheet and alert our administration.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Button
                  onClick={() => window.open("https://docs.google.com/forms/d/e/1FAIpQLSfsCGpmQiz-QJCvtA1kHL7zSeWT88PTvvi88KegNwUKW4U_3A/viewform", "_blank")}
                  className="bg-gold text-primary-foreground hover:bg-gold-light font-bold flex items-center gap-2 py-6 px-8 shadow-lg shadow-gold/20"
                >
                  <ExternalLink className="w-4 h-4" />
                  Submit Property Details (Google Form)
                </Button>
              </div>
            </motion.div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default Sell;