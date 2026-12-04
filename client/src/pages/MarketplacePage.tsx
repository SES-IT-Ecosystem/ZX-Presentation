import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, MapPin, BedDouble, Bath, Compass, CheckCircle2, Search, ArrowRight, ShieldAlert, Sparkles, Building2, RefreshCw } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { toast } from 'sonner';
import { fetchProperties, Property } from '@/lib/spreadsheet';

interface MarketplaceProperty {
  id: string;
  title: string;
  city: string;
  location: string;
  region: 'INDIA' | 'UAE';
  listingType: 'RENT' | 'BUY' | 'CO_LIVING';
  price: string;
  securityDeposit: string;
  bedrooms: number;
  bathrooms: number;
  facing: string;
  carpetAreaSqFt: number;
  petFriendly: boolean;
  bachelorFriendly: boolean;
  verificationStatus: 'VERIFIED' | 'PENDING';
  ownerType: string;
  // New fields from spreadsheet
  propertyType: string;
  transactionType: string;
  description: string;
  images: string[];
  sqftRange?: string;
  rawRate: string;
}

function mapSpreadsheetProperty(p: Property): MarketplaceProperty {
  const isIndia = !p.location.toLowerCase().includes("dubai") && !p.location.toLowerCase().includes("uae");
  const isRent = p.type === "rent";
  const isBuy = p.type === "buy";
  const isLease = p.type === "lease";
  
  let listingType: 'RENT' | 'BUY' | 'CO_LIVING' = 'BUY';
  if (isRent) listingType = 'RENT';
  else if (isLease) listingType = 'CO_LIVING';

  // Estimate bedrooms/bathrooms from sqft (only for residential)
  const isResidential = p.propertyType.toLowerCase().includes("residential");
  const bedrooms = isResidential ? Math.max(1, Math.floor(p.sqft / 800)) : 0;
  const bathrooms = isResidential ? Math.max(1, Math.floor(p.sqft / 1000)) : 0;

  // Extract city from location
  const cityParts = p.location.split(',').map(s => s.trim());
  const city = cityParts[cityParts.length - 1] || (isIndia ? "Hyderabad" : "Dubai");

  // Format price with rate info
  const rateNum = parseFloat(p.rawRate) || 0;
  const sizeNum = p.sqft;
  let priceDisplay = "Price on request";
  if (rateNum > 0 && sizeNum > 0) {
    const total = rateNum * sizeNum;
    priceDisplay = `₹${total.toLocaleString("en-IN")}`;
  } else if (p.rawRate && p.rawRate !== "Contact for info") {
    priceDisplay = p.rawRate;
  }

  // Security deposit for rentals
  let securityDeposit = "0";
  if (isRent && rateNum > 0 && sizeNum > 0) {
    securityDeposit = String(Math.round(rateNum * sizeNum * 2));
  }

  return {
    id: p.id,
    title: p.title,
    city,
    location: p.location,
    region: isIndia ? 'INDIA' : 'UAE',
    listingType,
    price: priceDisplay,
    securityDeposit,
    bedrooms,
    bathrooms,
    facing: "East", // Default, could be added to spreadsheet
    carpetAreaSqFt: p.sqft,
    petFriendly: true,
    bachelorFriendly: true,
    verificationStatus: 'VERIFIED',
    ownerType: `Verified Owner (${p.contact.name})`,
    // New fields from spreadsheet
    propertyType: p.propertyType,
    transactionType: p.transactionType,
    description: p.description,
    images: p.images,
    sqftRange: p.sqftRange,
    rawRate: p.rawRate,
  };
}

