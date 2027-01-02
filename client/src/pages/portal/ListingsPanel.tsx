import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { PropertyMedia } from "../../components/PropertyCard";
import { propertyPrice, withCover } from "../../data/listings";
import { AdminListing, api } from "../../lib/api";

export const ListingsPanel: React.FC<{ explain: (e: unknown) => string }> = ({
  explain,
}) => {
  const saved = (useLocation().state as { saved?: string } | null)?.saved;
  const [listings, setListings] = useState<AdminListing[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api
      .adminListings()
      .then((r) => {
        setListings(r.listings);
        setError("");
      })
      .catch((e) => setError(explain(e)));
  }, [explain]);

  useEffect(load, [load]);

  const remove = (p: AdminListing) => {
    if (
      !window.confirm(
        `Delete "${p.title}" and its uploaded photos? This cannot be undone. To take it off the site for now, edit it and untick "Show on the website".`
      )
    )
      return;
    api
      .deleteListing(p.id)
      .then(load)
      .catch((e) => setError(explain(e)));
  };

  return (
    <>
      <div className="portal-title">
        <h1>Listings</h1>
        <Link className="btn gold" to="/admin/listings/new">
          + Add listing
        </Link>
      </div>
      {saved && (
        <p className="notice" role="status">
          {saved}
        </p>
      )}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {listings === null && !error && <p>Loading…</p>}
      {listings?.length === 0 && (
        <div className="empty">No listings yet. Add your first one.</div>
      )}
      {listings?.map((p) => (
        <article key={p.id} className="card row-listing">
          <div className="row-photo">
            <PropertyMedia listing={withCover(p)} />
          </div>
          <div className="row-text">
            <h2>{p.title}</h2>
            <p className="muted small">
              {[p.id, p.type, p.loc, p.status].filter(Boolean).join(" · ")}
            </p>
            <p>{propertyPrice(p)}</p>
          </div>
          <span className={`state${p.published ? " live" : ""}`}>
            {p.published ? "On website" : "Hidden"}
          </span>
          <div className="row-actions">
            {p.published && p.url && (
              <a className="text-btn" href={p.url} target="_blank" rel="noreferrer">
                View
              </a>
            )}
            <Link className="btn outline" to={`/admin/listings/${p.id}`}>
              Edit
            </Link>
            <button
              type="button"
              className="text-btn danger"
              aria-label={`Delete ${p.title}`}
              onClick={() => remove(p)}
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </>
  );
};
