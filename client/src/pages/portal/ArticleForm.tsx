import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArticleInput, api } from "../../lib/api";

const blank: ArticleInput = {
  title: "",
  category: "",
  summary: "",
  author: "",
  body: "",
  sources: "",
  published: false,
};

export const ArticleForm: React.FC<{ explain: (e: unknown) => string }> = ({
  explain,
}) => {
  const { slug = null } = useParams();
  const navigate = useNavigate();
  const [a, setA] = useState<ArticleInput | null>(slug ? null : blank);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!slug) return;
    api
      .articles()
      .then(({ articles }) => {
        const found = articles.find((x) => x.slug === slug);
        if (found) setA(found);
        else setError("That article no longer exists.");
      })
      .catch((e) => setError(explain(e)));
  }, [slug, explain]);

  const alert = error && (
    <p className="form-error" role="alert">
      {error}
    </p>
  );
  const back = <Link to="/admin/articles">← Back to articles</Link>;

  if (!a) {
    return (
      <>
        {alert || <p>Loading…</p>}
        {back}
      </>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.saveArticle(slug, a);
      navigate("/admin/articles", {
        state: {
          saved: `"${a.title}" is saved${a.published ? " and on the website" : " as a draft"}.`,
        },
      });
    } catch (err) {
      setError(explain(err));
      setSaving(false);
    }
  };

  const field = (
    key: Exclude<keyof ArticleInput, "published">,
    label: string,
    maxLength: number,
    rows = 0,
    placeholder = ""
  ) => {
    const props = {
      id: `a-${key}`,
      value: a[key],
      maxLength,
      placeholder,
      required: key !== "sources",
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
      ) => setA({ ...a, [key]: e.target.value }),
    };
    return (
      <>
        <label htmlFor={props.id}>{label}</label>
        {rows ? <textarea rows={rows} {...props} /> : <input {...props} />}
      </>
    );
  };

  return (
    <>
      {back}
      <div className="portal-title">
        <h1>{slug ? "Edit article" : "Write an article"}</h1>
      </div>
      <form className="listing-form" onSubmit={submit}>
        <fieldset className="card">
          <legend>About the article</legend>
          {field("title", "Title *", 140, 0, "IT park rentals in Hyderabad, 2027")}
          {field("category", "Topic *", 60, 0, "Commercial leasing")}
          {field("author", "Author *", 100, 0, "Name of the person who wrote it")}
          {field("summary", "Summary *", 300, 3, "One or two sentences. Google may show this.")}
        </fieldset>
        <fieldset className="card">
          <legend>Article</legend>
          {field("body", "Text *", 40000, 22)}
          <div className="hint after">
            <p>Start a line with:</p>
            <ul>
              <li>
                <code>## </code> for a heading
              </li>
              <li>
                <code>- </code> for a bullet
              </li>
              <li>
                <code>| Area | Rent |</code> for a table row (the first row is
                the heading)
              </li>
            </ul>
            <p>
              Put <code>**</code> on both sides of words to make them bold. For
              research, say when the figures were collected and how.
            </p>
          </div>
          {field("sources", "Sources, one per line (optional)", 3000, 4, "- Survey of 24 listings, December 2026\n- https://…")}
        </fieldset>
        <div className="card save-bar">
          <label className="check">
            <input
              type="checkbox"
              checked={a.published}
              onChange={(e) => setA({ ...a, published: e.target.checked })}
            />
            Show on the website
          </label>
          {alert}
          <button type="submit" className="btn gold" disabled={saving}>
            {saving ? "Saving…" : "Save article"}
          </button>
        </div>
      </form>
    </>
  );
};
