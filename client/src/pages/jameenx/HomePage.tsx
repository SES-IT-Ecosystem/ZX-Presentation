import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CityArt } from "../../components/CityArt";
import { PageSection, ServiceCard } from "../../components/PageSection";
import { PropertyCard } from "../../components/PropertyCard";
import { useListings } from "../../context/ListingsContext";
import { WhatsAppIcon } from "../../components/WhatsAppIcon";
import { locsOf } from "../../data/listings";
import homeFaqs from "../../data/site/home-faqs.json";
import { whatsappLink } from "../../lib/whatsapp";

type SearchMode = "Buy" | "Rent" | "Lease" | "Invest" | "Manage";

const searchModes: SearchMode[] = ["Buy", "Rent", "Lease", "Invest", "Manage"];

const typeOptionsByMode: Record<SearchMode, string[]> = {
  Buy: ["Any property", "Apartment", "Villa"],
  Rent: ["Any property", "Apartment", "Villa"],
  Lease: ["Any property", "Corporate office", "Managed workspace", "Retail space"],
  Invest: ["Any property", "Residential investment", "Commercial investment"],
  Manage: ["Any property", "Apartment", "Villa", "Corporate office"],
};

const budgetOptions = [
  "Any budget",
  "Up to ₹50,000",
  "Up to ₹1 crore",
  "Up to ₹2 crore",
  "Above ₹2 crore",
];

/** Label, detail, address, photo in /assets/img/home. */
const tiles = [
  ["Office spaces", "Floors and whole buildings", "/hyderabad/office-space-for-rent", "offices"],
  ["Shops & showrooms", "High street and large format", "/hyderabad/retail-space-for-lease", "shops"],
  ["Buy property", "Homes and commercial units", "/hyderabad/property-for-sale", "homes"],
  ["Commercial property", "Everything for business", "/hyderabad/commercial-property", "buildings"],
] as const;

const searchCategories = [
  ["Food Courts & Restaurants", "/hyderabad/food-court-space"],
  ["IT Park Leasing", "/hyderabad/it-park-leasing"],
  ["GCC & Corporate Services", "/hyderabad/gcc-office-space"],
  ["Rent Property", "/residential/rent"],
  ["Residential Properties", "/residential"],
  ["Post Your Property", "/list-property"],
  ["Submit Your Requirement", "/commercial/requirement"],
] as const;

/** Each has its own page. Details are in src/data/site/localities.json. */
const localities = [
  "Gachibowli",
  "Financial District",
  "Kokapet",
  "HITEC City",
  "Madhapur",
  "Knowledge City",
  "Jubilee Hills",
  "Banjara Hills",
  "Kondapur",
  "Nanakramguda",
  "Raidurg",
  "Narsingi",
  "Miyapur",
  "Madinaguda",
  "Kukatpally",
  "Ameerpet",
  "Begumpet",
  "Shamshabad",
];

