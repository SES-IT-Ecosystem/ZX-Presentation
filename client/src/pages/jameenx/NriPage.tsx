import React from "react";
import { Link } from "react-router-dom";
import {
  PageHeader,
  PageSection,
  ServiceCard,
} from "../../components/PageSection";

const nriSteps = [
  ["Discover", "Understand goals and shortlist options."],
  ["Evaluate", "Review costs, risks and independent due diligence."],
  ["Acquire", "Coordinate documentation and transaction support."],
  ["Manage", "Arrange ongoing rental and maintenance services."],
] as const;

export const NriPage: React.FC = () => (
  <>
    <PageHeader
      kicker="JameenX Global"
      title="Your roots. Your investments. Our local expertise."
      subtitle="A dedicated property discovery, acquisition support and management journey for global Indians."
    />

    <PageSection
      title="Invest with clarity"
      subtitle="Explore opportunities and understand the costs, risks and potential outcomes."
    >
      <div className="grid g3">
        <ServiceCard
          num="01"
          title="Investment opportunities"
          desc="Explore residential and commercial assets based on your objectives."
          to="/invest/opportunities"
        />
        <ServiceCard
          num="02"
          title="Investment assessment"
          desc="Model potential rental yields and property value scenarios."
          to="/invest/calculator"
          cta="Use calculator"
        />
        <ServiceCard
          num="03"
          title="Dedicated consultation"
          desc="Discuss your budget, objectives and preferred call time."
          to="/invest/consult"
          cta="Book consultation"
        />
      </div>
    </PageSection>

    <PageSection
      title="From discovery to ownership"
      subtitle="A local team to coordinate each stage."
    >
      <div className="steps">
        {nriSteps.map(([title, desc], i) => (
          <div key={title} className="step">
            <div className="num">0{i + 1}</div>
            <h3>{title}</h3>
            <p>{desc}</p>
          </div>
        ))}
      </div>
    </PageSection>

    <PageSection
      title="Already own a property in Hyderabad?"
      subtitle="We can discuss your property care needs."
    >
      <Link className="btn gold" to="/management">
        Explore JameenX Care
      </Link>
    </PageSection>
  </>
);
