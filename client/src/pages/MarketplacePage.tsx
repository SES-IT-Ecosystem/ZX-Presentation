import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, MapPin, BedDouble, Bath, Compass, CheckCircle2, Search, ArrowRight, ShieldAlert, Sparkles, Building2 } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

interface Property {
  id: number;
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
}

const MOCK_PROPERTIES: Property[] = [
  {
    id: 1,
    title: 'Prestige Lakeside Habitat - Tower 4',
    city: 'Bengaluru',
    location: 'Varthur, Whitefield',
    region: 'INDIA',
    listingType: 'RENT',
    price: '48000',
    securityDeposit: '150000',
    bedrooms: 2,
    bathrooms: 2,
    facing: 'EAST',
    carpetAreaSqFt: 1250,
    petFriendly: true,
    bachelorFriendly: true,
    verificationStatus: 'VERIFIED',
    ownerType: 'Verified Owner (Title Deed Verified)',
  },
  {
    id: 2,
    title: 'The Marina Gate Tower 2 Luxury Waterfront',
    city: 'Dubai',
    location: 'Dubai Marina',
    region: 'UAE',
    listingType: 'RENT',
    price: '11500',
    securityDeposit: '5750',
    bedrooms: 1,
    bathrooms: 2,
    facing: 'NORTH_EAST',
    carpetAreaSqFt: 920,
    petFriendly: false,
    bachelorFriendly: true,
    verificationStatus: 'VERIFIED',
    ownerType: 'Verified Landlord (EJARI / Title Deed)',
  },
  {
    id: 3,
    title: 'Hiranandani Gardens Somerset',
    city: 'Mumbai',
    location: 'Powai',
    region: 'INDIA',
    listingType: 'BUY',
    price: '28500000',
    securityDeposit: '0',
    bedrooms: 3,
    bathrooms: 3,
    facing: 'NORTH',
    carpetAreaSqFt: 1540,
    petFriendly: true,
    bachelorFriendly: false,
    verificationStatus: 'VERIFIED',
    ownerType: 'Direct Owner (Society NOC Ready)',
  },
  {
    id: 4,
    title: 'Emaar Beachfront Sunrise Bay',
    city: 'Dubai',
    location: 'Dubai Harbour',
    region: 'UAE',
    listingType: 'BUY',
    price: '2900000',
    securityDeposit: '0',
    bedrooms: 2,
    bathrooms: 2,
    facing: 'WEST',
    carpetAreaSqFt: 1380,
    petFriendly: true,
    bachelorFriendly: true,
    verificationStatus: 'VERIFIED',
    ownerType: 'Direct Landlord (Oqood/Title Deed)',
  },
];

export default function MarketplacePage() {
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | 'INDIA' | 'UAE'>('ALL');
  const [listingFilter, setListingFilter] = useState<'ALL' | 'RENT' | 'BUY'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [bookedId, setBookedId] = useState<number | null>(null);

  const filteredProperties = MOCK_PROPERTIES.filter((p) => {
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
            {['ALL', 'RENT', 'BUY'].map((t) => (
              <button
                key={t}
                onClick={() => setListingFilter(t as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  listingFilter === t ? 'bg-slate-200 text-slate-950' : 'bg-slate-950 border border-slate-800 text-slate-400'
                }`}
              >
                {t === 'ALL' ? 'Rent & Buy' : t}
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {filteredProperties.map((p) => {
            const currency = p.region === 'INDIA' ? '₹' : 'AED ';
            const isRent = p.listingType === 'RENT';
            const priceFormatted = Number(p.price).toLocaleString();

            return (
              <Card
                key={p.id}
                className="bg-slate-900 border-slate-800 hover:border-amber-500/50 transition-all text-white overflow-hidden shadow-2xl flex flex-col justify-between"
              >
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

                  {/* Specs Pill Matrix */}
                  <div className="grid grid-cols-3 gap-2 mt-5 py-3 border-y border-slate-800/80 text-xs text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <BedDouble className="w-4 h-4 text-amber-400" />
                      <span>{p.bedrooms} BHK</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Bath className="w-4 h-4 text-amber-400" />
                      <span>{p.bathrooms} Baths</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Compass className="w-4 h-4 text-amber-400" />
                      <span>Facing: {p.facing}</span>
                    </div>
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
        </div>
      </main>
      <Footer />
    </div>
  );
}