const differenceSteps = [
  ["Transparent processes", "We tell you what we know about price, area and charges, and what still needs checking."],
  ["Local market knowledge", "We are based in Hyderabad and work in the areas we list."],
  ["Dedicated assistance", "Our team helps you shortlist, arranges visits and answers questions along the way."],
  ["Beyond the transaction", "We can find tenants, inspect and look after the property once it is yours."],
] as const;

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { listings } = useListings();
  const [mode, setMode] = useState<SearchMode>("Buy");
  const [loc, setLoc] = useState("All Hyderabad");
  const [type, setType] = useState("Any property");
  const [budget, setBudget] = useState("Any budget");

  const availableLocs = ["All Hyderabad", ...locsOf(listings)];
  const typeOptions = typeOptionsByMode[mode];

  const handleModeChange = (nextMode: SearchMode) => {
    setMode(nextMode);
    setType("Any property");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const path =
      mode === "Buy"
        ? "/residential/buy"
        : mode === "Rent"
          ? "/residential/rent"
          : mode === "Lease"
            ? `/commercial/${type === "Retail space"
              ? "retail"
              : type === "Managed workspace"
                ? "gcc"
                : "offices"
            }`
            : mode === "Invest"
              ? "/invest/opportunities"
              : "/management/request";

    const params = new URLSearchParams({ loc, type, budget });
    navigate(`${path}?${params.toString()}`);
  };

  return (
    <>
      <section className="home-hero">
        <div className="home-hero-text">
          <h1>
            Find Office Spaces, Retail Shops and Properties for Rent or Sale in
            Hyderabad
          </h1>
          <p>
            JameenX is a Hyderabad-based real estate advisory and property
            discovery platform specialising in commercial office leasing, GCC
            establishment, Grade A IT parks, retail shops, restaurants, food
            courts, showrooms and residential properties.
          </p>
          <div className="actions">
            <Link className="btn gold" to="/hyderabad" reloadDocument>
              See current properties
            </Link>
            <a
              className="btn ghost"
              href={whatsappLink(
                "Hello JameenX, I am looking for a property in Hyderabad."
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon size={17} /> WhatsApp us
            </a>
          </div>
        </div>
        <div className="home-hero-photo">
          <img
            src="/assets/img/jameenx-campus.webp"
            srcSet="/assets/img/jameenx-campus-800.webp 800w, /assets/img/jameenx-campus.webp 1536w"
            sizes="(max-width: 840px) 100vw, 55vw"
            alt="Glass office towers set among trees, with a JameenX sign at the entrance"
            width={1536}
            height={1024}
            {...{ fetchpriority: "high" }}
          />
          <span className="art-label">Architectural concept</span>
        </div>
      </section>

      <div className="wrap search-shell">
        <div className="search-box">
          <div id="search-tabs" className="tabs">
            {searchModes.map((m) => (
              <button
                key={m}
                type="button"
                className={`tab${mode === m ? " on" : ""}`}
                onClick={() => handleModeChange(m)}
              >
                {m}
              </button>
            ))}
          </div>
          <form
            id="home-search"
            className="search-fields"
            onSubmit={handleSearch}
          >
            <div>
              <label htmlFor="home-loc">Preferred location</label>
              <select
                id="home-loc"
                name="loc"
                value={loc}
                onChange={(e) => setLoc(e.target.value)}
              >
                {availableLocs.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="home-type">Property type</label>
              <div id="search-type">
                <select
                  id="home-type"
                  name="type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  {typeOptions.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="home-budget">Budget</label>
              <select
                id="home-budget"
                name="budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              >
                {budgetOptions.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn gold">
              Search →
            </button>
          </form>
        </div>
      </div>

      <PageSection title="What are you looking for?">
        <div className="tiles">
          {tiles.map(([label, detail, to, img]) => (
            <Link key={label} className="tile" to={to} reloadDocument>
              <img
                src={`/assets/img/home/${img}.webp`}
                alt=""
                width={560}
                height={700}
                loading="lazy"
              />
              <span>
                <strong>{label}</strong>
                {detail}
              </span>
            </Link>
          ))}
        </div>
        <div className="chips">
          {searchCategories.map(([label, to]) => (
            <Link
              key={label}
              className="chip"
              to={to}
              reloadDocument={to.startsWith("/hyderabad")}
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="intro two">
          <p>
            Explore commercial and residential opportunities across Gachibowli,
            HITEC City, Madhapur, Financial District, Kokapet, Kondapur, Jubilee
            Hills and other Hyderabad locations.
          </p>
          <p>
            Whether you're establishing a corporate office, expanding a retail
            brand, opening a restaurant or looking for your next home, JameenX
            helps you discover suitable properties and connect with our real
            estate advisory team.
          </p>
        </div>
      </PageSection>

      <section className="section film">
        <div className="wrap">
          <div className="video-frame">
            <video
              controls
              playsInline
              preload="none"
              poster="/assets/img/golden-nirvan-poster.webp"
              aria-label="Golden Nirvan County project film"
            >
              <source
                src="/Golden%20Nirvan%20County%20-%20Premium%20Sales%20Film_1080p%20(2).mp4"
                type="video/mp4"
              />
              Your browser does not support the video tag.
            </video>
          </div>
          <div>
            <p className="labels">
              <span>Prime Property</span> <span>Great Opportunity</span>
            </p>
            <h2>Golden Nirvan County</h2>
            <p>
              Farm villas, weekend homes and farm plots by GRD India, on the
              Indore–Bhopal Highway in Madhya Pradesh.
            </p>
            <div className="actions">
              <Link className="btn gold" to="/grd-india">
                See the project
              </Link>
              <Link className="btn ghost" to="/invest/consult">
                Enquire
              </Link>
            </div>
          </div>
        </div>
      </section>

      {listings.length > 0 && (
        <section className="section tint">
          <div className="wrap">
            <div className="section-head">
              <div>
                <h2>Featured properties in Hyderabad</h2>
                <p>Homes, offices and retail space we're handling right now.</p>
              </div>
              <Link className="btn outline" to="/hyderabad" reloadDocument>
                See all properties
              </Link>
            </div>
            <div className="grid g3 featured">
              {listings.slice(0, 6).map((p) => (
                <PropertyCard key={p.id} listing={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <PageSection
        title="Real estate, made personal."
        subtitle="Four dedicated services. One dependable platform."
      >
        <div className="grid g4">
          <ServiceCard
            num="Residential"
            title="Find a home"
            desc="Buy, rent or sell residential property across Hyderabad."
            to="/residential"
          />
          <ServiceCard
            num="Commercial"
            title="Grow your business"
            desc="Corporate offices, GCC workspaces, retail and commercial acquisitions."
            to="/commercial"
          />
          <ServiceCard
            num="Investments"
            title="Build your portfolio"
            desc="Explore property investments with transparent assumptions and local assistance."
            to="/nri"
          />
          <ServiceCard
            num="Management"
            title="Care for your property"
            desc="Tenant sourcing, inspections and rental management support."
            to="/management"
          />
        </div>
      </PageSection>

      <section className="section">
        <div className="wrap">
          <div className="banner">
            <div>
              <div className="eyebrow">JameenX Global · NRI services</div>
              <h2>
                Your roots. Your investments.
                <br />
                Our local expertise.
              </h2>
              <p>
                Explore, acquire and manage Indian real estate from wherever you
                live. A dedicated local team, transparent processes and ongoing
                property support.
              </p>
              <Link className="btn gold" to="/nri">
                Explore NRI services
              </Link>
            </div>
            <div className="hero-art">
              <CityArt type="city" />
            </div>
          </div>
        </div>
      </section>

      <PageSection
        title="Property by area in Hyderabad"
        subtitle="Find a location that fits your life or business."
      >
        <div className="chips">
          {localities.map((l) => (
            <Link
              key={l}
              className="chip"
              to={`/hyderabad/${l.toLowerCase().replace(/ /g, "-")}`}
              reloadDocument
            >
              {l}
            </Link>
          ))}
        </div>
      </PageSection>

      <PageSection title="How we work">
        <div className="grid g4">
          {differenceSteps.map(([title, text]) => (
            <div key={title} className="step">
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </PageSection>

      <PageSection title="Common questions" variant="tint">
        <div className="faqs">
          {homeFaqs.map(([question, answer]) => (
            <div key={question} className="faq">
              <h3>{question}</h3>
              <p>{answer}</p>
            </div>
          ))}
        </div>
        <div className="actions">
          <Link className="btn gold" to="/contact">
            Ask us something else
          </Link>
          <Link className="btn outline" to="/insights" reloadDocument>
            Read our guides
          </Link>
        </div>
      </PageSection>
    </>
  );
};
