import React from "react";
import {
  PageHeader,
  PageSection,
  ServiceCard,
} from "../../components/PageSection";

const partnerTypes = [
  ["Property owners", "List available properties for review."],
  ["Developers / landlords", "Share inventory and project information."],
  ["Brokers", "Collaborate on qualified requirements."],
  ["Referral partners", "Introduce prospective customers."],
] as const;

export const PartnersPage: React.FC = () => (
  <>
    <PageHeader
      kicker="Partner network"
      title="Grow with JameenX"
      subtitle="A shared ecosystem for owners, developers, brokers and referral partners."
    />

    <PageSection
      title="Ways to partner"
      subtitle="All submissions are subject to review and agreed terms."
    >
      <div className="grid g4">
        {partnerTypes.map(([title, desc], i) => (
          <ServiceCard
            key={title}
            num={`0${i + 1}`}
            title={title}
            desc={desc}
            to="/partners/request"
            cta="Get started"
          />
        ))}
      </div>
    </PageSection>
  </>
);
