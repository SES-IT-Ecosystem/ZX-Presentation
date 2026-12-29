import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader } from "../../components/PageSection";
import { PropertyCard } from "../../components/PropertyCard";
import { useListings } from "../../context/ListingsContext";
import {
  Listing,
  PropertyIntent,
  PropertyKind,
  locsOf,
} from "../../data/listings";

const commercialTitles: Record<string, string> = {
  offices: "Corporate office spaces",
  gcc: "GCC & managed workspaces",
  retail: "Retail & mall spaces",
  sale: "Commercial properties for sale",
};

const budgetToMax = (budget: string | null): string => {
  if (budget === "Up to ₹50,000") return "50000";
  if (budget === "Up to ₹1 crore") return "10000000";
  if (budget === "Up to ₹2 crore") return "20000000";
  return "";
};

export const BrowsePage: React.FC<{
  kind: PropertyKind;
  intent: PropertyIntent;
}> = ({ kind, intent }) => {
  const [searchParams] = useSearchParams();
  const isRes = kind === "Residential";
  const { listings, loading } = useListings();

  const [loc, setLoc] = useState(searchParams.get("loc") || "All Hyderabad");
  const [type, setType] = useState(
    searchParams.get("type") || "Any property"
  );
  const [maxPrice, setMaxPrice] = useState(
    budgetToMax(searchParams.get("budget"))
  );
  const [minArea, setMinArea] = useState("");
  const [bhk, setBhk] = useState("Any");
  const [fit, setFit] = useState("Any");
  const [sort, setSort] = useState("Recommended");

  useEffect(() => {
    setLoc(searchParams.get("loc") || "All Hyderabad");
    setType(searchParams.get("type") || "Any property");
    setMaxPrice(budgetToMax(searchParams.get("budget")));
    setMinArea("");
    setBhk("Any");
    setFit("Any");
  }, [kind, intent, searchParams]);

  const resetFilters = () => {
    setLoc("All Hyderabad");
    setType("Any property");
    setMaxPrice("");
    setMinArea("");
    setBhk("Any");
    setFit("Any");
  };

  const filtered = useMemo(() => {
    const isOwn = (p: Listing) =>
      p.kind === kind && p.intent === intent;

    let list = [...listings.filter(isOwn), ...listings.filter((p) => !isOwn(p))];

    list = list.filter((p) => {
      if (loc !== "All Hyderabad" && p.loc !== loc) return false;
      if (type !== "Any property" && p.type !== type) return false;
      if (maxPrice && (p.price == null ? 0 : p.price) > Number(maxPrice))
        return false;
      if (minArea && (p.area == null ? 0 : p.area) < Number(minArea))
        return false;
      if (isRes && bhk !== "Any" && p.bhk !== Number(bhk)) return false;
      if (!isRes && fit !== "Any" && p.fit !== fit) return false;
      return true;
    });

    if (sort.includes("low to high")) {
      list.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    } else if (sort.includes("high to low")) {
      list.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    }

    return list;
  }, [listings, kind, intent, isRes, loc, type, maxPrice, minArea, bhk, fit, sort]);

  const title = isRes
    ? `Homes for ${intent === "buy" ? "sale" : "rent"}`
    : commercialTitles[intent] || "Commercial spaces";

  const intentTabs = isRes
    ? (["buy", "rent"] as const)
    : (["offices", "gcc", "retail", "sale"] as const);

  const typeOptions = isRes
    ? ["Any property", "Apartment", "Villa"]
    : [
        "Any property",
        "Corporate office",
        "Managed workspace",
        "Retail space",
        "Commercial building",
        "Commercial land",
      ];

  const availableLocs = ["All Hyderabad", ...locsOf(listings)];

  return (
    <>
      <PageHeader
        kicker={kind}
        title={`${title} in Hyderabad`}
        subtitle="Filter our current listings, or tell us what you need."
      />

      <section className="section">
        <div className="wrap">
          <div className="chips" style={{ marginBottom: 22 }}>
            {intentTabs.map((x) => (
              <Link
                key={x}
                className={x === intent ? "btn gold" : "chip"}
                to={`/${kind.toLowerCase()}/${x}`}
              >
                {x[0].toUpperCase() + x.slice(1)}
              </Link>
            ))}
          </div>

          <div className="results">
            <form
              className="card filters"
              id="filters"
              onSubmit={(e) => e.preventDefault()}
            >
              <h3>Filters</h3>
              <label htmlFor="f-loc">Locality</label>
              <select
                id="f-loc"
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

              <label htmlFor="f-type">Property type</label>
              <select
                id="f-type"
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

              <label htmlFor="f-max">
                Maximum price (
                {isRes && intent === "rent"
                  ? "₹/month"
                  : !isRes && intent !== "sale"
                    ? "₹/sq ft/month"
                    : "₹"}
                )
              </label>
              <input
                id="f-max"
                name="max"
                type="number"
                min={0}
                placeholder="No maximum"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />

              <label htmlFor="f-area">Minimum area (sq ft)</label>
              <input
                id="f-area"
                name="area"
                type="number"
                min={0}
                placeholder="Any"
                value={minArea}
                onChange={(e) => setMinArea(e.target.value)}
              />

              {isRes ? (
                <>
                  <label htmlFor="f-bhk">BHK</label>
                  <select
                    id="f-bhk"
                    name="bhk"
                    value={bhk}
                    onChange={(e) => setBhk(e.target.value)}
                  >
                    {["Any", "2", "2.5", "3", "4"].map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  <label htmlFor="f-fit">Fit-out</label>
                  <select
                    id="f-fit"
                    name="fit"
                    value={fit}
                    onChange={(e) => setFit(e.target.value)}
                  >
                    {["Any", "Warm shell", "Fitted", "Bare shell"].map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </>
              )}

              <button type="submit" className="btn gold">
                Apply filters
              </button>
              <button
                type="button"
                className="btn outline"
                onClick={resetFilters}
              >
                Reset filters
              </button>
            </form>

            <div>
              <div className="results-top">
                <strong id="count">
                  {loading
                    ? "Loading properties…"
                    : `${filtered.length} ${filtered.length === 1 ? "property" : "properties"}`}
                </strong>
                <select
                  id="sort"
                  aria-label="Sort listings"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  {[
                    "Recommended",
                    "Price: low to high",
                    "Price: high to low",
                  ].map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div id="result-cards" className="grid g2">
                {filtered.length > 0 ? (
                  filtered.map((p) => <PropertyCard key={p.id} listing={p} />)
                ) : loading ? null : (
                  <div className="empty full">
                    <h3>Nothing listed here right now</h3>
                    <p>
                      Not everything we have is on the site. Tell us what you
                      need and we'll come back with options.
                    </p>
                    <Link className="btn gold" to="/contact">
                      Tell us what you need
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
