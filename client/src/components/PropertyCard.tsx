import React from "react";
import { Link } from "react-router-dom";
import { Listing, badgeText, propertyPrice } from "../data/listings";
import { CityArt } from "./CityArt";

export const PropertyMedia: React.FC<{ listing: Listing }> = ({ listing }) => {
  if (listing.img) {
    return (
      <img
        className="art"
        src={listing.img}
        alt={listing.title}
        loading="lazy"
        style={{
          objectFit: "cover",
          objectPosition: listing.imgPos || "center",
        }}
      />
    );
  }
  if (listing.art) {
    return <CityArt type={listing.art} />;
  }
  return (
    <div className="art nophoto">
      <span>Photos on request</span>
    </div>
  );
};

/** Less any stray dash or comma at the end. */
const tidyTitle = (p: Listing) => p.title.replace(/[\s\-–|,.]+$/, "");

const listingPath = (p: Listing) => p.url ?? `/property/${p.id}`;

/** The same card as cards() in public/api/site.php. */
export const PropertyCard: React.FC<{ listing: Listing }> = ({ listing }) => (
  <article className="card property">
    <div className="pic">
      <PropertyMedia listing={listing} />
      <span className="badge">{badgeText(listing)}</span>
    </div>
    <div className="pad">
      <div className="small muted">
        {listing.loc ? `${listing.loc} · ` : ""}
        {listing.type}
      </div>
      <h3>
        <Link reloadDocument to={listingPath(listing)}>
          {tidyTitle(listing)}
        </Link>
      </h3>
      <div className="price">{propertyPrice(listing)}</div>
      <div className="facts">
        {listing.facts.slice(0, 2).map((f) => (
          <span key={f}>{f}</span>
        ))}
      </div>
      <Link className="link" reloadDocument to={listingPath(listing)}>
        View property →
      </Link>
    </div>
  </article>
);
