import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AdminArticle, api } from "../../lib/api";

export const ArticlesPanel: React.FC<{ explain: (e: unknown) => string }> = ({
  explain,
}) => {
  const saved = (useLocation().state as { saved?: string } | null)?.saved;
  const [articles, setArticles] = useState<AdminArticle[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api
      .articles()
      .then((r) => {
        setArticles(r.articles);
        setError("");
      })
      .catch((e) => setError(explain(e)));
  }, [explain]);

  useEffect(load, [load]);

  const remove = (a: AdminArticle) => {
    if (!window.confirm(`Delete "${a.title}"? This cannot be undone.`)) return;
    api
      .deleteArticle(a.slug)
      .then(load)
      .catch((e) => setError(explain(e)));
  };

  return (
    <>
      <div className="portal-title">
        <h1>Articles</h1>
        <Link className="btn gold" to="/admin/articles/new">
          + Write article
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
      {articles === null && !error && <p>Loading…</p>}
      {articles?.length === 0 && <div className="empty">No articles yet.</div>}
      {articles?.map((a) => (
        <article key={a.slug} className="card row-listing">
          <div className="row-text">
            <h2>{a.title}</h2>
            <p className="muted small">
              {a.category} · {a.author}
            </p>
          </div>
          <span className={`state${a.published ? " live" : ""}`}>
            {a.published ? "On website" : "Draft"}
          </span>
          <div className="row-actions">
            {a.published && (
              <a
                className="text-btn"
                href={`/insights/${a.slug}`}
                target="_blank"
                rel="noreferrer"
              >
                View
              </a>
            )}
            <Link className="btn outline" to={`/admin/articles/${a.slug}`}>
              Edit
            </Link>
            <button
              type="button"
              className="text-btn danger"
              aria-label={`Delete ${a.title}`}
              onClick={() => remove(a)}
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </>
  );
};
