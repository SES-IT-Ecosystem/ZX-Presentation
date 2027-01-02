import React, { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader } from "../../components/PageSection";
import { WhatsAppIcon } from "../../components/WhatsAppIcon";
import { locs } from "../../data/listings";
import { api } from "../../lib/api";
import { track, visitDetails } from "../../lib/track";
import { enquiryMessage, whatsappLink } from "../../lib/whatsapp";

export type EnquiryKind =
  | "contact"
  | "listing"
  | "commercial"
  | "investment"
  | "care"
  | "partner";

const titles: Record<EnquiryKind, [string, string]> = {
  contact: [
    "Talk to the JameenX team",
    "Tell us what you are looking for.",
  ],
  listing: [
    "List your property",
    "Share property details for review before publication.",
  ],
  commercial: [
    "Tell us your commercial requirement",
    "Help our commercial team understand your business needs.",
  ],
  investment: [
    "Let us understand your investment goals",
    "Start a conversation about your requirements and time zone.",
  ],
  care: [
    "Request a property management plan",
    "Tell us about the property and support you need.",
  ],
  partner: [
    "Partner with JameenX",
    "Connect with us as an owner, developer, broker or referral partner.",
  ],
};

const subjectNames: Record<EnquiryKind, string> = {
  contact: "Enquiry",
  listing: "List a property",
  commercial: "Commercial requirement",
  investment: "Investment consultation",
  care: "Property care",
  partner: "Partner with us",
};

interface Answer {
  name: string;
  label: string;
  value: string;
}

/** Every answered question on the form, with the label the visitor saw. */
const readAnswers = (form: HTMLFormElement): Answer[] =>
  [
    ...form.querySelectorAll<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >("input,select,textarea"),
  ]
    .filter((el) => el.name && el.name !== "leave_blank" && el.value.trim())
    .map((el) => ({
      name: el.name,
      label: (el.labels?.[0]?.textContent ?? el.name).replace(/\s*\*\s*$/, ""),
      value: el.value.trim(),
    }));

const buildMessage = (kind: EnquiryKind, answers: Answer[]): string =>
  enquiryMessage(
    subjectNames[kind],
    answers.map((a) => [a.label, a.value])
  );

