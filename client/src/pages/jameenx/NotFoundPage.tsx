import React from "react";
import { Link } from "react-router-dom";
import { PageHeader, PageSection } from "../../components/PageSection";

export const NotFoundPage: React.FC = () => (
  <>
    <PageHeader
      kicker="JameenX"
      title="Page not found"
      subtitle="Return to the homepage."
    />
    <PageSection title="Explore JameenX">
      <Link className="btn" to="/">
        Go home
      </Link>
    </PageSection>
  </>
);