export default function MarketplacePage() {
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | 'INDIA' | 'UAE'>('ALL');
  const [listingFilter, setListingFilter] = useState<'ALL' | 'RENT' | 'BUY' | 'CO_LIVING'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [bookedId, setBookedId] = useState<string | null>(null);
  const [properties, setProperties] = useState<MarketplaceProperty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch properties from spreadsheet
  useEffect(() => {
    const loadProperties = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchProperties();
        if (data !== null) {
          setProperties(data.map(mapSpreadsheetProperty));
        } else {
          setError("Failed to load properties from spreadsheet");
        }
      } catch (err) {
        setError("Failed to load properties");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    loadProperties();
  }, []);

  const filteredProperties = properties.filter((p) => {
    const matchesRegion = selectedRegion === 'ALL' || p.region === selectedRegion;
    const matchesType = listingFilter === 'ALL' || p.listingType === listingFilter;
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.location.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRegion && matchesType && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl mx-auto px-4 py-12 w-full">
        {/* Banner */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 bg-emerald-500/10 mb-3 px-3 py-1">
            <ShieldCheck className="w-3.5 h-3.5 mr-1 inline" /> 100% Zero-Broker Verified Inventory
          </Badge>
          <h1 className="text-3xl md:text-5xl font-serif font-semibold text-white mb-3">
            Verified Living Marketplace
          </h1>
          <p className="text-slate-400 text-sm md:text-base">
            Every home is validated against legal title deeds and owner identity. No ghost listings, no broker arbitrage, and transparent deposits.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 mb-8 backdrop-blur-xl shadow-xl flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedRegion('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedRegion === 'ALL' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              All Regions
            </button>
            <button
              onClick={() => setSelectedRegion('INDIA')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedRegion === 'INDIA' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              🇮🇳 India
            </button>
            <button
              onClick={() => setSelectedRegion('UAE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedRegion === 'UAE' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              🇦🇪 UAE (Dubai)
            </button>
          </div>

          <div className="flex gap-2">
            {['ALL', 'RENT', 'BUY', 'CO_LIVING'].map((t) => (
              <button
                key={t}
                onClick={() => setListingFilter(t as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  listingFilter === t ? 'bg-slate-200 text-slate-950' : 'bg-slate-950 border border-slate-800 text-slate-400'
                }`}
              >
                {t === 'ALL' ? 'All Types' : t === 'CO_LIVING' ? 'Co-Living' : t}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by city or society..."
              className="pl-9 bg-slate-950 border-slate-800 text-white text-xs h-9"
            />
          </div>
        </div>

        {/* Property Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="bg-slate-900 border-slate-800 animate-pulse">
                <div className="p-6 space-y-4">
                  <div className="h-5 bg-slate-800 rounded w-1/4" />
                  <div className="h-6 bg-slate-800 rounded w-1/2" />
                  <div className="h-4 bg-slate-800 rounded w-full" />
                  <div className="grid grid-cols-3 gap-2">
                    <div className="h-8 bg-slate-800 rounded" />
                    <div className="h-8 bg-slate-800 rounded" />
                    <div className="h-8 bg-slate-800 rounded" />
                  </div>
                  <div className="h-8 bg-slate-800 rounded w-1/2" />
                </div>
              </Card>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 text-slate-400">
            <p>{error}</p>
            <Button variant="outline" onClick={() => window.location.reload()} className="mt-4">
              <RefreshCw className="w-4 h-4 mr-2" /> Retry
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {filteredProperties.map((p) => {
              const currency = p.region === 'INDIA' ? '₹' : 'AED ';
              const isRent = p.listingType === 'RENT';
              const isResidential = p.propertyType.toLowerCase().includes("residential");
              const priceNum = Number(p.price.replace(/[₹,]/g, ''));
              const priceFormatted = isNaN(priceNum) ? p.price : priceNum.toLocaleString();

              // Images for carousel
              const images = p.images.length > 0 ? p.images : [`https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80&sig=${p.id}`];

              return (
                <Card
                  key={p.id}
                  className="bg-slate-900 border-slate-800 hover:border-amber-500/50 transition-all text-white overflow-hidden shadow-2xl flex flex-col justify-between relative"
                >
                  {/* Image Carousel */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={images[0]}
                      alt={p.title}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                    {images.length > 1 && (
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                        {images.map((_, i) => (
                          <span
                            key={i}
                            className={`w-2 h-2 rounded-full transition-all ${i === 0 ? "bg-amber-500 w-6" : "bg-white/50 hover:bg-white/75"}`}
                          />
                        ))}
                      </div>
                    )}
                    {/* Transaction Type Badge */}
                    <div className="absolute top-2 right-2">
                      <Badge className="bg-amber-500/90 text-slate-950 text-[10px] font-semibold capitalize">
                        {p.transactionType}
                      </Badge>
                    </div>
                    {/* Property Type Badge */}
                    <div className="absolute top-2 left-2">
                      <Badge className="bg-blue-500/90 text-white text-[10px] font-semibold">
                        {p.propertyType}
                      </Badge>
                    </div>
                  </div>

                  <div className="p-6">
                    {/* Top Badges */}
                    <div className="flex justify-between items-start gap-2 mb-4">
                      <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[11px] flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> {p.ownerType}
                      </Badge>
                      <Badge variant="outline" className="text-slate-400 border-slate-800 text-[10px]">
                        {p.region === 'INDIA' ? '🇮🇳 India' : '🇦🇪 UAE'}
                      </Badge>
                    </div>

                    {/* Title & Location */}
                    <h3 className="text-xl font-serif font-bold text-slate-100 hover:text-amber-400 transition-colors">
                      {p.title}
                    </h3>
                    <div className="flex items-center text-xs text-slate-400 mt-2 gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>{p.location}, {p.city}</span>
                    </div>

                    {/* Description Preview */}
                    {p.description && (
                      <p className="mt-3 text-xs text-slate-400 line-clamp-2 italic">
                        {p.description.substring(0, 200)}{p.description.length > 200 ? '...' : ''}
                      </p>
                    )}

                    {/* Specs Pill Matrix */}
                    <div className="grid grid-cols-3 gap-2 mt-5 py-3 border-y border-slate-800/80 text-xs text-slate-300">
                      {isResidential && p.bedrooms > 0 && (
                        <div className="flex items-center gap-1.5">
                          <BedDouble className="w-4 h-4 text-amber-400" />
                          <span>{p.bedrooms} BHK</span>
                        </div>
                      )}
                      {isResidential && p.bathrooms > 0 && (
                        <div className="flex items-center gap-1.5">
                          <Bath className="w-4 h-4 text-amber-400" />
                          <span>{p.bathrooms} Baths</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1.5">
                        <Compass className="w-4 h-4 text-amber-400" />
                        <span>Facing: {p.facing}</span>
                      </div>
                    </div>

                    {/* Size */}
                    <div className="mt-3 text-xs text-slate-400">
                      <span className="font-medium">Size: </span>
                      {p.sqftRange || `${p.carpetAreaSqFt.toLocaleString()} sq ft`}
                    </div>

                    {/* Pricing Details */}
                    <div className="mt-5 flex items-baseline justify-between">
                      <div>
                        <span className="text-2xl font-serif font-bold text-amber-400">
                          {currency}{priceFormatted}
                        </span>
                        {isRent && <span className="text-xs text-slate-400"> / month</span>}
                      </div>
                      {isRent && (
                        <span className="text-xs text-slate-400">
                          Deposit: <strong className="text-slate-200">{currency}{Number(p.securityDeposit).toLocaleString()}</strong>
                        </span>
                      )}
                    </div>
                    
                    {/* Rate info */}
                    {p.rawRate && p.rawRate !== "Contact for info" && (
                      <div className="mt-2 text-xs text-slate-400">
                        Rate: <span className="font-medium">{p.rawRate}</span>
                      </div>
                    )}
                  </div>

                  {/* Footer Action */}
                  <div className="p-4 bg-slate-950/60 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Ready for Move-in Inspection
                    </span>
                    <Button
                      onClick={() => setBookedId(p.id)}
                      size="sm"
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs px-4"
                    >
                      {bookedId === p.id ? 'Hold Locked ✓' : 'Lock Property →'}
                    </Button>
                  </div>
                </Card>
              );
            })}
            {filteredProperties.length === 0 && (
              <div className="col-span-full text-center py-12 text-slate-400">
                No properties found matching your filters.
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