export const EnquiryPage: React.FC<{ kind: EnquiryKind }> = ({ kind }) => {
  const [searchParams] = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sentMessage, setSentMessage] = useState("");

  useEffect(() => {
    setSubmitted(false);
    setError("");
  }, [kind, searchParams]);

  const [heading, sub] = titles[kind];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const answers = readAnswers(form);
    const valueOf = (name: string) =>
      answers.find((a) => a.name === name)?.value ?? "";

    setSending(true);
    setError("");
    try {
      await api.sendEnquiry({
        kind,
        name: valueOf("name"),
        email: valueOf("email"),
        phone: valueOf("phone"),
        details: [
          ...answers
            .filter((a) => !["name", "email", "phone"].includes(a.name))
            .map((a): [string, string] => [a.label, a.value]),
          ...visitDetails(),
        ],
        website: new FormData(form).get("leave_blank")?.toString() ?? "",
      });
      track("generate_lead", { form: kind });
      setSentMessage(buildMessage(kind, answers));
      setSubmitted(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  const openWhatsApp = () => {
    if (!formRef.current) return;
    track("whatsapp_click", { page: window.location.pathname });
    window.open(
      whatsappLink(buildMessage(kind, readAnswers(formRef.current))),
      "_blank",
      "noopener"
    );
  };

  return (
    <>
      <PageHeader kicker="JameenX Concierge" title={heading} subtitle={sub} />

      <section className="section">
        <div className="wrap form-area">
          <div className="card form-card">
            {submitted ? (
              <div className="success">
                <h3>Thank you, we have your enquiry</h3>
                <p>
                  Our team will get back to you. For a quicker reply, send us
                  the same details on WhatsApp or call{" "}
                  <a href="tel:+917702688776">+91 77026 88776</a>.
                </p>
                <div className="actions">
                  <a
                    className="btn whatsapp"
                    href={whatsappLink(sentMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon /> Send on WhatsApp
                  </a>
                  <Link className="btn outline" to="/">
                    Return home
                  </Link>
                </div>
              </div>
            ) : (
              <form
                key={`${kind}-${searchParams.toString()}`}
                ref={formRef}
                onSubmit={handleSubmit}
              >
                <h3>Your details</h3>
                <div className="form-grid">
                  <div>
                    <label htmlFor="enq-name">Your name *</label>
                    <input
                      id="enq-name"
                      name="name"
                      type="text"
                      placeholder="Full name"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="enq-email">Email *</label>
                    <input
                      id="enq-email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="enq-phone">Phone / country code</label>
                    <input
                      id="enq-phone"
                      name="phone"
                      type="tel"
                      placeholder="+91"
                    />
                  </div>

                  {kind === "contact" && (
                    <>
                      <div>
                        <label htmlFor="enq-intent">Requirement</label>
                        <select
                          id="enq-intent"
                          name="intent"
                          defaultValue={searchParams.get("intent") || "Other"}
                        >
                          {[
                            "Residential",
                            "Commercial",
                            "Investment",
                            "Property management",
                            "Schedule visit",
                            "Property enquiry",
                            "Other",
                          ].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="enq-prop">Property reference</label>
                        <input
                          id="enq-prop"
                          name="property"
                          type="text"
                          defaultValue={searchParams.get("property") || ""}
                        />
                      </div>
                    </>
                  )}

                  {kind === "listing" && (
                    <>
                      <div>
                        <label htmlFor="enq-role">Your role</label>
                        <select id="enq-role" name="role">
                          {["Owner", "Authorised representative"].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="enq-tx">Transaction</label>
                        <select id="enq-tx" name="intent">
                          {["Rent", "Sale", "Lease"].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="enq-cat">Property category</label>
                        <select id="enq-cat" name="category">
                          {[
                            "Apartment",
                            "Villa",
                            "Corporate office",
                            "Retail space",
                            "Managed workspace",
                          ].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="enq-loc">Location</label>
                        <input
                          id="enq-loc"
                          name="location"
                          type="text"
                          placeholder="Locality / community"
                        />
                      </div>
                      <div>
                        <label htmlFor="enq-area">Area (sq ft)</label>
                        <input
                          id="enq-area"
                          name="area"
                          type="number"
                          placeholder="Built-up / chargeable area"
                        />
                      </div>
                      <div>
                        <label htmlFor="enq-price">Asking price</label>
                        <input
                          id="enq-price"
                          name="price"
                          type="text"
                          placeholder="Amount and unit"
                        />
                      </div>
                    </>
                  )}

                  {kind === "commercial" && (
                    <>
                      <div>
                        <label htmlFor="enq-comp">Company / brand</label>
                        <input
                          id="enq-comp"
                          name="company"
                          type="text"
                          placeholder="Company name"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="enq-cintent">Requirement</label>
                        <select id="enq-cintent" name="intent">
                          {[
                            "Corporate office",
                            "GCC",
                            "Retail",
                            "Commercial purchase",
                          ].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="enq-cloc">Preferred location</label>
                        <select id="enq-cloc" name="location">
                          {["Any Hyderabad location", ...locs].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="enq-carea">Area / seats</label>
                        <input
                          id="enq-carea"
                          name="area"
                          type="text"
                          placeholder="e.g. 20,000 sq ft or 100 seats"
                        />
                      </div>
                      <div>
                        <label htmlFor="enq-cbudget">Budget</label>
                        <input
                          id="enq-cbudget"
                          name="budget"
                          type="text"
                          placeholder="₹/sq ft or total"
                        />
                      </div>
                      <div>
                        <label htmlFor="enq-cdate">Move-in date</label>
                        <input id="enq-cdate" name="date" type="date" />
                      </div>
                    </>
                  )}

                  {kind === "investment" && (
                    <>
                      <div>
                        <label htmlFor="enq-country">
                          Country / time zone
                        </label>
                        <input
                          id="enq-country"
                          name="country"
                          type="text"
                          placeholder="Country of residence"
                        />
                      </div>
                      <div>
                        <label htmlFor="enq-ibudget">Budget</label>
                        <input
                          id="enq-ibudget"
                          name="budget"
                          type="text"
                          placeholder="Investment budget in INR"
                        />
                      </div>
                      <div>
                        <label htmlFor="enq-obj">Objective</label>
                        <select id="enq-obj" name="intent">
                          {[
                            "Rental income",
                            "Long-term ownership",
                            "Personal use",
                            "Portfolio diversification",
                          ].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="enq-horizon">Time horizon</label>
                        <select id="enq-horizon" name="horizon">
                          {[
                            "1–3 years",
                            "3–5 years",
                            "5+ years",
                            "Not decided",
                          ].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="enq-call">Preferred call time</label>
                        <input
                          id="enq-call"
                          name="call"
                          type="text"
                          placeholder="Day, time and time zone"
                        />
                      </div>
                    </>
                  )}

                  {kind === "care" && (
                    <>
                      <div>
                        <label htmlFor="enq-plan">Service plan</label>
                        <select
                          id="enq-plan"
                          name="intent"
                          defaultValue={searchParams.get("plan") || "Not sure"}
                        >
                          {[
                            "Care Essential",
                            "Care Plus",
                            "Portfolio Premium",
                            "Not sure",
                          ].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="enq-careloc">Property location</label>
                        <input
                          id="enq-careloc"
                          name="location"
                          type="text"
                          placeholder="Locality / community"
                          defaultValue={searchParams.get("loc") || ""}
                        />
                      </div>
                      <div>
                        <label htmlFor="enq-carecat">Property category</label>
                        <select id="enq-carecat" name="category">
                          {[
                            "Apartment",
                            "Villa",
                            "Commercial property",
                          ].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="enq-occ">Current occupancy</label>
                        <select id="enq-occ" name="occupancy">
                          {[
                            "Vacant",
                            "Tenanted",
                            "Owner occupied",
                            "Under construction",
                          ].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {kind === "partner" && (
                    <>
                      <div>
                        <label htmlFor="enq-ptype">Partner type</label>
                        <select id="enq-ptype" name="intent">
                          {[
                            "Property owner",
                            "Developer / landlord",
                            "Broker",
                            "Referral partner",
                          ].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="enq-pcomp">Company</label>
                        <input
                          id="enq-pcomp"
                          name="company"
                          type="text"
                          placeholder="Company name"
                        />
                      </div>
                    </>
                  )}

                  <div className="full">
                    <label htmlFor="enq-msg">Additional details</label>
                    <textarea
                      id="enq-msg"
                      name="message"
                      placeholder="Tell us anything else we should know"
                    />
                  </div>

                  {/* Hidden from people; bots that fill it in are ignored. */}
                  <div className="trap" aria-hidden="true">
                    <label htmlFor="enq-blank">Leave this empty</label>
                    <input
                      id="enq-blank"
                      name="leave_blank"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  <div className="full">
                    {error && (
                      <p className="form-error" role="alert">
                        {error}
                      </p>
                    )}
                    <div className="actions form-actions">
                      <button
                        className="btn gold"
                        type="submit"
                        disabled={sending}
                      >
                        {sending ? "Sending…" : "Send enquiry →"}
                      </button>
                      <button
                        className="btn whatsapp"
                        type="button"
                        onClick={openWhatsApp}
                      >
                        <WhatsAppIcon /> Send on WhatsApp
                      </button>
                    </div>
                    <p className="hint">
                      We use your details only to reply to this enquiry. You can
                      also call us on +91 77026 88776.
                    </p>
                  </div>
                </div>
              </form>
            )}
          </div>

          <aside className="card detail-aside">
            <div className="eyebrow">What happens next</div>
            <h3>We'll call you back</h3>
            <p className="muted" style={{ marginTop: 12 }}>
              We'll call to talk through what you need, then send you options
              that fit.
            </p>
            <div className="actions" style={{ flexDirection: "column" }}>
              <a className="btn outline" href="tel:+917702688776">
                Call +91 77026 88776
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
};
