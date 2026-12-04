import React, { useMemo, useState, useEffect } from "react";
import {
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  ChevronDown,
  Heart,
  House,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  Square,
  X,
  RefreshCw,
} from "lucide-react";
import { fetchProperties, Property as SpreadsheetProperty, filterByCategory, searchProperties, getPropertyStats } from "@/lib/spreadsheet";
import { toast } from "sonner";

const PHONE_DISPLAY = "+91 7702688776";
const PHONE_LINK = "tel:+917702688776";
const WHATSAPP_LINK = "https://wa.me/917702688776";

// Map spreadsheet Property to BasicIndex Property format
type BasicProperty = {
  id: string;
  title: string;
  location: string;
  price: string;
  type: "Buy" | "Rent";
  kind: "Apartment" | "Villa" | "Plot" | "Commercial";
  beds: number;
  baths: number;
  area: string;
  image: string;
  tag?: string;
};

function mapSpreadsheetProperty(p: SpreadsheetProperty, index: number): BasicProperty {
  const isRent = p.type === "rent";
  const isLease = p.type === "lease";
  
  // Determine kind based on propertyCategory and propertySubType
  let kind: "Apartment" | "Villa" | "Plot" | "Commercial" = "Apartment";
  const cat = p.propertyCategory.toLowerCase();
  const subType = p.propertySubType.toLowerCase();
  
  if (cat.includes("plot") || cat.includes("land") || subType.includes("plot") || subType.includes("land")) {
    kind = "Plot";
  } else if (cat.includes("commercial") || subType.includes("office") || subType.includes("retail") || 
             subType.includes("warehouse") || subType.includes("industrial") || subType.includes("co-working")) {
    kind = "Commercial";
  } else if (subType.includes("villa") || subType.includes("bungalow") || subType.includes("independent house") || p.sqft > 3000) {
    kind = "Villa";
  } else if (subType.includes("apartment") || subType.includes("flat") || subType.includes("condo")) {
    kind = "Apartment";
  }
  
  // Format price
  const price = p.price;
  const priceStr = isRent || isLease ? `${price} / mo` : price;
  
  // Estimate beds/baths from size if not residential
  let beds = p.beds;
  let baths = p.baths;
  if (kind === "Commercial" || kind === "Plot") {
    beds = 0;
    baths = 0;
  }
  
  return {
    id: p.id,
    title: p.title,
    location: p.location,
    price: priceStr,
    type: isRent || isLease ? "Rent" : "Buy",
    kind,
    beds,
    baths,
    area: p.sqftRange || `${p.sqft.toLocaleString()} ${p.sizeUnit}`,
    image: p.image,
    tag: p.isVerified ? "Verified" : undefined,
  };
}

