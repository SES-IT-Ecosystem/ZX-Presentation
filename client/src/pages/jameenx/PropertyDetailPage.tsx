import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PageHeader } from "../../components/PageSection";
import { PropertyMedia } from "../../components/PropertyCard";
import { useListings } from "../../context/ListingsContext";
import { badgeText, propertyPrice } from "../../data/listings";

export const PropertyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { listings, loading } = useListings();
  const p = listings.find((x) => x.id === id);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [id]);

  if (!p) {
    return (
      <PageHeader
        kicker="Property"
        title={loading ? "Loading property…" : "Property not found"}
        subtitle={loading ? "" : "Return to the property search."}
      />
    );
  }

  const infoRows: [string, string][] = [
    ["Property ID", p.id],
    ["Location", p.loc ? `${p.locText || p.loc}, Hyderabad` : ""],
    ["Type", p.type],
    [
      "Area",
      p.areaText || (p.area ? `${p.area.toLocaleString("en-IN")} sq ft` : ""),
    ],
    ...(p.rows || []),
    ["Status", p.status],
    ["Price", propertyPrice(p)],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <>
      <PageHeader
        kicker={p.kind}
        title={p.title}
        subtitle={`${p.loc ? `${p.locText || p.loc}, Hyderabad · ` : ""}${p.id}`}
      />

      <section className="section">
        <div className="wrap detail">
          <div>
            <div className="pic gallery">
              {p.imgs && p.imgs.length > 0 ? (
                <img
                  className="art"
                  id="gal-main"
                  src={p.imgs[activeIdx] || p.imgs[0]}
                  alt={p.title}
                />
              ) : (
                <PropertyMedia listing={p} />
              )}
              <span className="badge">{badgeText(p)}</span>
            </div>

            {p.imgs && p.imgs.length > 1 && (
              <div className="thumbs">
                {p.imgs.map((s, i) => (
                  <button
                    key={s}
                    type="button"
                    className={i === activeIdx ? "on" : undefined}
                    aria-label={`Photo ${i + 1} of ${p.imgs!.length}`}
                    onClick={() => setActiveIdx(i)}
                  >
                    <img src={s} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}

            <h2 style={{ marginTop: 24 }}>Property overview</h2>
            <p>{p.desc}</p>

            {p.ideal && (
              <>
                <h3 style={{ marginTop: 18 }}>Ideal for</h3>
                <p>{p.ideal}</p>
              </>
            )}

            <div className="facts">
              {p.facts.map((f) => (
                <span key={f}>{f}</span>
              ))}
            </div>

            <table className="table">
              <thead>
                <tr>
                  <th>Detail</th>
                  <th>Information</th>
                </tr>
              </thead>
              <tbody>
                {infoRows.map(([label, value]) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <aside className="card detail-aside">
            <div className="eyebrow">
              {["buy", "sale"].includes(p.intent)
                ? "Asking price"
                : "Lease terms"}
            </div>
            <h2>{propertyPrice(p)}</h2>
            <p className="muted">
              Actual terms, charges and availability require confirmation.
            </p>
            <Link
              className="btn gold"
              to={`/contact?intent=Schedule%20visit&property=${encodeURIComponent(p.id)}`}
            >
              Schedule a site visit
            </Link>
            <Link
              className="btn outline"
              to={`/contact?intent=Property%20enquiry&property=${encodeURIComponent(p.id)}`}
            >
              Request more information
            </Link>
            <a className="btn outline" href="tel:+917702688776">
              Call +91 77026 88776
            </a>
            {p.rent && p.price && (
              <Link
                className="btn outline"
                to={`/invest/calculator?cost=${p.price}&rent=${p.rent}`}
              >
                Run the numbers
              </Link>
            )}
            <p className="hint">
              Our team can coordinate information, viewings and independent
              verification.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
};
