import React from "react";
import { Link } from "react-router-dom";
import {
  PageHeader,
  PageSection,
  ServiceCard,
} from "../../components/PageSection";
import { PropertyCard } from "../../components/PropertyCard";
import { useListings } from "../../context/ListingsContext";
import { PropertyKind } from "../../data/listings";

export const LandingPage: React.FC<{ kind: PropertyKind }> = ({ kind }) => {
  const isRes = kind === "Residential";
  const { listings } = useListings();
  const matching = listings.filter((p) => p.kind === kind).slice(0, 3);

  return (
    <>
      <PageHeader
        kicker={kind}
        title={
          isRes
            ? "Find a place you can truly call home."
            : "The right space for your next business milestone."
        }
        subtitle={
          isRes
            ? "Discover apartments, villas and rental opportunities across Hyderabad."
            : "Corporate real estate solutions for enterprises, GCCs, retailers and investors."
        }
      />

      <PageSection
        title={isRes ? "How can we help you?" : "Explore commercial solutions"}
      >
        <div className={`grid ${isRes ? "g3" : "g4"}`}>
          {isRes ? (
            <>
              <ServiceCard
                num="01"
                title="Buy a home"
                desc="New and resale apartments and villas."
                to="/residential/buy"
              />
              <ServiceCard
                num="02"
                title="Rent a home"
                desc="Find a home that fits your lifestyle."
                to="/residential/rent"
              />
              <ServiceCard
                num="03"
                title="Sell or list a property"
                desc="Reach prospective customers through JameenX."
                to="/list-property"
              />
            </>
          ) : (
            <>
              <ServiceCard
                num="01"
                title="Corporate offices"
                desc="Grade A buildings and IT parks."
                to="/commercial/offices"
              />
              <ServiceCard
                num="02"
                title="GCC & managed offices"
                desc="Enterprise-ready workspaces."
                to="/commercial/gcc"
              />
              <ServiceCard
                num="03"
                title="Retail & malls"
                desc="High street and retail leasing."
                to="/commercial/retail"
              />
              <ServiceCard
                num="04"
                title="Commercial sales"
                desc="Explore acquisitions."
                to="/commercial/sale"
              />
            </>
          )}
        </div>
      </PageSection>

      {matching.length > 0 && (
        <PageSection
          title={`Our ${kind.toLowerCase()} properties`}
          subtitle="Call or enquire for full details and a site visit."
        >
          <div className="grid g3">
            {matching.map((p) => (
              <PropertyCard key={p.id} listing={p} />
            ))}
          </div>
        </PageSection>
      )}

      <PageSection
        title="Tell us what you need"
        subtitle="Our team can help shortlist options."
      >
        <Link
          className="btn gold"
          to={isRes ? "/contact?intent=Residential" : "/commercial/requirement"}
        >
          {isRes ? "Submit your requirement" : "Submit corporate brief"}
        </Link>
      </PageSection>
    </>
  );
};
