import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { PropertyIntent, PropertyKind, locs } from "../../data/listings";
import { AdminListing, ListingInput, api } from "../../lib/api";
import { shrinkPhoto } from "../../lib/photo";

const MAX_PHOTOS = 20;

const intents: Record<PropertyKind, [PropertyIntent, string, string][]> = {
  Residential: [
    ["buy", "Homes for sale", "For sale"],
    ["rent", "Homes for rent", "For rent"],
  ],
  Commercial: [
    ["offices", "Corporate offices (lease)", "For lease"],
    ["gcc", "GCC & managed workspaces (lease)", "For lease"],
    ["retail", "Retail & mall spaces (lease)", "For lease"],
    ["sale", "Commercial for sale", "For sale"],
  ],
};

// These match the filters visitors use on the website.
const types: Record<PropertyKind, string[]> = {
  Residential: ["Apartment", "Villa"],
  Commercial: [
    "Corporate office",
    "Managed workspace",
    "Retail space",
    "Commercial building",
    "Commercial land",
  ],
};

const priceUnit = (intent: PropertyIntent) =>
  intent === "rent"
    ? "₹ per month"
    : ["buy", "sale"].includes(intent)
      ? "₹ total"
      : "₹ per sq ft per month";

const blank = {
  kind: "Residential" as PropertyKind,
  intent: "buy" as PropertyIntent,
  type: "Apartment",
  title: "",
  loc: "",
  locText: "",
  price: "",
  priceText: "",
  rent: "",
  area: "",
  areaText: "",
  bhk: "",
  fit: "",
  status: "For sale",
  desc: "",
  ideal: "",
  facts: "",
  rows: [] as [string, string][],
  faqs: [] as [string, string][],
  verified: "",
  video: "",
  imgs: [] as string[],
  imgPos: "",
  published: true,
};

type Fields = typeof blank;

const str = (v: string | number | null | undefined) =>
  v === null || v === undefined ? "" : String(v);

const toFields = (p: AdminListing): Fields => ({
  kind: p.kind,
  intent: p.intent,
  type: p.type,
  title: p.title,
  loc: p.loc,
  locText: str(p.locText),
  price: str(p.price),
  priceText: str(p.priceText),
  rent: str(p.rent),
  area: str(p.area),
  areaText: str(p.areaText),
  bhk: str(p.bhk),
  fit: str(p.fit),
  status: p.status,
  desc: p.desc,
  ideal: str(p.ideal),
  facts: p.facts.join("\n"),
  rows: p.rows ?? [],
  faqs: p.faqs ?? [],
  verified: str(p.verified),
  video: str(p.video),
  imgs: p.imgs ?? [],
  imgPos: str(p.imgPos),
  published: p.published,
});

const num = (v: string) => (v.trim() === "" ? undefined : Number(v));

const toInput = (f: Fields): ListingInput => ({
  ...f,
  price: num(f.price) ?? null,
  area: num(f.area) ?? null,
  rent: f.intent === "sale" ? num(f.rent) : undefined,
  bhk: f.kind === "Residential" ? num(f.bhk) : undefined,
  fit: f.kind === "Commercial" ? f.fit : undefined,
  facts: f.facts.split("\n"),
});

