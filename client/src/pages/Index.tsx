import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import {
  Building2,
  Home,
  Key,
  MapPin,
  Square,
  DollarSign,
  PlusCircle,
  Download,
  FileText,
  RefreshCw,
  ExternalLink
} from "lucide-react";
import { toast } from "sonner";
import { fetchProperties, filterByCategory, searchProperties, Property } from "@/lib/spreadsheet";

const Index = () => {
  const { user } = useAuth();

  useEffect(() => {
    const gsap = (window as any).gsap;
    const ScrollTrigger = (window as any).ScrollTrigger;

    if (!gsap || !ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    class SmoothScroll {
      current = 0;
      target = 0;
      ease = 0.085;
      height = 0;
      limit = 0;
      wrapper: HTMLDivElement;
      spacer: HTMLDivElement | null = null;
      rafId: number = 0;

      constructor(mainEl: HTMLElement) {
        this.height = mainEl.scrollHeight;
        document.body.style.position = 'fixed';
        document.body.style.top = '0';
        document.body.style.left = '0';
        document.body.style.width = '100%';
        
        this.wrapper = mainEl as HTMLDivElement;
        this.wrapper.style.willChange = 'transform';
        
        this.spacer = document.createElement('div');
        this.spacer.style.height = this.height + 'px';
        document.body.appendChild(this.spacer);
        
        this.resize();
        window.addEventListener('resize', this.handleResize);
        window.addEventListener('wheel', this.handleWheel, { passive: true });
        
        let touchY = 0;
        window.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
        window.addEventListener('touchmove', (e) => {
          const y = e.touches[0].clientY;
          this.target += (touchY - y) * 1.6;
          touchY = y;
          this.clamp();
        }, { passive: true });

        this.raf = this.raf.bind(this);
        this.rafId = requestAnimationFrame(this.raf);
      }

      handleResize = () => this.resize();
      handleWheel = (e: WheelEvent) => {
        this.target += e.deltaY;
        this.clamp();
      };

      resize() {
        this.height = this.wrapper.scrollHeight;
        if (this.spacer) this.spacer.style.height = this.height + 'px';
        this.limit = this.height - window.innerHeight;
      }

      clamp() {
        this.target = Math.max(0, Math.min(this.target, this.limit));
      }

      raf() {
        this.current += (this.target - this.current) * this.ease;
        if (Math.abs(this.target - this.current) < 0.01) this.current = this.target;
        this.wrapper.style.transform = `translate3d(0, ${-this.current}px, 0)`;
        ScrollTrigger.update();
        this.rafId = requestAnimationFrame(this.raf);
      }

      destroy() {
        window.removeEventListener('resize', this.handleResize);
        window.removeEventListener('wheel', this.handleWheel);
        if (this.spacer && this.spacer.parentNode) {
          this.spacer.parentNode.removeChild(this.spacer);
        }
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.width = '';
        cancelAnimationFrame(this.rafId);
      }
    }

    const mainEl = document.getElementById("scrollWrapper");
    let smooth: SmoothScroll | null = null;
    if (mainEl) {
      smooth = new SmoothScroll(mainEl);
      ScrollTrigger.scrollerProxy(document.body, {
        scrollTop(value: any) {
          if (arguments.length && smooth) { smooth.target = value; }
          return smooth ? smooth.current : 0;
        },
        getBoundingClientRect() {
          return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
        },
        pinType: document.body.style.transform ? "transform" : "fixed"
      });
      ScrollTrigger.defaults({ scroller: document.body });
    }

    const preloaderBar = document.getElementById('preloadBar');
    if (preloaderBar) {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.timeline()
            .to('.hero-title-cinematic .line span', { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.12 })
            .to('.hero-sub', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, '-=0.9')
            .to('.scroll-cue', { opacity: 1, duration: 1 }, '-=0.8');
        }
      });
      gsap.set('.hero-sub', { opacity: 0, y: 20 });
      gsap.set('.scroll-cue', { opacity: 0 });

      tl.to('#preloadBar', { width: '100%', duration: 1.1, ease: 'power2.inOut' })
        .to('#preloader', { yPercent: -100, duration: 1, ease: 'power4.inOut' }, '+=0.15')
        .set('#preloader', { display: 'none' });
    }

    const cursor = document.getElementById('cursor');
    const ring = document.getElementById('cursorRing');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    const handleMouseMove = (e: MouseEvent) => { mx = e.clientX; my = e.clientY; };
    window.addEventListener('mousemove', handleMouseMove);

    const tickerUpdate = () => {
      if (cursor) cursor.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
      rx += (mx - rx) * 0.14; ry += (my - ry) * 0.14;
      if (ring) ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    };
    gsap.ticker.add(tickerUpdate);

    const handleMouseEnter = () => gsap.to(ring, { width: 70, height: 70, borderColor: '#ecce8e', duration: .4 });
    const handleMouseLeave = () => gsap.to(ring, { width: 38, height: 38, borderColor: '#c99a45', duration: .4 });

    document.querySelectorAll('a, .am-row, .p-card, .btn-luxury, input, select, button').forEach(el => {
      el.addEventListener('mouseenter', handleMouseEnter);
      el.addEventListener('mouseleave', handleMouseLeave);
    });

    document.querySelectorAll('.magnetic').forEach(btn => {
      const handleBtnMove = (e: any) => {
        const r = btn.getBoundingClientRect();
        const relX = e.clientX - r.left - r.width / 2;
        const relY = e.clientY - r.top - r.height / 2;
        gsap.to(btn, { x: relX * 0.35, y: relY * 0.5, duration: .5, ease: 'power3.out' });
      };
      const handleBtnLeave = () => gsap.to(btn, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,0.4)' });
      btn.addEventListener('mousemove', handleBtnMove);
      btn.addEventListener('mouseleave', handleBtnLeave);
    });

    gsap.to('#heroBg img', {
      yPercent: 18, ease: 'none',
      scrollTrigger: { trigger: '.hero-cinematic', start: 'top top', end: 'bottom top', scrub: true }
    });

    const mText = document.getElementById('manifestoText');
    if (mText) {
      mText.innerHTML = mText.textContent!.split(' ').map(w => `<span class="word">${w}</span>`).join(' ');
      gsap.to('.manifesto .word', {
        color: '#f4ecd8', stagger: 0.03, ease: 'none',
        scrollTrigger: { trigger: '.manifesto', start: 'top 75%', end: 'bottom 40%', scrub: true }
      });
    }

    document.querySelectorAll('.p-card').forEach(card => {
      const speed = parseFloat((card as HTMLElement).dataset.speed || '0.1');
      gsap.to(card.querySelector('.imgwrap'), {
        yPercent: speed * 100, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true }
      });
      gsap.from(card, {
        opacity: 0, y: 60, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 90%' }
      });
    });

    gsap.timeline({
      scrollTrigger: { trigger: '.aperture', start: 'top top', end: 'bottom bottom', scrub: 0.6, pin: '.aperture-stage' }
    })
      .to('#apertureImg', { clipPath: 'circle(75% at 50% 50%)', ease: 'power2.inOut' }, 0)
      .to('#apertureImg video, #apertureImg img', { scale: 1, ease: 'power2.inOut' }, 0)
      .from('.aperture-text', { opacity: 0, duration: 0.3 }, 0)
      .to('.aperture-text', { opacity: 0, duration: 0.3 }, 0.75);

    document.querySelectorAll('.num').forEach(num => {
      const target = parseFloat((num as HTMLElement).dataset.count || '0');
      ScrollTrigger.create({
        trigger: num, start: 'top 85%', once: true,
        onEnter: () => gsap.to(num, {
          innerText: target, duration: 1.6, ease: 'power2.out', snap: 'innerText',
          onUpdate() { num.innerHTML = Math.floor(parseFloat(num.innerHTML)).toString(); }
        })
      });
    });

    gsap.from('.am-row', {
      opacity: 0, y: 24, duration: 0.8, stagger: 0.08, ease: 'power3.out',
      scrollTrigger: { trigger: '.am-list', start: 'top 85%' }
    });

    gsap.utils.toArray('.showcase-head, .numbers-grid, .cta-cinematic h2, .cta-cinematic .eyebrow-cinematic, .tool-section-head').forEach((el: any) => {
      gsap.from(el, {
        opacity: 0, y: 40, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });

    setTimeout(() => ScrollTrigger.refresh(), 500);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      gsap.ticker.remove(tickerUpdate);
      if (smooth) smooth.destroy();
    };
  }, []);

  // 1. Living Profile Engine State & Calculation
  const [profileBudget, setProfileBudget] = useState(45000);
  const [profileCommute, setProfileCommute] = useState(30);
  const [profileFacing, setProfileFacing] = useState("East");
  const [profileRoommate, setProfileRoommate] = useState(false);

  const livingScore = Math.min(
    100,
    Math.max(
      30,
      Math.round(
        100 -
        (Math.abs(profileBudget - 65000) / 65000) * 25 -
        (profileCommute / 90) * 35 +
        (profileRoommate ? 10 : 0)
      )
    )
  );

  // 2. Rent vs Buy Engine State & Calculation
  const [rentBudget, setRentBudget] = useState(40000);
  const [propertyPrice, setPropertyPrice] = useState(85); // Lakhs
  const [interestRate, setInterestRate] = useState(8.5); // %
  const [expectedStay, setExpectedStay] = useState(6); // years

  const getRentVsBuyRecommendation = () => {
    const rentCostTotal = rentBudget * 12 * expectedStay;
    const propertyPriceVal = propertyPrice * 100000;
    const loanAmount = propertyPriceVal * 0.8;
    const monthlyInterest = (interestRate / 12) / 100;
    const months = expectedStay * 12;
    const emi = loanAmount * monthlyInterest * Math.pow(1 + monthlyInterest, months) / (Math.pow(1 + monthlyInterest, months) - 1);
    const buyCostTotal = emi * months + (propertyPriceVal * 0.2); // EMI + Downpayment

    if (expectedStay < 5) {
      return {
        recommendation: "Rent Recommended",
        reason: "Expected stay is less than 5 years. Renting provides flexibility and avoids high transaction costs / interest expenses.",
        color: "text-emerald-700 bg-emerald-500/10 border-emerald-500/20"
      };
    } else if (buyCostTotal > rentCostTotal * 1.5) {
      return {
        recommendation: "Wait & Rent Recommended",
        reason: "Asset purchase cost is currently disproportionate to rental yields. We recommend waiting for a rate drop or buying correction.",
        color: "text-amber-700 bg-amber-500/10 border-amber-500/20"
      };
    } else {
      return {
        recommendation: "Buy Recommended",
        reason: "Longer timeline and balanced financing costs indicate buying will build equity more efficiently than renting.",
        color: "text-gold-dark bg-gold/10 border-gold/20"
      };
    }
  };

  const rentBuyResult = getRentVsBuyRecommendation();

  // 3. Discovery / Marketplace State
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Rentals");
  const [activeRegion, setActiveRegion] = useState("India");
  const [marketplaceProperties, setMarketplaceProperties] = useState<Property[]>([]);
  const [isMarketplaceLoading, setIsMarketplaceLoading] = useState(true);
  const [marketplaceError, setMarketplaceError] = useState<string | null>(null);

  // Fetch properties from spreadsheet
  useEffect(() => {
    const loadProperties = async () => {
      setIsMarketplaceLoading(true);
      setMarketplaceError(null);
      try {
        const data = await fetchProperties();
        if (data !== null) {
          setMarketplaceProperties(data);
        } else {
          setMarketplaceError("Failed to load properties from spreadsheet");
        }
      } catch (err) {
        setMarketplaceError("Failed to load properties");
        console.error(err);
      } finally {
        setIsMarketplaceLoading(false);
      }
    };
    loadProperties();
  }, []);

  // Map category filter to spreadsheet categories
  const getCategoryFilter = (cat: string) => {
    switch (cat) {
      case "Rentals": return "rent";
      case "Purchases": return "buy";
      case "PGs / co-living": return "lease";
      default: return "all";
    }
  };

  const filteredProperties = marketplaceProperties
    .filter(p => {
      const catFilter = getCategoryFilter(activeCategory);
      if (catFilter !== "all") {
        const cat = p.rawCategory.toLowerCase();
        if (catFilter === "rent" && !cat.includes("rent")) return false;
        if (catFilter === "buy" && !cat.includes("buy") && !cat.includes("sell") && !cat.includes("sale")) return false;
        if (catFilter === "lease" && !cat.includes("lease")) return false;
      }
      // Region filtering based on location (simplified - could be enhanced)
      const matchesRegion = activeRegion === "India" 
        ? !p.location.toLowerCase().includes("dubai") && !p.location.toLowerCase().includes("uae")
        : p.location.toLowerCase().includes("dubai") || p.location.toLowerCase().includes("uae");
      const matchesQuery = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.location.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesRegion && matchesQuery;
    });

  // 4. Roommate Matchmaking state
  const [roommateOptIn, setRoommateOptIn] = useState(false);
  const mockRoommates = [
    { id: 1, name: "Aarav Sharma", budget: "₹15,000/mo", lifestyle: "Early riser, Vegetarian, Quiet hours", compatibility: 94 },
    { id: 2, name: "Pooja Hegde", budget: "₹20,000/mo", lifestyle: "Night owl, Pet lover, Cleanliness-focused", compatibility: 88 },
    { id: 3, name: "Kabir Khan", budget: "₹18,000/mo", lifestyle: "Hybrid worker, Outgoing, Weekend travelers", compatibility: 82 },
  ];

  return (
    <div className="min-h-screen bg-background w-full overflow-x-hidden selection:bg-gold/30">
      <div className="preloader" id="preloader">
        <div className="preloader-mark">ZameenX Portal</div>
        <div className="preloader-bar"><span id="preloadBar"></span></div>
      </div>

      <div className="cursor" id="cursor"></div>
      <div className="cursor-ring" id="cursorRing"></div>

      <Header />

      <div id="scrollWrapper" className="wrap-cinematic">
        {/* HERO */}
        <section className="hero-cinematic" id="hero">
          <div className="hero-bg" id="heroBg">
            <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=80" alt="ZameenX living environment" />
          </div>
          <div className="hero-veil"></div>
          <div className="hero-grain"></div>
          <div className="hero-content">
            <h1 className="hero-title-cinematic serif">
              <span className="line"><span>ZameenX</span></span>
              <span className="line"><span>Operating System</span></span>
            </h1>
            <div className="hero-sub">
              <p>An end-to-end living marketplace and transaction layer for rentals, purchases, PGs, roommate matchmaking, and long-term planning.</p>
              <div className="hero-loc">India ↔ UAE<br />Verified Owners Only</div>
            </div>
          </div>
          <div className="scroll-cue"><span>Scroll</span><span className="stem"></span></div>
        </section>

        {/* MANIFESTO / NARRATIVE */}
        <section className="manifesto" id="narrative">
          <div className="manifesto-inner">
            <span className="eyebrow-cinematic">The Living OS</span>
            <p id="manifestoText">
              People do not struggle because there are too few listings. They struggle because housing decisions are complex, emotional, and poorly supported. ZameenX builds a living profile, guides choices with AI, and owns the full journey.
            </p>
          </div>
        </section>

        {/* APERTURE / SIGNATURE FEATURED AD (Golden Nirvan County) */}
        <section className="aperture" id="featured-ad">
          <div className="aperture-stage">
            <div className="aperture-img" id="apertureImg">
              <video
                src="/Golden Nirvan County - Premium Sales Film_1080p (2).mp4"
                className="w-full h-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                controls
              />
            </div>
            <div className="aperture-veil"></div>
            <div className="aperture-text">
              <span className="eyebrow-cinematic serif" style={{ fontFamily: 'Inter' }}>Featured Ad</span>
              <h2 className="serif">Golden Nirvan County</h2>
              <p className="text-white/60 text-xs mt-2 max-w-sm mx-auto">60 acres of premium, landscaped villa plots in Kompally, Hyderabad. Developed by JameenX ecosystem.</p>
            </div>
          </div>
        </section>

        {/* INTERACTIVE LIVING PROFILE ENGINE */}
        <section className="py-24 px-5 max-w-5xl mx-auto" id="profile">
          <div className="tool-section-head mb-12 text-center">
            <span className="eyebrow-cinematic">01 — Profile Engine</span>
            <h2 className="font-display text-3xl md:text-5xl font-bold mt-3">Living Profile Calculator</h2>
            <p className="text-muted-foreground text-xs mt-2">Adjust your dimensions to calculate your simulated locality matches and Living Score.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 bg-card/40 border border-border/50 p-8 rounded-3xl backdrop-blur-md">
            {/* Form Inputs */}
            <div className="space-y-6">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex justify-between">
                  <span>Monthly Budget Limit</span>
                  <span className="text-gold">₹{profileBudget.toLocaleString()}</span>
                </label>
                <input
                  type="range"
                  min="20000"
                  max="150000"
                  step="5000"
                  value={profileBudget}
                  onChange={(e) => setProfileBudget(parseInt(e.target.value))}
                  className="w-full mt-2 accent-gold"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex justify-between">
                  <span>Max Commute Tolerance</span>
                  <span className="text-gold">{profileCommute} mins</span>
                </label>
                <input
                  type="range"
                  min="10"
                  max="90"
                  step="5"
                  value={profileCommute}
                  onChange={(e) => setProfileCommute(parseInt(e.target.value))}
                  className="w-full mt-2 accent-gold"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">Facing Preference</label>
                <select
                  value={profileFacing}
                  onChange={(e) => setProfileFacing(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl p-3 text-xs text-foreground"
                >
                  <option value="East">East (Vastu Recommended)</option>
                  <option value="West">West</option>
                  <option value="North">North</option>
                  <option value="South">South</option>
                </select>
              </div>

              <div className="flex items-center justify-between border-t border-border/50 pt-4">
                <div>
                  <h4 className="text-xs font-bold text-foreground">Open to Roommates</h4>
                  <p className="text-[10px] text-muted-foreground">Lowers budget constraints & builds group matching opportunities</p>
                </div>
                <input
                  type="checkbox"
                  checked={profileRoommate}
                  onChange={(e) => setProfileRoommate(e.target.checked)}
                  className="w-5 h-5 rounded border-border accent-gold"
                />
              </div>
            </div>

            {/* Calculated Output Card */}
            <div className="bg-card border border-gold/20 p-8 rounded-2xl flex flex-col justify-between items-center text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full blur-xl" />
              <div>
                <span className="text-[10px] uppercase font-bold text-gold tracking-widest">Your ZameenX Living Score</span>
                <div className="text-6xl md:text-7xl font-black font-display text-gold my-4">{livingScore}</div>
                <p className="text-xs text-muted-foreground leading-relaxed max-w-xs">
                  Based on a budget of ₹{profileBudget.toLocaleString()} and commute constraint of {profileCommute} mins with {profileFacing}-facing preferences.
                </p>
              </div>

              <div className="w-full border-t border-border/50 pt-4 mt-6">
                <span className="text-[10px] uppercase text-muted-foreground font-semibold">Recommended Locality Match</span>
                <div className="font-bold text-foreground text-sm mt-1">
                  {livingScore > 80 ? "Gachibowli & Hitec City (92% match)" : livingScore > 60 ? "Kompally & Miyapur (85% match)" : "Secunderabad (78% match)"}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE RENT VS BUY calculator */}
        <section className="py-24 bg-card/10 border-t border-b border-border/40 px-5" id="rent-vs-buy">
          <div className="max-w-5xl mx-auto">
            <div className="tool-section-head mb-12 text-center">
              <span className="eyebrow-cinematic">02 — Decision Intelligence</span>
              <h2 className="font-display text-3xl md:text-5xl font-bold mt-3">Rent vs Buy ROI Engine</h2>
              <p className="text-muted-foreground text-xs mt-2">Evaluate the 3/5/10-year cost comparisons to decide whether to purchase or rent.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {/* Inputs Form */}
              <div className="space-y-6 bg-card/40 border border-border/50 p-8 rounded-3xl">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex justify-between">
                    <span>Target Rent Budget</span>
                    <span className="text-gold">₹{rentBudget.toLocaleString()}/mo</span>
                  </label>
                  <input
                    type="range"
                    min="15000"
                    max="120000"
                    step="2000"
                    value={rentBudget}
                    onChange={(e) => setRentBudget(parseInt(e.target.value))}
                    className="w-full mt-2 accent-gold"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex justify-between">
                    <span>Target Purchase Price</span>
                    <span className="text-gold">₹{propertyPrice} Lakhs</span>
                  </label>
                  <input
                    type="range"
                    min="30"
                    max="250"
                    step="5"
                    value={propertyPrice}
                    onChange={(e) => setPropertyPrice(parseInt(e.target.value))}
                    className="w-full mt-2 accent-gold"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex justify-between">
                    <span>Expected Stay Duration</span>
                    <span className="text-gold">{expectedStay} Years</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    step="1"
                    value={expectedStay}
                    onChange={(e) => setExpectedStay(parseInt(e.target.value))}
                    className="w-full mt-2 accent-gold"
                  />
                </div>
              </div>

              {/* Recommendation Card */}
              <div className="flex flex-col justify-between bg-card border border-border p-8 rounded-3xl relative">
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest block mb-4">Calculated Decision</span>
                  <div className={`inline-flex items-center px-4 py-2 border rounded-full text-xs font-bold ${rentBuyResult.color}`}>
                    {rentBuyResult.recommendation}
                  </div>
                  <h3 className="font-display text-xl font-bold mt-6 text-foreground">Why this recommendation?</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-2">{rentBuyResult.reason}</p>
                </div>

                <div className="mt-8 pt-6 border-t border-border/40 grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-muted-foreground">Est. Total Rent Paid</span>
                    <div className="font-bold text-foreground mt-1">₹{(rentBudget * 12 * expectedStay).toLocaleString("en-IN")}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Property ROI Est. (5yr)</span>
                    <div className="font-bold text-gold mt-1">~ 7.2% Appreciation</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* VERIFIED MARKETPLACE (DISCOVERY) */}
        <section className="py-24 px-5" id="marketplace">
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="tool-section-head text-center">
              <span className="eyebrow-cinematic">03 — Discovery</span>
              <h2 className="font-display text-3xl md:text-5xl font-bold mt-3">Verified Marketplace</h2>
              <p className="text-muted-foreground text-xs mt-2">Zero broker leaks. Verified landlords & owners only.</p>
            </div>

            {/* Filters Bar */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-card/30 border border-border/50 p-4 rounded-2xl backdrop-blur-md">
              <div className="flex gap-2">
                {["Rentals", "Purchases", "PGs / co-living"].map((cat) => (
                  <Button
                    key={cat}
                    variant={activeCategory === cat ? "gold" : "outline"}
                    size="sm"
                    className="rounded-full text-xs"
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}
                  </Button>
                ))}
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                <select
                  value={activeRegion}
                  onChange={(e) => setActiveRegion(e.target.value)}
                  className="bg-background border border-border rounded-lg p-2 text-xs text-foreground"
                >
                  <option value="India">India (Hyderabad)</option>
                  <option value="Dubai">UAE (Dubai)</option>
                </select>

                <Input
                  type="text"
                  placeholder="Search locality..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="text-xs max-w-xs bg-background border-border"
                />
              </div>
            </div>

            {/* Listings Grid */}
            {isMarketplaceLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-card bg-card border border-border/50 p-6 rounded-2xl animate-pulse">
                    <div className="space-y-4">
                      <div className="h-5 bg-muted rounded w-1/4" />
                      <div className="h-6 bg-muted rounded w-1/2" />
                      <div className="h-4 bg-muted rounded w-full" />
                      <div className="h-4 bg-muted rounded w-1/3" />
                    </div>
                    <div className="mt-6 pt-4 border-t border-border/50">
                      <div className="h-4 bg-muted rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : marketplaceError ? (
              <div className="text-center py-12 text-muted-foreground">
                <p>{marketplaceError}</p>
                <Button variant="outline" onClick={() => window.location.reload()} className="mt-4">
                  <RefreshCw className="w-4 h-4 mr-2" /> Retry
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredProperties.map((p) => (
                  <div key={p.id} className="p-card bg-card border border-border/50 p-6 rounded-2xl flex flex-col justify-between shadow-sm hover:border-gold/30 transition-all duration-300">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <Badge className="bg-gold/15 text-gold border border-gold/20 text-[9px] uppercase font-bold py-1 px-2.5 rounded-full capitalize">
                          {p.type}
                        </Badge>
                        <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                          ✓ Verified Owner
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display font-bold text-foreground text-md flex items-center gap-1">
                          <MapPin className="w-4 h-4 text-gold/80" />
                          {p.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1">{p.location}</p>
                      </div>

                      <div className="border-t border-b border-border/50 py-3 grid grid-cols-2 text-xs text-muted-foreground">
                        <div>Size: <strong className="text-foreground">{p.sqft} sqft</strong></div>
                        <div>Listed by: <strong className="text-foreground">{p.contact.name}</strong></div>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-border/50 flex justify-between items-center">
                      <div>
                        <span className="text-[10px] text-muted-foreground block">Price</span>
                        <span className="text-md font-bold text-gold">{p.price}</span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toast.success(`Inquiry sent to listing owner: ${p.contact.name}`)}
                        className="text-xs text-foreground hover:bg-muted"
                      >
                        Connect
                      </Button>
                    </div>
                  </div>
                ))}
                {filteredProperties.length === 0 && (
                  <div className="col-span-3 text-center py-12 text-muted-foreground text-xs">
                    No listings found for this filters selection.
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* MATCHMAKING ENGINE */}
        <section className="py-24 bg-card/10 border-t border-b border-border/40 px-5" id="matchmaking">
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="tool-section-head text-center">
              <span className="eyebrow-cinematic">04 — Matchmaking</span>
              <h2 className="font-display text-3xl md:text-5xl font-bold mt-3">Roommate Matchmaking</h2>
              <p className="text-muted-foreground text-xs mt-2">Find compatible, verified roommate groups with full privacy mediated on-platform.</p>
            </div>

            <div className="max-w-md mx-auto text-center bg-card border border-border p-8 rounded-3xl shadow-sm space-y-6">
              <h3 className="font-display text-lg font-bold text-foreground">Opt-in to Matchmaking</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Unlock roommate matches based on budget compatibility, lifestyle parameters, and quiet hour schedules.
              </p>
              <Button
                variant={roommateOptIn ? "outline" : "gold"}
                className="w-full font-bold"
                onClick={() => setRoommateOptIn(!roommateOptIn)}
              >
                {roommateOptIn ? "Disable Matches" : "Opt-In & Find Roommates"}
              </Button>
            </div>

            {roommateOptIn && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                {mockRoommates.map((r) => (
                  <div key={r.id} className="bg-card border border-border/60 p-6 rounded-2xl flex flex-col justify-between shadow-sm relative overflow-hidden">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-muted-foreground uppercase font-semibold">Active Match</span>
                        <Badge className="bg-gold/10 text-gold border border-gold/20 text-[10px]">
                          {r.compatibility}% Match
                        </Badge>
                      </div>

                      <div>
                        <h4 className="font-display font-bold text-foreground text-md">{r.name}</h4>
                        <span className="text-xs text-gold font-semibold">{r.budget} budget</span>
                      </div>

                      <p className="text-[11px] text-muted-foreground italic leading-relaxed border-t border-border/50 pt-3">
                        "{r.lifestyle}"
                      </p>
                    </div>

                    <Button
                      variant="outline"
                      className="w-full mt-6 text-xs"
                      onClick={() => toast.success(`Mediated chat request sent to ${r.name}.`)}
                    >
                      Connect via Chat
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* NARRATIVE & FAQS */}
        <section className="py-24 px-5 max-w-5xl mx-auto" id="faqs">
          <div className="tool-section-head text-center mb-16">
            <span className="eyebrow-cinematic">Narrative & Support</span>
            <h2 className="font-display text-3xl md:text-5xl font-bold mt-3">Everything you need to know</h2>
            <p className="text-muted-foreground text-xs mt-2">Zero jargon, benefit-driven answers to simplify your living journey.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* FAQ Accordion list */}
            <div className="space-y-6">
              <div className="border-b border-border/50 pb-4">
                <h4 className="font-bold text-foreground text-sm">How is ZameenX different from property listing portals?</h4>
                <p className="text-xs text-muted-foreground leading-relaxed mt-2">
                  Portals show unverified ads. ZameenX handles your entire living cycle—rent vs buy ROI decision advice, verified owner listings, roommate matchmaking, deposit escrows, and move-in support.
                </p>
              </div>

              <div className="border-b border-border/50 pb-4">
                <h4 className="font-bold text-foreground text-sm">Are the properties really verified?</h4>
                <p className="text-xs text-muted-foreground leading-relaxed mt-2">
                  Yes. ZameenX works exclusively with verified owners and institutional landlords. Identity, documentation, and availability checks must pass before listings go live.
                </p>
              </div>

              <div className="border-b border-border/50 pb-4">
                <h4 className="font-bold text-foreground text-sm">How does deposit handling work?</h4>
                <p className="text-xs text-muted-foreground leading-relaxed mt-2">
                  Deposits are paid and held securely on-platform with pre-defined, time-bound refund policies, eliminating lease disputes and off-platform friction.
                </p>
              </div>
            </div>

            {/* Ecosystem / Monetization Overview */}
            <div className="bg-card border border-border p-8 rounded-3xl shadow-sm relative overflow-hidden">
              <h3 className="font-display text-lg font-bold text-foreground">Monetization & Ecosystem</h3>
              <p className="text-xs text-muted-foreground leading-relaxed mt-3">
                ZameenX earns revenue transparently through facilitation fees, deposit escrows, subscription concierge tiers, and partner service margins. We do not sell user lead data to brokers.
              </p>

              <div className="mt-6 border-t border-border/50 pt-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Partner Onboarding:</span>
                  <span className="text-foreground font-semibold">Strict Verification</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Escrow Holdings:</span>
                  <span className="text-foreground font-semibold">Secure Refund Rules</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">AI Role:</span>
                  <span className="text-gold font-semibold">Preference Interpreter Only</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="cta-cinematic" id="enquire">
          <span className="eyebrow-cinematic">Reserve Your Address</span>
          <h2 className="serif">Begin the<br />conversation.</h2>
          <a href="https://wa.me/918074655041" target="_blank" rel="noopener noreferrer" className="cta-btn magnetic">
            <span>Enquire on WhatsApp</span>
          </a>
        </section>

        <footer className="footer-cinematic">
          <span>ZameenX Living Marketplace — Hyderabad & Dubai</span>
          <span>&copy; 2026. All rights reserved.</span>
        </footer>
      </div>
    </div>
  );
};

export default Index;