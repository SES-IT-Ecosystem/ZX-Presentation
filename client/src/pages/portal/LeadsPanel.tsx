import React, { useCallback, useEffect, useState } from "react";
import { WhatsAppIcon } from "../../components/WhatsAppIcon";
import { Lead, LeadStatus, api } from "../../lib/api";
import { whatsappLink } from "../../lib/whatsapp";

const kindNames: Record<string, string> = {
  contact: "Contact",
  listing: "List a property",
  commercial: "Commercial requirement",
  investment: "Investment",
  care: "Property care",
  partner: "Partner",
};

const statuses: [LeadStatus, string][] = [
  ["new", "New"],
  ["contacted", "Contacted"],
  ["closed", "Closed"],
];

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

/** WhatsApp needs a country code; ten digits alone are treated as Indian. */
const whatsappDigits = (phone: string): string => {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 10) return `91${digits}`;
  return digits.length > 10 ? digits : "";
};

export const LeadsPanel: React.FC<{ explain: (e: unknown) => string }> = ({
  explain,
}) => {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [filter, setFilter] = useState<LeadStatus | "all">("all");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api
      .leads()
      .then((r) => {
        setLeads(r.leads);
        setError("");
      })
      .catch((e) => setError(explain(e)));
  }, [explain]);

  useEffect(load, [load]);

  const setStatus = (lead: Lead, status: LeadStatus) => {
    api
      .setLeadStatus(lead.id, status)
      .then(load)
      .catch((e) => setError(explain(e)));
  };

  const remove = (lead: Lead) => {
    if (!window.confirm(`Delete the enquiry from ${lead.name}? This cannot be undone.`))
      return;
    api
      .deleteLead(lead.id)
      .then(load)
      .catch((e) => setError(explain(e)));
  };

  const shown = (leads ?? []).filter(
    (l) => filter === "all" || l.status === filter
  );
  const count = (s: LeadStatus) =>
    (leads ?? []).filter((l) => l.status === s).length;

  return (
    <>
      <div className="portal-title">
        <h1>Leads</h1>
        <button type="button" className="btn outline" onClick={load}>
          Refresh
        </button>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="chips">
        {([["all", "All"], ...statuses] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={`chip${filter === value ? " on" : ""}`}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label} ({value === "all" ? (leads ?? []).length : count(value)})
          </button>
        ))}
      </div>

      {leads === null && !error && <p>Loading…</p>}
      {leads !== null && shown.length === 0 && (
        <div className="empty">
          {leads.length === 0
            ? "No enquiries yet. They will appear here as soon as someone sends one from the website."
            : "No leads with this status."}
        </div>
      )}

      {shown.map((lead) => {
        const wa = whatsappDigits(lead.phone);
        return (
          <article key={lead.id} className={`card lead ${lead.status}`}>
            <div className="lead-top">
              <div>
                <h2>{lead.name}</h2>
                <p className="muted small">
                  {kindNames[lead.kind] ?? lead.kind} · {when(lead.createdAt)}
                </p>
              </div>
              <select
                aria-label={`Status of ${lead.name}'s enquiry`}
                value={lead.status}
                onChange={(e) => setStatus(lead, e.target.value as LeadStatus)}
              >
                {statuses.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <dl>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${lead.email}`}>{lead.email}</a>
              </dd>
              {lead.phone && (
                <>
                  <dt>Phone</dt>
                  <dd>
                    <a href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}>
                      {lead.phone}
                    </a>
                  </dd>
                </>
              )}
              {lead.details.map(([label, value], i) => (
                <React.Fragment key={i}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </React.Fragment>
              ))}
            </dl>
            <div className="lead-actions">
              {wa && (
                <a
                  className="btn whatsapp"
                  href={whatsappLink(
                    `Hello ${lead.name}, thank you for your enquiry with JameenX.`,
                    wa
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon size={17} /> Reply on WhatsApp
                </a>
              )}
              <button
                type="button"
                className="text-btn danger"
                onClick={() => remove(lead)}
              >
                Delete
              </button>
            </div>
          </article>
        );
      })}
    </>
  );
};
