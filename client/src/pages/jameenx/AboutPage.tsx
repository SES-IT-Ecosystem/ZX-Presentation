import React from "react";
import { PageHeader, PageSection } from "../../components/PageSection";

const values = [
  "Trust",
  "Transparency",
  "Customer first",
  "Innovation",
  "Ownership",
  "Long-term value",
];

export const AboutPage: React.FC = () => (
  <>
    <PageHeader
      kicker="About us"
      title="Connecting people, properties and possibilities."
      subtitle="Real estate. Advisory. Investments."
    />

    <PageSection title="Our story">
      <div className="intro">
        <p>
          JameenX is a technology-enabled real estate platform created to
          simplify how individuals, businesses and investors discover, acquire,
          lease and manage properties. Starting with Hyderabad, our aim is to
          bring residential, corporate, commercial, NRI investment and property
          management services together under one integrated platform.
        </p>
        <p>
          Our ambition extends beyond transactions: personalised assistance,
          transparent processes, local expertise and ongoing support.
        </p>
      </div>
      <div className="grid g2">
        <div className="card pad">
          <div className="eyebrow">Our vision</div>
          <h3>Empowering informed property decisions.</h3>
          <p style={{ marginTop: 12 }}>
            To become one of India's most trusted technology-driven real estate
            ecosystems, helping people, businesses and global Indians discover
            opportunities and build lasting value.
          </p>
        </div>
        <div className="card pad">
          <div className="eyebrow">Our mission</div>
          <h3>Simplify every stage of real estate.</h3>
          <p style={{ marginTop: 12 }}>
            To simplify the real estate journey through technology,
            transparency, personalised service and professional property
            management, enabling customers to buy, rent, lease, invest and
            manage with confidence.
          </p>
        </div>
      </div>
    </PageSection>

    <PageSection title="Our values">
      <div className="grid g3">
        {values.map((v, i) => (
          <div key={v} className="step">
            <div className="num">0{i + 1}</div>
            <h3>{v}</h3>
          </div>
        ))}
      </div>
    </PageSection>
  </>
);
