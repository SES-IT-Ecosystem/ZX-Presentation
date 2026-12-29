import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CityArt } from "../../components/CityArt";
import { PageSection, ServiceCard } from "../../components/PageSection";
import { PropertyCard } from "../../components/PropertyCard";
import { useListings } from "../../context/ListingsContext";
import { locs, locsOf } from "../../data/listings";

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

const differenceSteps = [
  ["01", "Transparent processes"],
  ["02", "Local market knowledge"],
  ["03", "Dedicated assistance"],
  ["04", "Beyond the transaction"],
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
      <PageSection
        title=""
        subtitle=""
      >
        <div className="video-showcase">
          <div className="video-frame">
            <video controls playsInline preload="metadata">
              <source
                src="/Golden%20Nirvan%20County%20-%20Premium%20Sales%20Film_1080p%20(2).mp4"
                type="video/mp4"
              />
              Your browser does not support the video tag.
            </video>
          </div>
          <div>Golden Nirvan County</div>
          <Link className="btn gold" to="/grd-india">
            Know more →
          </Link>
        </div>
      </PageSection>

      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <div className="eyebrow">Hyderabad real estate · local expertise</div>
            <h1>
              Find your space.
              <br />
              <span>Build your future.</span>
            </h1>
            <p>
              Discover exceptional homes, corporate spaces and investment
              opportunities — with a partner who stays with you beyond the
              transaction.
            </p>
            <div className="actions">
              <Link className="btn outline" to="/commercial">
                Explore commercial
              </Link>
              <Link className="btn outline" to="/nri">
                NRI services →
              </Link>
            </div>
          </div>
          <div className="hero-art hero-photo">
            <img
              className="art"
              src="/assets/img/jameenx-campus.webp"
              alt="Glass office towers set among trees, with a JameenX sign at the entrance"
              width={1536}
              height={1024}
            />
            <div className="art-label">HYDERABAD · ARCHITECTURAL CONCEPT</div>
          </div>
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

      <PageSection
        title="Real estate, made personal."
        subtitle="Four dedicated services. One dependable platform."
      >
        <div className="grid g4">
          <ServiceCard
            num="01 / RESIDENTIAL"
            title="Find a home"
            desc="Buy, rent or sell residential property across Hyderabad."
            to="/residential"
          />
          <ServiceCard
            num="02 / COMMERCIAL"
            title="Grow your business"
            desc="Corporate offices, GCC workspaces, retail and commercial acquisitions."
            to="/commercial"
          />
          <ServiceCard
            num="03 / INVESTMENTS"
            title="Build your portfolio"
            desc="Explore property investments with transparent assumptions and local assistance."
            to="/nri"
          />
          <ServiceCard
            num="04 / MANAGEMENT"
            title="Care for your property"
            desc="Tenant sourcing, inspections and rental management support."
            to="/management"
          />
        </div>
      </PageSection>

      {listings.length > 0 && (
        <section className="section tint">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="eyebrow">On our books now</div>
                <h2>Featured properties</h2>
                <p>Homes, offices and retail space we're handling right now.</p>
              </div>
              <Link className="btn outline" to="/residential">
                Browse residential
              </Link>
            </div>
            <div className="grid g3">
              {listings.slice(0, 3).map((p) => (
                <PropertyCard key={p.id} listing={p} />
              ))}
            </div>
          </div>
        </section>
      )}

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
        title="Explore Hyderabad"
        subtitle="Find a location that fits your life or business."
      >
        <div className="chips">
          {locs.map((l) => (
            <Link
              key={l}
              className="chip"
              to={`/residential/buy?loc=${encodeURIComponent(l)}`}
            >
              {l}
            </Link>
          ))}
        </div>
      </PageSection>

      <PageSection
        title="The JameenX difference"
        subtitle="Our service commitments."
      >
        <div className="grid g4">
          {differenceSteps.map(([num, title]) => (
            <div key={num} className="step">
              <div className="num">{num}</div>
              <h3>{title}</h3>
            </div>
          ))}
        </div>
      </PageSection>
    </>
  );
};
