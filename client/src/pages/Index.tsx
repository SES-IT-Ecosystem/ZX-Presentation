import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getStoredConfig } from "@/components/GoogleFormConfigModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import {
  Building2,
  Home,
  Key,
  MapPin,
  Square,
  DollarSign,
  Trash2,
  MessageSquare,
  PlusCircle,
  HelpCircle,
  RefreshCw,
  ExternalLink,
  Lock,
  ArrowUpRight,
  Download,
  FileText
} from "lucide-react";
import { toast } from "sonner";

interface Ad {
  id: string;
  category: string;
  location: string;
  size: number;
  rate: number;
  price: number;
  contact: { name: string; phone: string; email: string };
  createdAt: string;
}

const DEFAULT_ADS: Ad[] = [];

const Index = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [ads, setAds] = useState<Ad[]>([]);
  const [isLoadingFeed, setIsLoadingFeed] = useState(false);
  const [sheetFetchError, setSheetFetchError] = useState(false);

  // Helper function to parse CSV from published Google Sheet
  const parseCSV = (text: string): string[][] => {
    const lines: string[][] = [];
    let row: string[] = [""];
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          row[row.length - 1] += '"';
          i++; // skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        row.push("");
      } else if ((char === '\r' || char === '\n') && !inQuotes) {
        if (char === '\r' && nextChar === '\n') {
          i++; // skip \n
        }
        lines.push(row);
        row = [""];
      } else {
        row[row.length - 1] += char;
      }
    }
    if (row.length > 1 || row[0] !== "") {
      lines.push(row);
    }
    return lines;
  };

  // Fetch from Google Sheet Responses directly via Published CSV link (Option 2)
  const fetchSpreadsheetData = async (): Promise<Ad[] | null> => {
    try {
      const sheetUrl = `https://docs.google.com/spreadsheets/d/e/2PACX-1vRzTnHyoBVMX54piWnJymQl950ApwYBUM3_2Sf39zWDKZrCgaa3mCnJ5rPbQ_rr8nXBSMnioQiH3ONp/pub?gid=1693064008&single=true&output=csv&t=${Date.now()}`;
      const res = await fetch(sheetUrl);
      if (!res.ok) throw new Error("Google Sheets CSV access failed");
      const csvText = await res.text();

      const parsedRows = parseCSV(csvText);
      // Return empty array if the sheet is empty (only has header or is completely blank)
      if (parsedRows.length <= 1 || (parsedRows.length === 2 && parsedRows[1].join("").trim() === "")) return [];

      // Skip the header row (index 0)
      const dataRows = parsedRows.slice(1);

      return dataRows
        .filter((r) => r.length >= 3 && r[1] && r[1].trim() !== "") // Ensure location is present and not empty
        .map((r, index) => {
          const timestamp = r[0] || "Recent Listing";
          const location = r[1] || "Hyderabad";
          const size = parseFloat(r[2]) || 0;
          const rate = parseFloat(r[3]) || 0;

          // Check if category and contact info are present in columns 4-7 (otherwise fall back to default specs)
          const category = r[4] || "Commercial spaces for offices - Hyd";
          const name = r[5] || "Neha Khan";
          const phone = r[6] || "918074655041";
          const email = r[7] || "neha.khan@sesit.in";

          return {
            id: `sheet-${index}-${Date.now()}`,
            category,
            location,
            size,
            rate,
            price: size * rate,
            contact: { name, phone, email },
            createdAt: timestamp
          };
        });
    } catch (err) {
      console.warn("Spreadsheet parsing failed (CORS/Private). Using local storage fallback:", err);
      setSheetFetchError(true);
      return null;
    }
  };

  // Load ads logic
  const loadAds = async (showToast = false) => {
    setIsLoadingFeed(true);
    setSheetFetchError(false);

    // Try to load from Google Sheets spreadsheet
    const sheetAds = await fetchSpreadsheetData();
    if (sheetAds !== null) {
      // Sync succeeded! Display spreadsheet listings directly (could be empty [])
      setAds(sheetAds.reverse());
      if (showToast) {
        toast.success(
          sheetAds.length > 0
            ? "Listings feed refreshed from Google Sheets!"
            : "Synced! Google Sheet is currently empty."
        );
      }
    } else {
      // Sync failed (CORS or network error). Fall back to local storage cache.
      const local = localStorage.getItem("jameenx_local_ads");
      if (local) {
        try {
          setAds(JSON.parse(local));
        } catch (e) {
          setAds([]);
        }
      } else {
        setAds([]);
      }
      if (showToast) {
        toast.error("Spreadsheet sync failed (CORS / Access Blocked)", {
          description: "Please share your Google Sheet (Anyone with the link can view) to allow JameenX to fetch listings.",
        });
      }
    }

    setIsLoadingFeed(false);
  };

  useEffect(() => {
    loadAds();
  }, []);


  const handleDirectWhatsAppInquiry = (ad: Ad) => {
    const config = getStoredConfig();
    const inquiryMsg = `*JameenX.com Ad Inquiry*\n` +
      `---------------------------------\n` +
      `*Property:* ${ad.category} in ${ad.location}\n` +
      `*Size/Rate:* ${ad.size} Sq Ft @ ₹${ad.rate}/sqft\n` +
      `*Total Price:* ₹${ad.price.toLocaleString("en-IN")}`;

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

  return (
    <div className="min-h-screen bg-background w-full overflow-x-hidden selection:bg-gold/30">
      <Header />

      <main className="pt-24 pb-16">
        {/* Premium Video Section */}
        <section id="premium-tour" className="container mx-auto px-4 mb-20">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-8">

              <h2 className="text-gradient-gold font-display text-2xl md:text-4xl font-bold mt-4 flex items-center justify-center gap-3 group">
                <img src="/logo-black-big.webp" alt="GRD Logo" className="w-8 h-8 md:w-10 h-10 object-contain rounded-full shadow-md shadow-gold/20" />
                Golden Nirvan County
                <a
                  href="https://grdindia.co.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center p-1 md:p-1.5 rounded-full bg-gold/10 hover:bg-gold/20 border border-gold/30 hover:border-gold text-gold transition-all duration-300"
                  title="Visit GRD India"
                >
                  <ArrowUpRight className="w-4 h-4 md:w-5 h-5" />
                </a>
              </h2>

            </div>
            <div className="relative rounded-2xl overflow-hidden border border-gold/25 shadow-2xl shadow-gold/10 bg-black/40 group">
              <video
                src="/Golden Nirvan County - Premium Sales Film_1080p (2).mp4"
                className="w-full h-auto aspect-video object-cover"
                autoPlay
                muted
                loop
                playsInline
                controls
              />
            </div>
          </div>
        </section>

        {/* Premium Presentations Section */}
        <section id="presentations" className="container mx-auto px-4 mb-20">
          <div className="max-w-5xl mx-auto">


            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1 */}
              <div className="bg-card/40 border border-border/60 hover:border-gold/30 p-6 rounded-2xl shadow-sm hover:shadow-gold/5 transition-all duration-300 flex flex-col justify-between group">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center text-gold mb-4 group-hover:scale-105 transition-transform">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h4 className="font-display text-lg font-bold text-foreground group-hover:text-gold transition-colors flex items-center gap-2.5">
                    <img src="/logo-black-big.webp" alt="GRD Logo" className="w-6 h-6 object-contain rounded-full shadow-sm shadow-gold/10" />
                    Golden Nirvan County - Project Sale
                  </h4>
                  <p className="text-muted-foreground text-xs mt-2 leading-relaxed">
                    View complete project information including zoning plans, layouts, pricing options, and premium specifications.
                  </p>
                </div>
                <div className="mt-6">
                  <a
                    href="/Golden_Nirvan_County_Project_Sale_FINAL.pptx"
                    download
                    className="inline-flex w-full items-center justify-center gap-2 bg-gold hover:bg-gold-light text-primary-foreground font-bold py-3 px-4 rounded-xl text-sm transition-all duration-300 shadow-md shadow-gold/10"
                  >
                    <Download className="w-4 h-4" />
                    Download Project PPTX
                  </a>
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-card/40 border border-border/60 hover:border-gold/30 p-6 rounded-2xl shadow-sm hover:shadow-gold/5 transition-all duration-300 flex flex-col justify-between group">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center text-gold mb-4 group-hover:scale-105 transition-transform">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h4 className="font-display text-lg font-bold text-foreground group-hover:text-gold transition-colors flex items-center gap-2.5">
                    <img src="/logo-black-big.webp" alt="GRD Logo" className="w-6 h-6 object-contain rounded-full shadow-sm shadow-gold/10" />
                    Golden Nirvan County - Plots Sale
                  </h4>
                  <p className="text-muted-foreground text-xs mt-2 leading-relaxed">
                    Access detailed estate planning layouts, individual plot sizes, survey numbers, and purchasing guides.
                  </p>
                </div>
                <div className="mt-6">
                  <a
                    href="/Golden_Nirvan_Estate_Plot_Sale_FINAL.pptx"
                    download
                    className="inline-flex w-full items-center justify-center gap-2 bg-gold hover:bg-gold-light text-primary-foreground font-bold py-3 px-4 rounded-xl text-sm transition-all duration-300 shadow-md shadow-gold/10"
                  >
                    <Download className="w-4 h-4" />
                    Download Estate PPTX
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic Digital Ads feed - NOW AT THE TOP */}
        <section id="digital-ads" className="container mx-auto px-4 mb-20">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <h1 className="font-display text-3xl md:text-5xl font-bold text-foreground">
                  Active Listings <span className="text-gradient-gold">Feed</span>
                </h1>
                <p className="text-muted-foreground text-sm mt-3 max-w-md">
                  Browse verified listings in real-time. Want to list yours?{" "}
                  <span
                    onClick={() => document.getElementById("owner-cta")?.scrollIntoView({ behavior: "smooth" })}
                    className="text-gold font-semibold underline cursor-pointer hover:text-gold-light transition-colors"
                  >
                    Scroll below to submit property details ↓
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-3">


                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => loadAds(true)}
                  className="border-border text-foreground hover:bg-muted flex items-center gap-2"
                  disabled={isLoadingFeed}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFeed ? "animate-spin" : ""}`} />
                  {isLoadingFeed ? "Syncing..." : "Sync"}
                </Button>
              </div>
            </div>

            {/* Cards Grid */}
            {isLoadingFeed ? (
              <div className="flex justify-center items-center py-20 text-muted-foreground">
                <RefreshCw className="w-8 h-8 animate-spin text-gold mr-3" />
                <span>Loading listings directly from Google Sheets...</span>
              </div>
            ) : ads.length === 0 ? (
              <div className="text-center py-20 border border-dashed border-border rounded-xl text-muted-foreground">
                No properties found. Sync the spreadsheet feed or scroll down to list.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ads.map((ad) => (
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
                        <span className="text-xs text-muted-foreground">Total Price:</span>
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
            )}
          </div>
        </section>

        {/* Property Owner CTA Section - NOW AT THE BOTTOM */}
        <section id="owner-cta" className="bg-secondary/20 border-t border-b border-border/40 py-20 scroll-mt-24">
          <div className="container mx-auto px-4 text-center">
            <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground leading-tight mb-6">
              Are you a <span className="text-gradient-gold">Property Owner</span>?
            </h2>
            <p className="text-muted-foreground text-md max-w-xl mx-auto mb-10 leading-relaxed">
              Submit your Hyderabad commercial offices or residential flats for sale/rent via our official form to get featured in our active listings feed above.
            </p>

            {/* Beautiful interactive CTA for Property Owners */}
            <div className="max-w-2xl mx-auto bg-card/40 border border-gold/25 p-8 rounded-2xl shadow-xl relative overflow-hidden backdrop-blur-sm">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full blur-xl" />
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
            </div>
          </div>
        </section>


      </main>

      <Footer />
    </div>
  );
};

export default Index;