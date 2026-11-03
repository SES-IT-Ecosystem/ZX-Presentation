import React, { useState, useMemo } from 'react';
import {
  Phone,
  MessageCircle,
  Home,
  Building2,
  ShoppingBag,
  Trees,
  TrendingUp,
  MapPin,
  Search,
  CheckCircle2,
  ArrowUpRight,
  Calendar,
  Plus,
  X,
  Sun,
  Moon,
  Compass,
  Maximize2,
  Heart,
} from 'lucide-react';

// ============================================================================
// BRAND CONSTANTS (FROM UPLOADED JAMEENX REALTY POSTER)
// ============================================================================
const BRAND_PHONE_DISPLAY = '7702688776';
const BRAND_PHONE_TEL = 'tel:+917702688776';
const BRAND_WHATSAPP_BASE = 'https://wa.me/917702688776';

// The 5 exact service pillars from the JameenX Realty poster
const SERVICE_PILLARS = [
  {
    id: 'residential',
    title: 'RESIDENTIAL',
    line1: 'BUY | SELL | RENT',
    line2: 'Villas • Apartments • Penthouses',
    icon: Home,
    badge: 'Buy • Sell • Rent',
  },
  {
    id: 'corporate',
    title: 'CORPORATE LEASING',
    line1: 'OFFICE SPACES',
    line2: 'PLUG & PLAY',
    icon: Building2,
    badge: 'Office & Plug & Play',
  },
  {
    id: 'retail',
    title: 'RETAIL LEASING',
    line1: 'SHOPS | SHOWROOMS',
    line2: 'MALL SPACES',
    icon: ShoppingBag,
    badge: 'Shops & Showrooms',
  },
  {
    id: 'plots',
    title: 'LAND & PLOTS SALE',
    line1: 'AGRICULTURAL',
    line2: 'COMMERCIAL',
    icon: Trees,
    badge: 'Agri & Commercial Land',
  },
  {
    id: 'investment',
    title: 'INVESTMENT OPPORTUNITIES',
    line1: 'HIGH VALUE',
    line2: 'PROPERTIES',
    icon: TrendingUp,
    badge: 'High ROI Assets',
  },
];

