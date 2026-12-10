import React from "react";
import {
  PageHeader,
  PageSection,
  ServiceCard,
} from "../../components/PageSection";

const plans = [
  [
    "Care Essential",
    "Property inspections, photo reports and maintenance coordination.",
  ],
  [
    "Care Plus",
    "Essential services plus tenant sourcing, rental tracking and lease renewals.",
  ],
  [
    "Portfolio Premium",
    "Dedicated relationship support, portfolio reporting and resale assistance.",
  ],
] as const;

const processSteps = [
  ["Onboard", "Confirm ownership, condition and scope."],
  ["Inspect", "Document property and agreed actions."],
  ["Manage", "Coordinate tenants, repairs and expenses."],
  ["Report", "Provide periodic updates and owner approvals."],
] as const;

export const ManagementPage: React.FC = () => (
  <>
    <PageHeader
      kicker="JameenX Care"
      title="Your property. Our commitment."
      subtitle="Professional property care even when you are away."
    />

    <PageSection
      title="Choose the support you need"
      subtitle="Scope and pricing are agreed for each property."
    >
      <div className="grid g3">
        {plans.map(([name, desc], i) => (
          <ServiceCard
            key={name}
            num={`0${i + 1}`}
            title={name}
            desc={desc}
            to={`/management/request?plan=${encodeURIComponent(name)}`}
            cta="Request quote"
          />
        ))}
      </div>
    </PageSection>

    <PageSection
      title="Property management process"
      subtitle="From onboarding to periodic reporting."
    >
      <div className="steps">
        {processSteps.map(([title, desc], i) => (
          <div key={title} className="step">
            <div className="num">0{i + 1}</div>
            <h3>{title}</h3>
            <p>{desc}</p>
          </div>
        ))}
      </div>
    </PageSection>
  </>
);