export default function BasicIndex() {
  const [properties, setProperties] = useState<BasicProperty[]>([]);
  const [rawProperties, setRawProperties] = useState<SpreadsheetProperty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<ReturnType<typeof getPropertyStats> | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("All");
  const [transaction, setTransaction] = useState("All");
  const [saved, setSaved] = useState<string[]>([]);
  const [selected, setSelected] = useState<BasicProperty | null>(null);

  // Fetch properties from spreadsheet
  useEffect(() => {
    const loadProperties = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchProperties();
        if (data !== null) {
          setRawProperties(data);
          setProperties(data.map(mapSpreadsheetProperty));
          setStats(getPropertyStats(data));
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

  const refreshProperties = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchProperties();
      if (data !== null) {
        setRawProperties(data);
        setProperties(data.map(mapSpreadsheetProperty));
        setStats(getPropertyStats(data));
        toast.success("Properties refreshed from spreadsheet!");
      } else {
        toast.error("Failed to sync listings from spreadsheet.");
      }
    } catch (err) {
      toast.error("Failed to sync listings from spreadsheet.");
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = useMemo(
    () =>
      properties.filter((property) => {
        const matchesSearch =
          !search ||
          `${property.title} ${property.location} ${property.kind}`
            .toLowerCase()
            .includes(search.toLowerCase());
        const matchesKind = kind === "All" || property.kind === kind;
        const matchesTransaction =
          transaction === "All" || property.type === transaction;
        return matchesSearch && matchesKind && matchesTransaction;
      }),
    [search, kind, transaction, properties],
  );

  const toggleSaved = (id: string) =>
    setSaved((current) =>
      current.includes(id)
        ? current.filter((savedId) => savedId !== id)
        : [...current, id],
    );

  const scrollToListings = () =>
    document.getElementById("properties")?.scrollIntoView({ behavior: "smooth" });

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-[#172016]">
      <header className="absolute top-0 left-0 right-0 z-30 border-b border-white/15 position-fixed">
        <div className="mx-auto flex h-20 max-w-[1380px] items-center justify-between px-5 md:px-8 position-fixed">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-3 text-white"
            aria-label="JameenX home"
          >
            <img
              src="/JX_logo.jpeg"
              alt=""
              className="h-11 w-11 rounded-full object-cover ring-1 ring-white/40"
            />
            <div className="text-left leading-none">
              <div className="font-serif text-[25px] font-semibold tracking-[0.06em]">JAMEENX</div>
              <div className="mt-1 text-[8px] font-bold tracking-[0.38em] text-white/70">REALTY</div>
            </div>
          </button>

          <nav className="hidden items-center gap-8 text-[13px] font-semibold text-white/90 lg:flex">
            <button onClick={scrollToListings} className="transition hover:text-[#d9b867]">Buy</button>
            <button onClick={scrollToListings} className="transition hover:text-[#d9b867]">Rent</button>
            <button onClick={scrollToListings} className="transition hover:text-[#d9b867]">Commercial</button>
            <a href="#services" className="transition hover:text-[#d9b867]">Services</a>
            <a href="#about" className="transition hover:text-[#d9b867]">About</a>
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <a href={PHONE_LINK} className="grid h-10 w-10 place-items-center rounded-full border border-white/30 text-white transition hover:bg-white hover:text-[#172016]">
              <Phone className="h-4 w-4" />
            </a>
            <a
              href={PHONE_LINK}
              className="rounded-full bg-[#d8b66a] px-5 py-3 text-xs font-bold text-[#172016]"
            >
              Schedule a visit
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/30 text-white lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="absolute left-4 right-4 top-24 rounded-2xl bg-[#172016] p-5 text-white shadow-2xl lg:hidden">
            <nav className="grid gap-2 text-sm">
              {["Buy", "Rent", "Commercial", "Services", "About"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    item === "About"
                      ? document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })
                      : scrollToListings();
                  }}
                  className="rounded-xl px-3 py-3 text-left hover:bg-white/10"
                >
                  {item}
                </button>
              ))}
              <a href={PHONE_LINK} className="mt-2 rounded-xl bg-[#d8b66a] px-3 py-3 text-center font-bold text-[#172016]">
                Call {PHONE_DISPLAY}
              </a>
            </nav>
          </div>
        )}
      </header>

      <section className="relative min-h-[690px] overflow-hidden md:min-h-[760px]">
        <img
          src="https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=2200&q=90"
          alt="Luxury contemporary villa"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(14,24,15,.88)_0%,rgba(14,24,15,.58)_46%,rgba(14,24,15,.08)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,18,12,.35)_0%,transparent_55%,rgba(10,18,12,.5)_100%)]" />

        <div className="relative z-10 mx-auto flex min-h-[690px] max-w-[1380px] items-end px-5 pb-28 pt-32 md:min-h-[760px] md:px-8 md:pb-36">
          <div className="max-w-[760px] text-white">
            <p className="mb-5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.28em] text-[#dfc485]">
              <span className="h-px w-9 bg-[#d8b66a]" />
              Hyderabad's trusted property advisors
            </p>
            <h1 className="max-w-[720px] font-serif text-[48px] leading-[1.02] tracking-[-0.02em] md:text-[78px]">
              Find a place to
              <br />
              <span className="italic text-[#dfc485]">live beautifully.</span>
            </h1>
            <p className="mt-6 max-w-[560px] text-sm leading-7 text-white/78 md:text-base">
              Curated homes, commercial spaces and prime land across Hyderabad's most sought-after addresses.
            </p>

            <div className="mt-9 max-w-[760px] rounded-[18px] border border-white/20 bg-white p-2 shadow-[0_25px_70px_rgba(0,0,0,.28)] md:flex md:items-center">
              <label className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3">
                <MapPin className="h-5 w-5 shrink-0 text-[#6f7b69]" />
                <div className="min-w-0">
                  <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-[#8b9185]">Location</span>
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Area or project"
                    className="mt-1 w-full border-0 bg-transparent text-sm text-[#172016] outline-none placeholder:text-[#9da29a]"
                  />
                </div>
              </label>
              <div className="mx-2 h-px bg-[#e5e4dc] md:h-10 md:w-px" />
              <label className="relative flex items-center gap-3 px-4 py-3 md:w-[180px]">
                <House className="h-5 w-5 shrink-0 text-[#6f7b69]" />
                <div className="w-full">
                  <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-[#8b9185]">Property type</span>
                  <select
                    value={kind}
                    onChange={(event) => setKind(event.target.value)}
                    className="mt-1 w-full appearance-none border-0 bg-transparent pr-5 text-sm text-[#172016] outline-none"
                  >
                    {["All", "Apartment", "Villa", "Plot", "Commercial"].map((item) => <option key={item}>{item}</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute bottom-4 right-4 h-4 w-4 text-[#6f7b69]" />
                </div>
              </label>
              <button
                type="button"
                onClick={scrollToListings}
                className="mt-1 flex h-[58px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#1f3321] px-7 text-sm font-bold text-white transition hover:bg-[#2d472f] md:mt-0 md:w-auto"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 right-5 z-10 hidden items-center gap-8 text-white md:flex md:right-8">
          <div><span className="font-serif text-2xl">{stats?.verified || 0}+</span><span className="ml-2 text-xs text-white/65">Verified properties</span></div>
          <div className="h-8 w-px bg-white/25" />
          <div><span className="font-serif text-2xl">{stats?.cities || 0}+</span><span className="ml-2 text-xs text-white/65">Prime locations</span></div>
        </div>
      </section>

      <section id="properties" className="mx-auto max-w-[1380px] px-5 py-16 md:px-8 md:py-24">
        <div className="mb-9 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#9b7a38]">Curated for you</p>
            <h2 className="font-serif text-4xl leading-tight md:text-[52px]">Featured properties</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-1">
            {["All", "Buy", "Rent"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTransaction(item)}
                className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-bold transition ${
                  transaction === item ? "bg-[#1f3321] text-white" : "border border-[#dcd9cf] bg-white text-[#667066]"
                }`}
              >
                {item === "All" ? "All properties" : item}
              </button>
            ))}
            <button
              type="button"
              onClick={refreshProperties}
              disabled={isLoading}
              className="shrink-0 rounded-full px-5 py-2.5 text-xs font-bold transition border border-[#dcd9cf] bg-white text-[#667066] hover:border-[#a08043] hover:text-[#a08043] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              Sync
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <article key={i} className="group overflow-hidden rounded-[20px] border border-[#e1dfd5] bg-white shadow-[0_12px_35px_rgba(35,43,30,.06)] animate-pulse">
                <div className="relative block h-[270px] w-full overflow-hidden">
                  <div className="h-full w-full bg-[#e5e4dc]" />
                </div>
                <div className="p-5 space-y-4">
                  <div className="h-5 bg-[#e5e4dc] rounded w-1/4" />
                  <div className="h-8 bg-[#e5e4dc] rounded w-3/4" />
                  <div className="h-4 bg-[#e5e4dc] rounded w-1/2" />
                  <div className="h-6 bg-[#e5e4dc] rounded w-full" />
                  <div className="flex gap-3">
                    <div className="h-4 bg-[#e5e4dc] rounded w-20" />
                    <div className="h-4 bg-[#e5e4dc] rounded w-20" />
                    <div className="h-4 bg-[#e5e4dc] rounded w-24" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-[#fecaca] bg-[#fef2f2] py-16 text-center">
            <Building2 className="mx-auto h-8 w-8 text-[#dc2626]" />
            <p className="mt-4 font-serif text-xl text-[#dc2626]">Failed to load properties</p>
            <p className="mt-2 text-sm text-[#7f1d1d]">{error}</p>
            <button type="button" onClick={refreshProperties} className="mt-5 text-xs font-bold underline text-[#dc2626]">
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-[#deddd4] bg-white py-16 text-center">
            <Building2 className="mx-auto h-8 w-8 text-[#9b7a38]" />
            <p className="mt-4 font-serif text-xl">No properties match your search</p>
            <button type="button" onClick={() => { setSearch(""); setKind("All"); setTransaction("All"); }} className="mt-5 text-xs font-bold underline">
              Reset search
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((property) => (
              <article key={property.id} className="group overflow-hidden rounded-[20px] border border-[#e1dfd5] bg-white shadow-[0_12px_35px_rgba(35,43,30,.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(35,43,30,.12)]">
                <div onClick={() => setSelected(property)} className="relative block h-[270px] w-full cursor-pointer overflow-hidden text-left" role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") setSelected(property); }}>
                  <img src={property.image} alt={property.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                  {property.tag && <span className="absolute left-4 top-4 rounded-full bg-[#fffdf7] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#2e402f]">{property.tag}</span>}
                  <button
                    type="button"
                    onClick={(event) => { event.stopPropagation(); toggleSaved(property.id); }}
                    className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-[#2e402f] shadow"
                    aria-label="Save property"
                  >
                    <Heart className={`h-4 w-4 ${saved.includes(property.id) ? "fill-[#a1782e] text-[#a1782e]" : ""}`} />
                  </button>
                  <span className="absolute bottom-4 left-4 rounded-md bg-[#172016]/90 px-3 py-1.5 text-xs font-bold text-white">{property.type}</span>
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#a08043]">{property.kind}</p>
                  <button type="button" onClick={() => setSelected(property)} className="mt-2 block text-left">
                    <h3 className="font-serif text-[24px] leading-tight">{property.title}</h3>
                  </button>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-[#777d73]"><MapPin className="h-3.5 w-3.5" />{property.location}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-[#eceae2] pt-4">
                    <p className="text-lg font-bold text-[#2b3d2c]">{property.price}</p>
                    {property.kind !== "Plot" ? (
                      <div className="flex items-center gap-3 text-[11px] text-[#777d73]">
                        {property.beds > 0 && <span className="flex items-center gap-1"><BedDouble className="h-4 w-4" />{property.beds}</span>}
                        {property.baths > 0 && <span className="flex items-center gap-1"><Bath className="h-4 w-4" />{property.baths}</span>}
                        <span className="flex items-center gap-1"><Square className="h-3.5 w-3.5" />{property.area}</span>
                      </div>
                    ) : <span className="text-[11px] text-[#777d73]">{property.area}</span>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="services" className="bg-[#1b2b1c] px-5 py-16 text-white md:px-8 md:py-20">
        <div className="mx-auto max-w-[1380px]">
          <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#d6b969]">What we do</p>
              <h2 className="mt-3 max-w-sm font-serif text-4xl leading-tight md:text-[48px]">Real estate, made personal.</h2>
            </div>
            <div className="grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-3">
              {[
                ["01", "Buy", "Handpicked homes for every stage of life."],
                ["02", "Sell", "Strategic marketing and a stronger return."],
                ["03", "Lease", "Commercial and residential spaces matched to you."],
              ].map(([number, title, copy]) => (
                <button key={title} type="button" onClick={scrollToListings} className="min-h-[220px] bg-[#1b2b1c] p-7 text-left transition hover:bg-[#233724]">
                  <span className="text-xs text-[#d6b969]">{number}</span>
                  <h3 className="mt-12 font-serif text-2xl">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-white/60">{copy}</p>
                  <ArrowRight className="mt-5 h-5 w-5 text-[#d6b969]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-[1380px] px-5 py-16 md:px-8 md:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="relative min-h-[430px] overflow-hidden rounded-[24px]">
            <img src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=85" alt="Modern interior" className="absolute inset-0 h-full w-full object-cover" />
          </div>
          <div className="lg:px-12">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#9b7a38]">The JameenX difference</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight md:text-[52px]">Clarity at every step.</h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-[#73796e]">
              From the first conversation to the final handover, our advisors combine local market knowledge with honest guidance and complete transparency.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#dedfd5] pt-7">
              <div><p className="font-serif text-3xl">{stats?.total || 0}+</p><p className="mt-1 text-[10px] uppercase tracking-wider text-[#858b80]">Listings</p></div>
              <div><p className="font-serif text-3xl">{stats?.cities || 0}+</p><p className="mt-1 text-[10px] uppercase tracking-wider text-[#858b80]">Locations</p></div>
              <div><p className="font-serif text-3xl">{stats?.total > 0 ? Math.round((stats.verified / stats.total) * 100) : 100}%</p><p className="mt-1 text-[10px] uppercase tracking-wider text-[#858b80]">Verified</p></div>
            </div>
            <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="mt-9 flex w-fit items-center gap-3 rounded-full bg-[#1f3321] px-6 py-3.5 text-xs font-bold text-white">
              Talk to an advisor <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-[#101910] px-5 py-10 text-white md:px-8">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-7 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <img src="/JX_logo.jpeg" alt="" className="h-10 w-10 rounded-full" />
            <div><p className="font-serif text-xl tracking-wide">JAMEENX</p><p className="text-[8px] tracking-[0.35em] text-white/55">REALTY</p></div>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-white/65">
            <a href={PHONE_LINK}>{PHONE_DISPLAY}</a>
            <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="text-[#d6b969]">WhatsApp</a>
            <span>© {new Date().getFullYear()} JameenX Realty</span>
          </div>
        </div>
      </footer>

      <div className="fixed bottom-5 right-5 z-40 flex gap-2">
        <a href={PHONE_LINK} aria-label="Call JameenX" className="grid h-12 w-12 place-items-center rounded-full bg-[#172016] text-[#dfc485] shadow-xl ring-1 ring-white/30"><Phone className="h-5 w-5" /></a>
        <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" aria-label="WhatsApp JameenX" className="grid h-12 w-12 place-items-center rounded-full bg-[#25D366] text-white shadow-xl"><MessageCircle className="h-5 w-5" /></a>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#101910]/70 p-0 backdrop-blur-sm md:items-center md:p-5" onMouseDown={() => setSelected(null)}>
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-[24px] bg-[#f7f5ef] shadow-2xl md:rounded-[24px]" onMouseDown={(event) => event.stopPropagation()}>
            <div className="relative h-[300px] md:h-[390px]">
              <img src={selected.image} alt={selected.title} className="h-full w-full object-cover" />
              <button type="button" onClick={() => setSelected(null)} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white text-[#172016] shadow"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-5 md:p-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a08043]">{selected.kind} • {selected.type}</p>
              <h2 className="mt-2 font-serif text-3xl md:text-4xl">{selected.title}</h2>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-[#777d73]"><MapPin className="h-4 w-4" />{selected.location}</p>
              <div className="mt-6 flex flex-col gap-4 border-y border-[#dedfd5] py-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-2xl font-bold text-[#2b3d2c]">{selected.price}</p>
                <a href={`${WHATSAPP_LINK}?text=${encodeURIComponent(`Hi, I'm interested in ${selected.title} at ${selected.location}.`)}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-bold text-white">
                  <MessageCircle className="h-4 w-4" /> Enquire on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
