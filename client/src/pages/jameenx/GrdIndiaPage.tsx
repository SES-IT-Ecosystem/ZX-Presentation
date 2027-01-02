import React from "react";
import { Link } from "react-router-dom";
import { PageHeader, PageSection } from "../../components/PageSection";

const GOLDEN_NIRVAN_VIDEO_SRC =
  "/Golden%20Nirvan%20County%20-%20Premium%20Sales%20Film_1080p%20(2).mp4";

const projectFacts: readonly [string, string][] = [
  ["Developer / Promoter", "GRD India"],
  ["Project", "Golden Nirvan County"],
  ["Location", "Indore–Bhopal Highway (near Jawar / Sonkatch), Madhya Pradesh"],
  ["Property Types", "Farm plots, weekend homes & handcrafted farm villas"],
  ["Community Format", "Gated farmhouse & weekend retreat county"],
  ["Ownership & Use", "Private weekend residence & vacation-stay potential"],
];

const villaHighlights: readonly [string, string, string][] = [
  [
    "01 / RESIDENCES",
    "Handcrafted Farm Villas",
    "Thoughtfully designed 1 BHK and larger weekend farmhouses blending modern comfort with open countryside living.",
  ],
  [
    "02 / LEISURE",
    "Private Pools & Gazebos",
    "Custom-crafted residences featuring private swimming pools, landscaped gardens and outdoor gazebos for family retreats.",
  ],
  [
    "03 / NATURE",
    "Organic & Fruit Plantations",
    "Dedicated green pockets for organic farming, avenue trees and fruit plantations across a serene highway corridor.",
  ],
  [
    "04 / FLEXIBILITY",
    "Custom Farm Plots",
    "Plot options suited for buyers looking to build a bespoke weekend getaway or hold long-term land value.",
  ],
];

const communityAmenities: readonly [string, string][] = [
  ["01", "Gated community with 24/7 security & CCTV"],
  ["02", "Well-laid internal roads & street lighting"],
  ["03", "Dedicated water supply & electricity"],
  ["04", "Landscaped parks & children's play areas"],
  ["05", "Fruit orchards & avenue plantations"],
  ["06", "Scenic Indore–Bhopal Highway connectivity"],
];

export const GrdIndiaPage: React.FC = () => (
  <>
    <PageHeader
      kicker="GRD India"
      title="Golden Nirvan County"
      subtitle="Luxury weekend homes, handcrafted farm villas and farm plots along the Indore–Bhopal Highway."
    />

    <PageSection
      title="Project film & overview"
      subtitle="A gated countryside retreat promoted by GRD India for weekend living and long-term land ownership."
    >
      <div className="video-showcase" style={{ marginBottom: 32 }}>
        <div className="video-frame">
          <video
            controls
            playsInline
            preload="none"
            poster="/assets/img/golden-nirvan-poster.webp"
          >
            <source src={GOLDEN_NIRVAN_VIDEO_SRC} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      </div>

      <div className="grid g2">
        <div className="card pad">
          <div className="eyebrow">About the project</div>
          <h3>Countryside living with modern comfort</h3>
          <p className="muted" style={{ marginTop: 12 }}>
            Golden Nirvan County by GRD India brings together custom farm plots
            and ready-to-enjoy weekend villas along the scenic Indore–Bhopal
            Highway corridor near Jawar and Sonkatch in Madhya Pradesh.
          </p>
          <p className="muted" style={{ marginTop: 12 }}>
            Designed as a peaceful escape from city congestion, the gated
            county pairs lush greenery and fruit plantations with private
            recreational spaces—making it suited both for personal family
            getaways and short-stay vacation rental use.
          </p>
        </div>

        <div className="card pad">
          <div className="eyebrow">Key project details</div>
          <h3>At a glance</h3>
          <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
            {projectFacts.map(([label, value]) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 16,
                  paddingBottom: 10,
                  borderBottom: "1px solid var(--line)",
                  fontSize: 14,
                }}
              >
                <span className="muted">{label}</span>
                <strong style={{ textAlign: "right" }}>{value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageSection>

    <PageSection
      title="Offerings & villa highlights"
      subtitle="Designed for weekend retreats, family gatherings and nature-first living."
      variant="tint"
    >
      <div className="grid g4">
        {villaHighlights.map(([num, title, desc]) => (
          <div key={title} className="card pad service">
            <div className="num">{num}</div>
            <h3>{title}</h3>
            <p>{desc}</p>
          </div>
        ))}
      </div>
    </PageSection>

    <PageSection
      title="Community infrastructure & amenities"
      subtitle="Essential conveniences built into a secure gated layout."
    >
      <div className="grid g3">
        {communityAmenities.map(([num, title]) => (
          <div key={num} className="step">
            <div className="num">{num}</div>
            <h3>{title}</h3>
          </div>
        ))}
      </div>

      <div className="notice">
        Project specifications, plot availability, pricing and legal
        documentation should be verified directly during consultation and site
        visit.
      </div>

      <div className="actions">
        <Link className="btn gold" to="/invest/consult">
          Enquire about Golden Nirvan County →
        </Link>
        <Link className="btn outline" to="/">
          Back to home
        </Link>
      </div>
    </PageSection>
  </>
);