export const ListingForm: React.FC<{ explain: (e: unknown) => string }> = ({
  explain,
}) => {
  const { id = null } = useParams();
  const navigate = useNavigate();
  const [f, setF] = useState<Fields | null>(id ? null : blank);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0);

  useEffect(() => {
    if (!id) return;
    api
      .adminListings()
      .then(({ listings }) => {
        const found = listings.find((p) => p.id === id);
        if (found) setF(toFields(found));
        else setError("That listing no longer exists.");
      })
      .catch((e) => setError(explain(e)));
  }, [id, explain]);

  const alert = error && (
    <p className="form-error" role="alert">
      {error}
    </p>
  );

  if (!f) {
    return (
      <>
        {alert || <p>Loading…</p>}
        <Link to="/admin/listings">← Back to listings</Link>
      </>
    );
  }

  const set = (change: Partial<Fields>) =>
    setF((old) => (old ? { ...old, ...change } : old));

  const defaultStatus = (kind: PropertyKind, intent: PropertyIntent) =>
    intents[kind].find(([value]) => value === intent)?.[2] ?? "";

  const setCategory = (kind: PropertyKind, intent: PropertyIntent) =>
    set({
      kind,
      intent,
      type: kind === f.kind ? f.type : types[kind][0],
      // Follow the category unless the status was customised.
      status:
        f.status === defaultStatus(f.kind, f.intent)
          ? defaultStatus(kind, intent)
          : f.status,
    });

  const addPhotos = async (files: File[]) => {
    setError("");
    const room = MAX_PHOTOS - f.imgs.length;
    const problems =
      files.length > room ? [`A listing can have up to ${MAX_PHOTOS} photos.`] : [];
    const batch = files.slice(0, room);
    setUploading(batch.length);
    for (const file of batch) {
      try {
        const { url } = await api.uploadPhoto(await shrinkPhoto(file));
        setF((old) => (old ? { ...old, imgs: [...old.imgs, url] } : old));
      } catch (e) {
        problems.push(explain(e));
      }
      setUploading((n) => n - 1);
    }
    if (problems.length) setError(problems.join(" "));
  };

  const movePhoto = (from: number, to: number) => {
    const imgs = [...f.imgs];
    imgs.splice(to, 0, ...imgs.splice(from, 1));
    // A saved crop position belongs to the old cover photo.
    set({ imgs, imgPos: imgs[0] === f.imgs[0] ? f.imgPos : "" });
  };

  const removePhoto = (i: number) =>
    set({
      imgs: f.imgs.filter((_, n) => n !== i),
      imgPos: i === 0 ? "" : f.imgPos,
    });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const saved = await api.saveListing(id, toInput(f));
      navigate("/admin/listings", {
        state: {
          saved: `${f.title} (${saved.id}) is saved${f.published ? " and on the website" : ", but hidden from the website"}.`,
        },
      });
    } catch (err) {
      setError(explain(err));
      setSaving(false);
    }
  };

  const input = (
    key: keyof Fields,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
    hint?: string
  ) => (
    <div>
      <label htmlFor={`l-${key}`}>{label}</label>
      <input
        id={`l-${key}`}
        value={f[key] as string}
        onChange={(e) => set({ [key]: e.target.value })}
        {...props}
      />
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
  const number = { type: "number", min: 0, step: "any" };
  // Keeps an unusual type from an older listing selectable.
  const typeOptions = types[f.kind].includes(f.type)
    ? types[f.kind]
    : [f.type, ...types[f.kind]];

  return (
    <>
      <Link to="/admin/listings">← Back to listings</Link>
      <div className="portal-title">
        <h1>{id ? `Edit ${id}` : "Add a listing"}</h1>
      </div>

      <form className="listing-form" onSubmit={submit}>
        <fieldset className="card">
          <legend>Category</legend>
          <div className="form-grid">
            <div>
              <label htmlFor="l-kind">Property for *</label>
              <select
                id="l-kind"
                value={f.kind}
                onChange={(e) => {
                  const kind = e.target.value as PropertyKind;
                  setCategory(kind, intents[kind][0][0]);
                }}
              >
                <option>Residential</option>
                <option>Commercial</option>
              </select>
            </div>
            <div>
              <label htmlFor="l-intent">Show under *</label>
              <select
                id="l-intent"
                value={f.intent}
                onChange={(e) =>
                  setCategory(f.kind, e.target.value as PropertyIntent)
                }
              >
                {intents[f.kind].map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="l-type">Property type *</label>
              <select
                id="l-type"
                value={f.type}
                onChange={(e) => set({ type: e.target.value })}
              >
                {typeOptions.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            {input("status", "Status *", {
              required: true,
              maxLength: 100,
              placeholder: "For sale · ready to move",
            })}
          </div>
        </fieldset>

        <fieldset className="card">
          <legend>Property</legend>
          <div className="form-grid">
            <div className="full">
              {input("title", "Title *", {
                required: true,
                maxLength: 140,
                placeholder: "My Home Jewel, 3 BHK",
              })}
            </div>
            {input(
              "loc",
              "Locality",
              { list: "l-locs", maxLength: 60, placeholder: "Miyapur" },
              "Visitors filter by this. Pick one or type a new one."
            )}
            <datalist id="l-locs">
              {locs.map((l) => (
                <option key={l} value={l} />
              ))}
            </datalist>
            {input("locText", "Fuller address (optional)", {
              maxLength: 120,
              placeholder: "Madinaguda, Miyapur",
            })}
            {input("area", "Area (sq ft)", number)}
            {input(
              "areaText",
              "Area wording (optional)",
              { maxLength: 120, placeholder: "1,200–5,000 sq ft" },
              "Shown instead of the number."
            )}
            {f.kind === "Residential"
              ? input("bhk", "BHK", { ...number, max: 20, step: 0.5 })
              : (
                <div>
                  <label htmlFor="l-fit">Fit-out</label>
                  <select
                    id="l-fit"
                    value={f.fit}
                    onChange={(e) => set({ fit: e.target.value })}
                  >
                    <option value="">Not stated</option>
                    {["Warm shell", "Fitted", "Bare shell"].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </div>
              )}
          </div>
        </fieldset>

        <fieldset className="card">
          <legend>Price</legend>
          <div className="form-grid">
            {input(
              "price",
              `Price (${priceUnit(f.intent)})`,
              number,
              'Leave blank to show "on request".'
            )}
            {input(
              "priceText",
              "Price wording (optional)",
              { maxLength: 80, placeholder: "₹1.76 crore (approx.)" },
              "Shown instead of the number. Update both when the price changes."
            )}
            {f.intent === "sale" &&
              input(
                "rent",
                "Current monthly rent (₹, optional)",
                number,
                "For pre-leased property. Adds the returns calculator."
              )}
          </div>
        </fieldset>

        <fieldset className="card">
          <legend>Description</legend>
          <label htmlFor="l-desc">Description *</label>
          <textarea
            id="l-desc"
            required
            maxLength={5000}
            rows={5}
            value={f.desc}
            onChange={(e) => set({ desc: e.target.value })}
          />
          <label htmlFor="l-facts">Highlights, one per line</label>
          <textarea
            id="l-facts"
            rows={4}
            placeholder={"3 BHK\n1,675 sq ft\nReady to move"}
            value={f.facts}
            onChange={(e) => set({ facts: e.target.value })}
          />
          <p className="hint">The first two appear on the property card.</p>
          <label htmlFor="l-ideal">Ideal for (optional)</label>
          <input
            id="l-ideal"
            maxLength={1000}
            placeholder="Banks, clinics, showrooms"
            value={f.ideal}
            onChange={(e) => set({ ideal: e.target.value })}
          />
          <p className="hint after">
            Words such as food court, kiosk, restaurant, IT park, salon or
            showroom also put the listing on that page of the website.
          </p>
          <p className="label">Extra details (optional)</p>
          {f.rows.map((row, i) => (
            <div key={i} className="detail-row">
              {(["Detail", "Information"] as const).map((name, col) => (
                <input
                  key={name}
                  aria-label={`${name} ${i + 1}`}
                  placeholder={
                    col === 0
                      ? "Floor, maintenance, nearest metro…"
                      : "Ground floor"
                  }
                  maxLength={col === 0 ? 80 : 300}
                  value={row[col]}
                  onChange={(e) =>
                    set({
                      rows: f.rows.map((r, n) =>
                        n !== i
                          ? r
                          : col === 0
                            ? [e.target.value, r[1]]
                            : [r[0], e.target.value]
                      ),
                    })
                  }
                />
              ))}
              <button
                type="button"
                className="text-btn danger"
                aria-label={`Remove detail ${i + 1}`}
                onClick={() => set({ rows: f.rows.filter((_, n) => n !== i) })}
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn outline"
            onClick={() => set({ rows: [...f.rows, ["", ""]] })}
          >
            + Add a detail
          </button>
          <div className="form-grid checked">
            {input(
              "verified",
              "Details last verified on (optional)",
              { type: "date" },
              "Shown to visitors, so change it each time you check with the owner."
            )}
            {input(
              "video",
              "Video link (optional)",
              { type: "url", maxLength: 300, placeholder: "https://youtu.be/…" }
            )}
          </div>
        </fieldset>

        <fieldset className="card">
          <legend>Questions and answers (optional)</legend>
          <p className="hint after">
            For example: is revenue sharing available, is cooking allowed, how
            many food outlets are there. Price, area, location and visits are
            answered on the page automatically.
          </p>
          {f.faqs.map((faq, i) => {
            const change = (col: 0 | 1, value: string) =>
              set({
                faqs: f.faqs.map((old, n): [string, string] =>
                  n !== i ? old : col === 0 ? [value, old[1]] : [old[0], value]
                ),
              });
            return (
              <div key={i} className="faq-row">
                <input
                  aria-label={`Question ${i + 1}`}
                  placeholder="Is cooking allowed?"
                  maxLength={200}
                  value={faq[0]}
                  onChange={(e) => change(0, e.target.value)}
                />
                <textarea
                  aria-label={`Answer ${i + 1}`}
                  rows={2}
                  maxLength={1000}
                  value={faq[1]}
                  onChange={(e) => change(1, e.target.value)}
                />
                <button
                  type="button"
                  className="text-btn danger"
                  aria-label={`Remove question ${i + 1}`}
                  onClick={() => set({ faqs: f.faqs.filter((_, n) => n !== i) })}
                >
                  Remove
                </button>
              </div>
            );
          })}
          <button
            type="button"
            className="btn outline"
            onClick={() => set({ faqs: [...f.faqs, ["", ""]] })}
          >
            + Add a question
          </button>
        </fieldset>

        <fieldset className="card">
          <legend>Photos</legend>
          <label htmlFor="l-photos">
            Add photos (JPG, PNG or WebP, up to {MAX_PHOTOS})
          </label>
          <input
            id="l-photos"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={uploading > 0}
            onChange={(e) => {
              const files = [...(e.target.files ?? [])];
              e.target.value = "";
              addPhotos(files);
            }}
          />
          {uploading > 0 && (
            <p className="hint" role="status">
              Uploading, {uploading} left…
            </p>
          )}
          <div className="photo-grid">
            {f.imgs.map((src, i) => (
              <figure key={src}>
                <img src={src} alt={`Photo ${i + 1}`} />
                <figcaption>
                  {i === 0 ? (
                    <strong>Cover</strong>
                  ) : (
                    <button
                      type="button"
                      className="text-btn"
                      onClick={() => movePhoto(i, 0)}
                    >
                      Make cover
                    </button>
                  )}
                  <span>
                    <button
                      type="button"
                      className="text-btn"
                      aria-label={`Move photo ${i + 1} earlier`}
                      disabled={i === 0}
                      onClick={() => movePhoto(i, i - 1)}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className="text-btn"
                      aria-label={`Move photo ${i + 1} later`}
                      disabled={i === f.imgs.length - 1}
                      onClick={() => movePhoto(i, i + 1)}
                    >
                      →
                    </button>
                    <button
                      type="button"
                      className="text-btn danger"
                      aria-label={`Remove photo ${i + 1}`}
                      onClick={() => removePhoto(i)}
                    >
                      ✕
                    </button>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </fieldset>

        <div className="card save-bar">
          <label className="check">
            <input
              type="checkbox"
              checked={f.published}
              onChange={(e) => set({ published: e.target.checked })}
            />
            Show on the website
          </label>
          {alert}
          <button
            type="submit"
            className="btn gold"
            disabled={saving || uploading > 0}
          >
            {saving ? "Saving…" : "Save listing"}
          </button>
        </div>
      </form>
    </>
  );
};
