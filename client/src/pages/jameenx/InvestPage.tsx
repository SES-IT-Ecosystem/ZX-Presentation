import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader, PageSection } from "../../components/PageSection";
import { PropertyCard } from "../../components/PropertyCard";
import { useListings } from "../../context/ListingsContext";

export const InvestPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { listings, loading } = useListings();
  const typeParam = searchParams.get("type");
  const locParam = searchParams.get("loc");
  const budgetParam = searchParams.get("budget");

  const filtered = listings
    .filter(
      (p) =>
        ["buy", "sale"].includes(p.intent) &&
        (!typeParam ||
          typeParam === "Any property" ||
          typeParam.startsWith(p.kind))
    )
    .filter(
      (p) => !locParam || locParam === "All Hyderabad" || p.loc === locParam
    )
    .filter((p) => {
      if (budgetParam === "Up to ₹1 crore") return (p.price ?? 0) <= 10000000;
      if (budgetParam === "Up to ₹2 crore") return (p.price ?? 0) <= 20000000;
      if (budgetParam === "Above ₹2 crore") return (p.price ?? 0) > 20000000;
      return true;
    });

  return (
    <>
      <PageHeader
        kicker="Investments"
        title="Explore property investment opportunities"
        subtitle="Property for long-term ownership and rental income."
      />

      <PageSection
        title="Compare property types"
        subtitle="What we have on our books right now. Returns are not guaranteed."
      >
        <div className="chips" style={{ marginBottom: 20 }}>
          <Link className="chip" to="/invest/opportunities">
            All assets
          </Link>
          <Link
            className="chip"
            to="/invest/opportunities?type=Residential%20investment"
          >
            Residential
          </Link>
          <Link
            className="chip"
            to="/invest/opportunities?type=Commercial%20investment"
          >
            Commercial
          </Link>
        </div>

        <div className="grid g3">
          {loading ? null : filtered.length > 0 ? (
            filtered.map((p) => (
              <div key={p.id}>
                <PropertyCard listing={p} />
                {p.price && (
                  <div className="actions">
                    <Link
                      className="btn outline"
                      to={`/invest/calculator?cost=${p.price}${p.rent ? `&rent=${p.rent}` : ""}`}
                    >
                      Assess returns
                    </Link>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="empty">
              Nothing matches right now. Request a consultation.
            </div>
          )}
        </div>

        <div className="notice">
          Investment returns and property appreciation are not assured.
          Independent legal and tax advice is important.
        </div>

        <Link className="btn gold" to="/invest/consult">
          Discuss your investment goals
        </Link>
      </PageSection>
    </>
  );
};