// Initial properties across all 5 verticals
const INITIAL_PROPERTIES = [
  {
    id: 'JX-101',
    title: '4 BHK Ultra-Luxury Triplex Sky Villa',
    category: 'residential',
    categoryLabel: 'Residential',
    transactionType: 'Buy',
    priceDisplay: '₹ 4.85 Cr',
    priceNumeric: 48500000,
    location: 'Kokapet Neopolis, Hyderabad',
    area: '4,650 Sq.Ft',
    facing: 'East Facing',
    status: 'Ready to Move',
    featured: true,
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80',
    highlights: ['Private Elevator Lobby', 'Panoramic Lake & Skyline View', '4 Covered EV Car Parks', 'Clubhouse & Infinity Pool'],
    description: 'Signature luxury residence with double-height living area, imported Italian marble flooring, and 100% Vastu compliance.',
  },
  {
    id: 'JX-102',
    title: 'Grade-A Plug & Play IT Office Floor',
    category: 'corporate',
    categoryLabel: 'Corporate Leasing',
    transactionType: 'Lease',
    priceDisplay: '₹ 92 / Sq.Ft (₹ 11.04 L/Mo)',
    priceNumeric: 1104000,
    location: 'HITEC City Main Road, Madhapur',
    area: '12,000 Sq.Ft',
    facing: 'North-East Entry',
    status: 'Immediate Handover',
    featured: true,
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80',
    highlights: ['165 Modular Workstations', '3 Executive Boardrooms', '100% DG Power Backup', '2 Mins Walk to Raidurg Metro'],
    description: 'Fully fitted Grade-A corporate office space ideal for IT/GCC enterprises, complete with server room, cafeteria, and biometric access.',
  },
  {
    id: 'JX-103',
    title: 'High-Street Double-Height Retail Showroom',
    category: 'retail',
    categoryLabel: 'Retail Leasing',
    transactionType: 'Lease',
    priceDisplay: '₹ 3.60 Lakhs / Month',
    priceNumeric: 360000,
    location: 'Road No. 36, Jubilee Hills',
    area: '3,200 Sq.Ft',
    facing: '60 Ft Glass Frontage',
    status: 'Prime High-Street',
    featured: true,
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80',
    highlights: ['60 Ft Main Road Visibility', 'Dedicated Valet Parking Bay', 'High Footfall Luxury Corridor', 'Suitable for Flagship Brands'],
    description: 'Rare main-road retail showroom space on Jubilee Hills Road No. 36, ideal for luxury apparel, jewellery, automobile, or flagship experiential stores.',
  },
  {
    id: 'JX-104',
    title: 'HMDA Approved Commercial Corner Plot',
    category: 'plots',
    categoryLabel: 'Land & Plots Sale',
    transactionType: 'Buy',
    priceDisplay: '₹ 85,000 / Sq.Yd (₹ 6.80 Cr)',
    priceNumeric: 68000000,
    location: 'Tellapur Growth Corridor, Hyderabad',
    area: '800 Sq.Yds',
    facing: 'North-East Corner (100 Ft Road)',
    status: 'Clear Title & LRS Paid',
    featured: true,
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80',
    highlights: ['100 Ft & 60 Ft Dual Road Corner', 'Commercial / Mixed-Use Zone', '3 Mins from ORR Exit 2', 'Spot Registration Ready'],
    description: 'High-appreciation commercial plot on a 100-ft master plan road with crystal-clear link documents and immediate construction permission eligibility.',
  },
  {
    id: 'JX-105',
    title: 'Pre-Leased MNC Commercial Building (8.4% ROI)',
    category: 'investment',
    categoryLabel: 'Investment Opportunities',
    transactionType: 'Investment',
    priceDisplay: '₹ 18.50 Cr (Assured Rental)',
    priceNumeric: 185000000,
    location: 'Gachibowli Financial Corridor',
    area: '22,500 Sq.Ft Built-up',
    facing: 'East Facing Main Road',
    status: '9-Yr Lock-In Tenant',
    featured: true,
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80',
    highlights: ['₹ 12.95 Lakhs/Mo Rental Income', 'Fortune-500 Tech Tenant', '15% Rent Escalation Every 3 Yrs', '8.4% Net Annual Yield'],
    description: 'Trophy income-generating asset leased to a global enterprise with a 9-year lock-in period and zero maintenance overhead for the owner.',
  },
  {
    id: 'JX-106',
    title: '3 BHK Fully Furnished Designer Residence',
    category: 'residential',
    categoryLabel: 'Residential',
    transactionType: 'Rent',
    priceDisplay: '₹ 75,000 / Month',
    priceNumeric: 75000,
    location: 'Financial District, Nanakramguda',
    area: '2,240 Sq.Ft',
    facing: 'East Facing',
    status: 'Immediate Move-In',
    featured: false,
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
    highlights: ['Walkable to WaveRock & Amazon', 'Centralized VRV Air Conditioning', 'Full Modular Kitchen', '5-Star Gated Community'],
    description: 'Turnkey executive 3 BHK residence in a premier gated society with indoor heated pool, squash courts, and 24/7 concierge security.',
  },
];

