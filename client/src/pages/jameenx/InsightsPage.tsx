import React from "react";
import { Link, useParams } from "react-router-dom";
import { CityArt } from "../../components/CityArt";
import { PageHeader, PageSection } from "../../components/PageSection";
import { articles } from "../../data/listings";

export const InsightsPage: React.FC = () => (
  <>
    <PageHeader
      kicker="JameenX Insights"
      title="Market knowledge. Better decisions."
      subtitle="Practical real estate guides for buyers, tenants and investors."
    />

    <PageSection
      title="Explore insights"
      subtitle="Short guides to the questions clients ask us most."
    >
      <div className="grid g2">
        {articles.map((art, i) => (
          <article key={art.title} className="card">
            <div className="pic">
              <CityArt type={i === 1 ? "office" : "city"} />
              <span className="badge">GUIDE</span>
            </div>
            <div className="pad">
              <div className="num">{art.category}</div>
              <h3>{art.title}</h3>
              <p style={{ margin: "12px 0" }}>{art.summary}</p>
              <Link className="link" to={`/insights/${i}`}>
                Read more →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </PageSection>
  </>
);

export const ArticlePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const art = articles[Number(id)];

  if (!art) {
    return <InsightsPage />;
  }

  return (
    <>
      <PageHeader
        kicker={art.category}
        title={art.title}
        subtitle="JameenX Insights"
      />

      <PageSection title="Key considerations">
        <div className="intro">
          <p>{art.summary}</p>
          <p>
            Use a written comparison of your priorities, all-in costs and
            documentation. Confirm property-specific facts and obtain
            independent professional advice where appropriate.
          </p>
          <div className="actions">
            <Link className="btn gold" to="/contact">
              Speak to our team
            </Link>
            <Link className="btn outline" to="/insights">
              Back to insights
            </Link>
          </div>
        </div>
      </PageSection>
    </>
  );
};
