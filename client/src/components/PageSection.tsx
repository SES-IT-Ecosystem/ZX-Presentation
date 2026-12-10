import React from "react";
import { Link } from "react-router-dom";

export const PageHeader: React.FC<{
  kicker: string;
  title: string;
  subtitle: string;
}> = ({ kicker, title, subtitle }) => (
  <section className="page-hero">
    <div className="wrap">
      <div className="crumb">
        <Link to="/">Home</Link> / {kicker}
      </div>
      <div className="eyebrow">{kicker}</div>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  </section>
);

export const PageSection: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  variant?: "default" | "tint" | "soft";
  children: React.ReactNode;
}> = ({ title, subtitle, action, variant = "default", children }) => {
  const cls =
    variant === "tint"
      ? "section tint"
      : variant === "soft"
        ? "section soft"
        : "section";
  return (
    <section className={cls}>
      <div className="wrap">
        <div className="section-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </div>
        {children}
      </div>
    </section>
  );
};

export const ServiceCard: React.FC<{
  num: string;
  title: string;
  desc: string;
  to: string;
  cta?: string;
}> = ({ num, title, desc, to, cta = "Explore" }) => (
  <div className="card pad service">
    <div className="num">{num}</div>
    <h3>{title}</h3>
    <p>{desc}</p>
    <Link className="link" to={to}>
      {cta} →
    </Link>
  </div>
);