// ============================================================================
// CUSTOM SVG EMBLEM (RECREATING THE JAMEENX REALTY POSTER LOGO)
// ============================================================================
function JameenXPosterEmblem({ size = 'lg', isDark = false }: { size?: 'sm' | 'lg'; isDark?: boolean }) {
  const isLarge = size === 'lg';
  return (
    <div className="flex flex-col items-center select-none">
      <svg
        viewBox="0 0 320 145"
        className={isLarge ? 'w-44 xs:w-52 sm:w-64 md:w-72 h-auto' : 'w-24 sm:w-32 h-auto'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9E498" />
            <stop offset="45%" stopColor="#D4AF37" />
            <stop offset="80%" stopColor="#AA7C11" />
            <stop offset="100%" stopColor="#F3D87D" />
          </linearGradient>
          <linearGradient id="darkTower" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#26262B" />
            <stop offset="100%" stopColor="#09090B" />
          </linearGradient>
        </defs>

        {/* High-Rise Towers (Right) */}
        <rect x="155" y="18" width="18" height="92" fill="url(#darkTower)" stroke="url(#goldGrad)" strokeWidth="1.5" />
        <rect x="176" y="8" width="24" height="105" fill="url(#goldGrad)" />
        <rect x="182" y="16" width="6" height="90" fill="#111115" />
        <rect x="205" y="28" width="22" height="86" fill="url(#darkTower)" stroke="url(#goldGrad)" strokeWidth="1.5" />
        <polygon points="233,44 252,32 252,115 233,115" fill="url(#goldGrad)" />

        {/* Roof (Left/Center) */}
        <polygon points="56,82 126,24 185,74 170,74 126,38 72,82" fill="url(#darkTower)" />
        <polygon points="74,86 126,43 178,86 164,86 126,54 88,86" fill="url(#goldGrad)" />
        <polygon points="88,85 126,54 164,85 164,114 88,114" fill={isDark ? '#18181D' : '#FFFDF9'} />

        {/* Window */}
        <rect x="115" y="72" width="10" height="10" fill={isDark ? '#D4AF37' : '#0D0D10'} />
        <rect x="128" y="72" width="10" height="10" fill={isDark ? '#D4AF37' : '#0D0D10'} />
        <rect x="115" y="85" width="10" height="10" fill={isDark ? '#D4AF37' : '#0D0D10'} />
        <rect x="128" y="85" width="10" height="10" fill={isDark ? '#D4AF37' : '#0D0D10'} />

        {/* Wave Arch */}
        <path d="M15 126 C 95 92, 165 102, 305 110 C 225 118, 125 106, 15 126 Z" fill="url(#goldGrad)" />
        <path d="M30 132 C 115 105, 195 114, 290 118" stroke="url(#goldGrad)" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      <div className="text-center -mt-1 sm:-mt-2">
        <div className="flex items-baseline justify-center tracking-wider">
          <span
            className={`font-serif font-extrabold ${
              isLarge ? 'text-3xl xs:text-4xl sm:text-5xl md:text-6xl' : 'text-lg sm:text-2xl'
            } ${isDark ? 'text-white' : 'text-neutral-950'}`}
            style={{ letterSpacing: '0.06em' }}
          >
            JAMEEN
          </span>
          <span
            className={`font-serif font-black ${
              isLarge ? 'text-4xl xs:text-5xl sm:text-6xl md:text-7xl' : 'text-xl sm:text-3xl'
            } bg-gradient-to-b from-amber-300 via-yellow-500 to-amber-700 bg-clip-text text-transparent drop-shadow-sm`}
          >
            X
          </span>
        </div>

        <div className="flex items-center justify-center gap-2 sm:gap-3 mt-0.5">
          <span className="h-[2px] w-6 xs:w-10 sm:w-16 bg-gradient-to-r from-transparent via-amber-500 to-amber-600" />
          <span
            className={`font-bold uppercase ${
              isLarge ? 'text-xs xs:text-sm sm:text-lg md:text-xl tracking-[0.35em] sm:tracking-[0.45em]' : 'text-[9px] sm:text-[10px] tracking-[0.3em]'
            } ${isDark ? 'text-amber-300' : 'text-neutral-900'}`}
          >
            REALTY
          </span>
          <span className="h-[2px] w-6 xs:w-10 sm:w-16 bg-gradient-to-l from-transparent via-amber-500 to-amber-600" />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN PAGE COMPONENT (FULL RESPONSIVE BREAKPOINTS: Mobile, Tab, Laptop, Desktop)
// ============================================================================
export default function BasicIndex() {
  const [theme, setTheme] = useState<'ivory' | 'obsidian'>('ivory');
  const isDark = theme === 'obsidian';

  const [properties, setProperties] = useState(INITIAL_PROPERTIES);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTransaction, setSelectedTransaction] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [savedIds, setSavedIds] = useState<string[]>(['JX-101', 'JX-103']);

  const [activePropertyModal, setActivePropertyModal] = useState<any>(null);
  const [showAddListingModal, setShowAddListingModal] = useState(false);
  const [showCallbackModal, setShowCallbackModal] = useState(false);
  const [callbackSuccessMessage, setCallbackSuccessMessage] = useState('');

  const [leadForm, setLeadForm] = useState({
    name: '',
    phone: '',
    interest: 'Schedule Site Visit',
  });

  const [newListing, setNewListing] = useState({
    title: '',
    category: 'residential',
    transactionType: 'Buy',
    priceDisplay: '',
    location: '',
    area: '',
    facing: 'East Facing',
    status: 'Ready to Move',
  });

  const filteredProperties = useMemo(() => {
    return properties
      .filter((item) => {
        if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
        if (selectedTransaction !== 'all' && item.transactionType.toLowerCase() !== selectedTransaction.toLowerCase()) {
          return false;
        }
        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase();
          const matchText = `${item.title} ${item.location} ${item.categoryLabel} ${item.area} ${item.facing} ${item.highlights.join(' ')}`.toLowerCase();
          if (!matchText.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.priceNumeric - b.priceNumeric;
        if (sortBy === 'price-desc') return b.priceNumeric - a.priceNumeric;
        return Number(b.featured) - Number(a.featured);
      });
  }, [properties, selectedCategory, selectedTransaction, searchQuery, sortBy]);

  const toggleSaveProperty = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const getWhatsAppUrl = (property?: any) => {
    if (!property) {
      return `${BRAND_WHATSAPP_BASE}?text=${encodeURIComponent(
        'Hello JameenX Realty (7702688776), I visited your website and would like to speak with a property expert.'
      )}`;
    }
    const message = `Hello JameenX Realty, I am interested in:\n• Property: ${property.title} (${property.id})\n• Category: ${property.categoryLabel} (${property.transactionType})\n• Price: ${property.priceDisplay}\n• Location: ${property.location}\nPlease share site visit details.`;
    return `${BRAND_WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetTitle = activePropertyModal ? activePropertyModal.title : 'General Consultation';
    setCallbackSuccessMessage(
      `Thank you, ${leadForm.name || 'Valued Client'}! An advisor will call you at ${leadForm.phone} regarding "${targetTitle}".`
    );
    setLeadForm({ name: '', phone: '', interest: 'Schedule Site Visit' });
  };

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListing.title.trim() || !newListing.priceDisplay.trim()) return;

    const pillarObj = SERVICE_PILLARS.find((p) => p.id === newListing.category) || SERVICE_PILLARS[0];
    const created = {
      id: `JX-${111 + properties.length}`,
      title: newListing.title.trim(),
      category: newListing.category,
      categoryLabel: pillarObj.title,
      transactionType: newListing.transactionType,
      priceDisplay: newListing.priceDisplay.trim(),
      priceNumeric: 25000000,
      location: newListing.location.trim() || 'Hyderabad Prime Corridor',
      area: newListing.area.trim() || '2,500 Sq.Ft',
      facing: newListing.facing,
      status: newListing.status,
      featured: true,
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
      highlights: ['100% Vastu Compliant', 'Prime Main Road Access', 'Clear Legal Title'],
      description: 'Verified direct listing exclusively marketed by JameenX Realty. Call 7702688776 for immediate site visit.',
    };

    setProperties((prev) => [created, ...prev]);
    setShowAddListingModal(false);
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 font-sans ${
        isDark ? 'bg-[#0B0B0E] text-[#FAF6EE]' : 'bg-[#FAF6EE] text-[#111115]'
      }`}
    >
      {/* Top Header */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors ${
          isDark ? 'bg-[#0B0B0E]/95 border-amber-500/30' : 'bg-[#FAF6EE]/95 border-amber-600/30 shadow-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          {/* Logo */}
          <div className="flex items-center gap-2.5 sm:gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-neutral-950 border-2 border-amber-500 flex items-center justify-center shadow-md shrink-0">
              <span className="font-serif font-black text-lg sm:text-xl bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent">
                JX
              </span>
            </div>
            <div>
              <div className="flex items-baseline gap-0.5">
                <span className="font-serif font-extrabold text-base sm:text-xl md:text-2xl tracking-wider">
                  JAMEEN
                </span>
                <span className="font-serif font-black text-lg sm:text-2xl md:text-3xl text-amber-500">X</span>
                <span className="ml-1 text-[9px] sm:text-xs font-bold tracking-[0.25em] sm:tracking-[0.28em] text-amber-600 uppercase">
                  REALTY
                </span>
              </div>
              <p className={`text-[8px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.16em] uppercase font-semibold hidden xs:block ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                Your Space • Our Expertise • Brighter Tomorrows
              </p>
            </div>
          </div>

          {/* Desktop / Tablet Nav */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-xs font-bold uppercase tracking-wider">
            <a href="#services" className="hover:text-amber-500 transition-colors">
              5 Services
            </a>
            <a href="#listings" className="hover:text-amber-500 transition-colors">
              Properties ({properties.length})
            </a>
            <button
              onClick={() => setShowAddListingModal(true)}
              className="hover:text-amber-500 transition-colors flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5 text-amber-500" /> Post Property
            </button>
            <button
              onClick={() => {
                setActivePropertyModal(null);
                setCallbackSuccessMessage('');
                setShowCallbackModal(true);
              }}
              className="hover:text-amber-500 transition-colors"
            >
              Schedule Visit
            </button>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Theme Toggle Button */}
            <button
              onClick={() => setTheme(isDark ? 'ivory' : 'obsidian')}
              className={`p-2 sm:px-3 sm:py-2 rounded-full border text-xs font-bold flex items-center gap-1.5 transition-all ${
                isDark
                  ? 'bg-neutral-900 border-amber-500/40 text-amber-300 hover:bg-neutral-800'
                  : 'bg-white border-amber-600/40 text-neutral-900 hover:bg-amber-50'
              }`}
              title="Toggle Poster Theme"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-amber-700" />}
              <span className="hidden md:inline">{isDark ? 'Ivory Theme' : 'Dark Gold'}</span>
            </button>

            {/* Direct Call Button */}
            <a
              href={BRAND_PHONE_TEL}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full bg-neutral-950 text-amber-300 border-2 border-amber-500 hover:border-amber-300 font-extrabold text-xs sm:text-sm shadow-lg transition-transform hover:-translate-y-0.5"
            >
              <Phone className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400 fill-amber-400" />
              <span>{BRAND_PHONE_DISPLAY}</span>
            </a>

            {/* Direct WhatsApp Button */}
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs shadow-md transition-transform hover:-translate-y-0.5"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span className="hidden md:inline">WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="relative overflow-hidden py-6 sm:py-10 md:py-14 px-3 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div
            className={`relative rounded-2xl sm:rounded-[2.2rem] border-2 border-amber-500/70 overflow-hidden p-5 sm:p-8 md:p-10 lg:p-12 shadow-2xl ${
              isDark
                ? 'bg-gradient-to-b from-[#151419] via-[#0F0E13] to-[#17151C]'
                : 'bg-gradient-to-b from-[#FFFDF9] via-[#FAF5E8] to-[#F3EAD8]'
            }`}
          >
            <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto">
              {/* Emblem */}
              <JameenXPosterEmblem size="lg" isDark={isDark} />

              {/* Tagline */}
              <div className="mt-3 sm:mt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-[10px] xs:text-xs sm:text-sm md:text-base font-bold tracking-[0.16em] sm:tracking-[0.22em] uppercase">
                <span>YOUR SPACE</span>
                <span className="text-amber-500 text-sm sm:text-lg">•</span>
                <span>OUR EXPERTISE</span>
                <span className="text-amber-500 text-sm sm:text-lg">•</span>
                <span>BRIGHTER TOMORROWS</span>
              </div>

              {/* 5 Core Service Pillars */}
              <div
                id="services"
                className="w-full grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5 md:gap-4 mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-b border-amber-500/30 pb-5 sm:pb-6"
              >
                {SERVICE_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  const isSelected = selectedCategory === pillar.id;
                  return (
                    <button
                      key={pillar.id}
                      onClick={() => {
                        setSelectedCategory(isSelected ? 'all' : pillar.id);
                        document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`group flex flex-col items-center text-center p-3 sm:p-3.5 rounded-xl sm:rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-neutral-950 text-amber-300 border-amber-400 shadow-xl scale-[1.02]'
                          : isDark
                          ? 'bg-neutral-900/80 border-amber-500/25 hover:border-amber-400 text-neutral-100'
                          : 'bg-white/90 border-amber-600/25 hover:border-amber-600 text-neutral-900 shadow-sm'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mb-2 sm:mb-2.5 border transition-transform group-hover:scale-110 ${
                          isSelected
                            ? 'bg-amber-500 text-neutral-950 border-amber-300'
                            : 'bg-gradient-to-br from-neutral-950 to-neutral-800 text-amber-400 border-amber-500/50'
                        }`}
                      >
                        <Icon className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
                      </div>
                      <h3 className="font-extrabold text-[11px] sm:text-xs md:text-sm tracking-wider uppercase">
                        {pillar.title}
                      </h3>
                      <p
                        className={`text-[10px] sm:text-[11px] font-semibold mt-0.5 sm:mt-1 tracking-wide ${
                          isSelected ? 'text-amber-200' : isDark ? 'text-amber-400' : 'text-amber-800'
                        }`}
                      >
                        {pillar.line1}
                      </p>
                      <p
                        className={`text-[9px] sm:text-[10px] mt-0.5 ${
                          isSelected ? 'text-neutral-300' : isDark ? 'text-neutral-400' : 'text-neutral-600'
                        }`}
                      >
                        {pillar.line2}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Signature Gold & Black Call Pill */}
              <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full">
                <div className="inline-flex items-center justify-center bg-neutral-950 border-2 border-amber-400 rounded-full px-4 sm:px-6 md:px-8 py-2.5 sm:py-3 shadow-2xl">
                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#25D366] hover:bg-[#20bd5a] flex items-center justify-center text-white shadow-md transition-transform hover:scale-105 shrink-0"
                    title="Chat on WhatsApp"
                  >
                    <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 fill-white" />
                  </a>

                  <span className="mx-3 sm:mx-4 h-6 sm:h-8 w-[1.5px] bg-amber-500/50" />

                  <a
                    href={BRAND_PHONE_TEL}
                    className="font-sans font-black text-xl xs:text-2xl sm:text-3xl md:text-4xl tracking-wider bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent hover:opacity-90 transition-opacity"
                  >
                    {BRAND_PHONE_DISPLAY}
                  </a>
                </div>

                <button
                  onClick={() => {
                    setActivePropertyModal(null);
                    setCallbackSuccessMessage('');
                    setShowCallbackModal(true);
                  }}
                  className="w-full sm:w-auto px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-amber-300 text-neutral-950 font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-xl transition-transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Free Site Visit</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Listings */}
      <section id="listings" className="max-w-7xl mx-auto px-3 sm:px-6 pt-2 pb-16">
        <div
          className={`rounded-2xl border p-4 sm:p-6 mb-8 shadow-lg ${
            isDark ? 'bg-[#141419] border-amber-500/30' : 'bg-white border-amber-600/30'
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by location (Jubilee Hills, Kokapet, HITEC City), Villa, Office, Showroom..."
                className={`w-full pl-10 sm:pl-12 pr-10 py-2.5 sm:py-3 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none ${
                  isDark
                    ? 'bg-[#0B0B0E] border-neutral-700 text-white focus:border-amber-400'
                    : 'bg-[#FAF6EE] border-amber-600/30 text-neutral-900 focus:border-amber-600'
                }`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-500 font-bold"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Transaction Types */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {[
                { id: 'all', label: 'All Types' },
                { id: 'Buy', label: 'Buy' },
                { id: 'Rent', label: 'Rent' },
                { id: 'Lease', label: 'Lease' },
                { id: 'Investment', label: 'ROI' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTransaction(t.id)}
                  className={`px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold transition-all border ${
                    selectedTransaction === t.id
                      ? 'bg-neutral-950 text-amber-300 border-amber-400 shadow-sm'
                      : isDark
                      ? 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-amber-500/40'
                      : 'bg-[#FAF6EE] text-neutral-700 border-amber-600/20 hover:border-amber-600'
                  }`}
                >
                  {t.label}
                </button>
              ))}

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className={`px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold border focus:outline-none ${
                  isDark ? 'bg-neutral-900 text-amber-300 border-neutral-700' : 'bg-[#FAF6EE] text-neutral-900 border-amber-600/30'
                }`}
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-amber-500/20">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-amber-500 text-neutral-950 shadow'
                    : isDark
                    ? 'bg-neutral-900 text-neutral-400 hover:text-white'
                    : 'bg-neutral-200/70 text-neutral-700 hover:bg-neutral-300/70'
                }`}
              >
                All ({properties.length})
              </button>
              {SERVICE_PILLARS.map((pillar) => (
                <button
                  key={pillar.id}
                  onClick={() => setSelectedCategory(pillar.id)}
                  className={`px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all ${
                    selectedCategory === pillar.id
                      ? 'bg-amber-500 text-neutral-950 shadow'
                      : isDark
                      ? 'bg-neutral-900 text-neutral-400 hover:text-white'
                      : 'bg-neutral-200/70 text-neutral-700 hover:bg-neutral-300/70'
                  }`}
                >
                  {pillar.title}
                </button>
              ))}
            </div>

            <div className="text-[11px] sm:text-xs font-semibold text-amber-600">
              Showing <strong>{filteredProperties.length}</strong> Properties • Call:{' '}
              <a href={BRAND_PHONE_TEL} className="underline font-extrabold">
                {BRAND_PHONE_DISPLAY}
              </a>
            </div>
          </div>
        </div>

        {/* Listings Grid: Responsive 1 col (mobile), 2 col (tablet), 3 col (desktop) */}
        {filteredProperties.length === 0 ? (
          <div className="p-8 text-center border rounded-2xl">
            <p className="font-bold">No properties found.</p>
            <button onClick={() => { setSelectedCategory('all'); setSearchQuery(''); }} className="mt-3 px-4 py-2 bg-amber-500 rounded-xl text-black font-bold text-xs">
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredProperties.map((property) => {
              const isSaved = savedIds.includes(property.id);
              return (
                <div
                  key={property.id}
                  className={`group rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                    isDark
                      ? 'bg-[#141419] border-amber-500/25 hover:border-amber-400 shadow-xl'
                      : 'bg-white border-amber-600/25 hover:border-amber-600 shadow-md hover:shadow-xl'
                  }`}
                >
                  <div>
                    {/* Image with badges */}
                    <div className="relative h-48 sm:h-56 overflow-hidden bg-neutral-900">
                      <img
                        src={property.image}
                        alt={property.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-neutral-950/90 text-amber-300 border border-amber-400/60 text-[10px] font-extrabold uppercase">
                          {property.categoryLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-500 text-neutral-950 text-[10px] font-extrabold uppercase">
                          {property.transactionType}
                        </span>
                      </div>

                      <button
                        onClick={() => toggleSaveProperty(property.id)}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-neutral-950/75 border border-amber-400/40 flex items-center justify-center text-white"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-400 text-amber-400' : 'text-white'}`} />
                      </button>

                      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                        <div>
                          <span className="text-[9px] uppercase tracking-widest text-amber-300 font-bold block">
                            {property.id}
                          </span>
                          <div className="text-lg sm:text-xl font-black text-amber-300 drop-shadow">
                            {property.priceDisplay}
                          </div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/90 text-neutral-950 font-extrabold">
                          {property.status}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4 sm:p-5 space-y-3">
                      <div>
                        <h3
                          onClick={() => setActivePropertyModal(property)}
                          className="font-bold text-base sm:text-lg leading-snug cursor-pointer hover:text-amber-500 transition-colors line-clamp-1"
                        >
                          {property.title}
                        </h3>
                        <p className={`text-xs flex items-center gap-1 mt-1 font-medium ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                          <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span className="line-clamp-1">{property.location}</span>
                        </p>
                      </div>

                      <div
                        className={`grid grid-cols-2 gap-2 p-2 rounded-xl border text-xs ${
                          isDark ? 'bg-[#0B0B0E] border-neutral-800 text-neutral-300' : 'bg-[#FAF6EE] border-amber-600/20 text-neutral-800'
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          <Maximize2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span className="font-bold">{property.area}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Compass className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span className="font-semibold truncate">{property.facing}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {property.highlights.slice(0, 3).map((hl: string, index: number) => (
                          <span
                            key={index}
                            className={`text-[10px] sm:text-[11px] px-2 py-0.5 rounded-md font-medium border ${
                              isDark ? 'bg-neutral-900 border-neutral-800 text-neutral-300' : 'bg-amber-50/70 border-amber-600/20 text-neutral-800'
                            }`}
                          >
                            ✓ {hl}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div
                    className={`px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t grid grid-cols-3 gap-1.5 sm:gap-2 ${
                      isDark ? 'border-neutral-800' : 'border-amber-600/15'
                    }`}
                  >
                    <a
                      href={BRAND_PHONE_TEL}
                      className="py-2.5 rounded-xl bg-neutral-950 text-amber-300 border border-amber-500/50 text-xs font-extrabold flex items-center justify-center gap-1"
                    >
                      <Phone className="w-3 h-3 text-amber-400" />
                      <span>Call</span>
                    </a>

                    <a
                      href={getWhatsAppUrl(property)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 rounded-xl bg-[#25D366] text-white text-xs font-extrabold flex items-center justify-center gap-1"
                    >
                      <MessageCircle className="w-3 h-3 fill-white" />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      onClick={() => setActivePropertyModal(property)}
                      className="py-2.5 rounded-xl bg-amber-500 text-neutral-950 text-xs font-extrabold flex items-center justify-center gap-1"
                    >
                      <span>Details</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-neutral-950 text-neutral-300 border-t-2 border-amber-500/50 py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <div className="flex items-baseline justify-center md:justify-start gap-1">
              <span className="font-serif font-extrabold text-2xl text-white">JAMEEN</span>
              <span className="font-serif font-black text-3xl text-amber-400">X</span>
              <span className="ml-2 text-xs font-bold tracking-[0.35em] text-amber-400">REALTY</span>
            </div>
            <p className="text-xs text-amber-200/80 tracking-[0.2em] uppercase mt-1">
              YOUR SPACE • OUR EXPERTISE • BRIGHTER TOMORROWS
            </p>
          </div>

          <div className="text-center md:text-right space-y-1">
            <div className="text-xs uppercase tracking-wider text-neutral-400">Direct Contact Number</div>
            <a href={BRAND_PHONE_TEL} className="text-2xl font-black text-amber-400 hover:text-amber-300 block">
              +91 {BRAND_PHONE_DISPLAY}
            </a>
            <p className="text-[11px] text-neutral-500">© {new Date().getFullYear()} JameenX Realty. All Rights Reserved.</p>
          </div>
        </div>
      </footer>

      {/* Floating Bottom Quick Call / WhatsApp (Mobile Sticky) */}
      <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2.5">
        <a
          href={BRAND_PHONE_TEL}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-neutral-950 border-2 border-amber-400 text-amber-400 flex items-center justify-center shadow-2xl hover:scale-110 transition-transform"
          title="Call 7702688776"
        >
          <Phone className="w-5 h-5 sm:w-6 sm:h-6 fill-amber-400" />
        </a>
        <a
          href={getWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-2xl hover:scale-110 transition-transform"
          title="WhatsApp 7702688776"
        >
          <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7 fill-white" />
        </a>
      </div>

      {/* Modal 1: Property Details */}
      {activePropertyModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-neutral-950 border-2 border-amber-500/60 text-white rounded-2xl sm:rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 space-y-4 sm:space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-neutral-950 text-[10px] font-extrabold uppercase">
                  {activePropertyModal.categoryLabel} • {activePropertyModal.status}
                </span>
                <h3 className="text-lg sm:text-2xl font-bold mt-1.5">{activePropertyModal.title}</h3>
                <p className="text-xs text-neutral-400 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>{activePropertyModal.location}</span>
                </p>
              </div>
              <button onClick={() => setActivePropertyModal(null)} className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <img
              src={activePropertyModal.image}
              alt={activePropertyModal.title}
              className="w-full h-52 sm:h-64 object-cover rounded-xl border border-amber-500/30"
            />

            <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-neutral-900 border border-amber-500/30 text-xs">
              <div>
                <div className="text-[10px] text-neutral-400">Price</div>
                <div className="text-sm sm:text-base font-black text-amber-400">{activePropertyModal.priceDisplay}</div>
              </div>
              <div>
                <div className="text-[10px] text-neutral-400">Area</div>
                <div className="text-sm sm:text-base font-bold text-white">{activePropertyModal.area}</div>
              </div>
              <div>
                <div className="text-[10px] text-neutral-400">Facing</div>
                <div className="text-sm sm:text-base font-bold text-white">{activePropertyModal.facing}</div>
              </div>
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed">{activePropertyModal.description}</p>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-3 border-t border-neutral-800">
              <a
                href={BRAND_PHONE_TEL}
                className="flex-1 py-3 px-4 rounded-xl bg-amber-500 text-neutral-950 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4 fill-neutral-950" /> Call {BRAND_PHONE_DISPLAY}
              </a>
              <a
                href={getWhatsAppUrl(activePropertyModal)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-4 rounded-xl bg-[#25D366] text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-white" /> WhatsApp Inquiry
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Callback / Site Visit */}
      {showCallbackModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-neutral-950 border-2 border-amber-500/60 text-white rounded-2xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Schedule Free Site Visit</h3>
              <button onClick={() => setShowCallbackModal(false)} className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {callbackSuccessMessage ? (
              <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 text-xs space-y-3">
                <p>{callbackSuccessMessage}</p>
                <button onClick={() => setShowCallbackModal(false)} className="w-full py-2 bg-amber-500 text-black font-bold rounded-lg">
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-neutral-400 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={leadForm.name}
                    onChange={(e) => setLeadForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Enter full name"
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={leadForm.phone}
                    onChange={(e) => setLeadForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="Enter phone number"
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <button type="submit" className="w-full py-3 rounded-xl bg-amber-500 text-black font-extrabold uppercase tracking-wider">
                  Submit Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal 3: Post Property */}
      {showAddListingModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-neutral-950 border-2 border-amber-500/60 text-white rounded-2xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Add Property to Website</h3>
              <button onClick={() => setShowAddListingModal(false)} className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="space-y-3 text-xs">
              <div>
                <label className="block text-neutral-400 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={newListing.title}
                  onChange={(e) => setNewListing((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. 3 BHK Luxury Villa"
                  className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-neutral-400 mb-1">Category</label>
                  <select
                    value={newListing.category}
                    onChange={(e) => setNewListing((p) => ({ ...p, category: e.target.value }))}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-2.5 py-2 text-white"
                  >
                    {SERVICE_PILLARS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Type</label>
                  <select
                    value={newListing.transactionType}
                    onChange={(e) => setNewListing((p) => ({ ...p, transactionType: e.target.value }))}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-2.5 py-2 text-white"
                  >
                    <option value="Buy">Buy</option>
                    <option value="Rent">Rent</option>
                    <option value="Lease">Lease</option>
                    <option value="Investment">ROI Investment</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-neutral-400 mb-1">Price *</label>
                  <input
                    type="text"
                    required
                    value={newListing.priceDisplay}
                    onChange={(e) => setNewListing((p) => ({ ...p, priceDisplay: e.target.value }))}
                    placeholder="e.g. ₹ 2.50 Cr"
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Area</label>
                  <input
                    type="text"
                    value={newListing.area}
                    onChange={(e) => setNewListing((p) => ({ ...p, area: e.target.value }))}
                    placeholder="e.g. 2,400 Sq.Ft"
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-400 mb-1">Location</label>
                <input
                  type="text"
                  value={newListing.location}
                  onChange={(e) => setNewListing((p) => ({ ...p, location: e.target.value }))}
                  placeholder="e.g. Jubilee Hills, Hyderabad"
                  className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <button type="submit" className="w-full py-3 rounded-xl bg-amber-500 text-black font-extrabold uppercase tracking-wider">
                Publish Listing
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
