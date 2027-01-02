import React, { useEffect, useState } from "react";
import { SiteSettings, api } from "../../lib/api";

const fields: [keyof SiteSettings, string, string, string][] = [
  [
    "ga4",
    "Google Analytics ID",
    "G-ABC123DEF4",
    "In Google Analytics: Admin, Data streams, your website, Measurement ID. Enquiries, WhatsApp taps and calls are counted as events.",
  ],
  [
    "google",
    "Google Search Console code",
    '<meta name="google-site-verification" …>',
    "Add the property https://jameenx.com/, choose the HTML tag method, and paste the tag here. Save, then press Verify there.",
  ],
  [
    "bing",
    "Bing Webmaster Tools code",
    '<meta name="msvalidate.01" …>',
    "Paste the HTML meta tag from Bing in the same way, or import the site from Search Console and leave this blank.",
  ],
];

export const SettingsPanel: React.FC<{ explain: (e: unknown) => string }> = ({
  explain,
}) => {
  const [s, setS] = useState<SiteSettings | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api
      .settings()
      .then((r) => setS(r.settings))
      .catch((e) => setError(explain(e)));
  }, [explain]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!s) return;
    setError("");
    setSaved(false);
    try {
      setS((await api.saveSettings(s)).settings);
      setSaved(true);
    } catch (err) {
      setError(explain(err));
    }
  };

  return (
    <>
      <div className="portal-title">
        <h1>Settings</h1>
      </div>
      {!s && !error && <p>Loading…</p>}
      {s && (
        <form className="listing-form" onSubmit={submit}>
          <fieldset className="card">
            <legend>Search engines and visitor numbers</legend>
            {fields.map(([key, label, placeholder, hint]) => (
              <div key={key} className="setting">
                <label htmlFor={`s-${key}`}>{label}</label>
                <input
                  id={`s-${key}`}
                  value={s[key]}
                  placeholder={placeholder}
                  maxLength={400}
                  onChange={(e) => {
                    setSaved(false);
                    setS({ ...s, [key]: e.target.value });
                  }}
                />
                <p className="hint">{hint}</p>
              </div>
            ))}
            <p>
              After verifying, submit this sitemap to both:{" "}
              <a className="link" href="/sitemap.xml" target="_blank" rel="noreferrer">
                https://jameenx.com/sitemap.xml
              </a>
              . New listings and articles are added to it automatically.
            </p>
            <button type="submit" className="btn gold">
              Save settings
            </button>
            {saved && <p role="status">Saved.</p>}
          </fieldset>
        </form>
      )}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
};
