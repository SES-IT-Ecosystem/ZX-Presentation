import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import pages from "../data/site/pages.json";

const navItems = [
  { to: "/residential", label: "Residential" },
  { to: "/commercial", label: "Commercial" },
  { to: "/nri", label: "NRI & Investments" },
  { to: "/management", label: "Property Care" },
  { to: "/insights", label: "Insights" },
  { to: "/about", label: "About" },
];

export const SiteLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { pathname, search } = useLocation();
  const firstPage = useRef(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setConciergeOpen(false);
    // On the first page the browser already has the right place and title.
    if (firstPage.current) {
      firstPage.current = false;
      return;
    }
    window.scrollTo(0, 0);
    const title = (pages as Record<string, string[]>)[pathname]?.[0];
    if (title) document.title = title;
  }, [pathname, search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setConciergeOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <div className="top">
        <div className="wrap">
          <span>Hyderabad, India &nbsp; · &nbsp; Serving global Indians</span>
          <span>
            <a href="tel:+917702688776">+91 77026 88776</a> &nbsp; · &nbsp;{" "}
            <Link to="/contact">Talk to our team →</Link>
          </span>
        </div>
      </div>

      <header className="header">
        <div className="wrap head">
          <Link to="/" aria-label="JameenX home">
            <img
              className="logo"
              src="/assets/img/logo-header.webp"
              alt="JameenX Real Estate Advisory Investments"
              width={450}
              height={150}
            />
          </Link>
          <nav className="nav" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                reloadDocument={item.to === "/insights"}
                className={pathname.startsWith(item.to) ? "active" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link className="btn gold" to="/list-property">
            + List property
          </Link>
          <button
            type="button"
            className="hamb"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            ☰
          </button>
        </div>
        <nav className={`menu-mobile${menuOpen ? " open" : ""}`}>
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              reloadDocument={item.to === "/insights"}
            >
              {item.label}
            </Link>
          ))}
          <Link to="/list-property">List property</Link>
        </nav>
      </header>

      <main id="app">{children}</main>

      <footer className="footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <img
                className="logo"
                src="/assets/img/logo-header.webp"
                alt="JameenX"
                width={450}
                height={150}
                loading="lazy"
              />
              <p>
                Connecting people, properties and possibilities. Hyderabad
                first. Built for local and global customers.
              </p>
              <a href="tel:+917702688776">+91 77026 88776</a>
            </div>
            <div>
              <h4>Explore</h4>
              <Link to="/hyderabad" reloadDocument>
                All types and areas
              </Link>
              <Link to="/residential/buy">Buy a home</Link>
              <Link to="/residential/rent">Rent a home</Link>
              <Link to="/commercial/offices">Corporate offices</Link>
              <Link to="/commercial/retail">Retail leasing</Link>
            </div>
            <div>
              <h4>Services</h4>
              <Link to="/nri">NRI investments</Link>
              <Link to="/invest/opportunities">Investment opportunities</Link>
              <Link to="/management">Property management</Link>
              <Link to="/partners">Partner with us</Link>
            </div>
            <div>
              <h4>JameenX</h4>
              <Link to="/about">About us</Link>
              <Link to="/insights" reloadDocument>Insights</Link>
              <Link to="/contact">Contact us</Link>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} JameenX</span>
            <span>Hyderabad, Telangana</span>
          </div>
        </div>
      </footer>

      <button
        type="button"
        className="btn gold float"
        onClick={() => setConciergeOpen(true)}
      >
        ✦ Talk to us
      </button>

      <div
        id="concierge"
        className="modal"
        hidden={!conciergeOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) setConciergeOpen(false);
        }}
      >
        <div className="modal-inner">
          <button
            type="button"
            className="close"
            aria-label="Close"
            onClick={() => setConciergeOpen(false)}
          >
            ×
          </button>
          <div className="eyebrow">JameenX Concierge</div>
          <h2>How can we help?</h2>
          <p className="muted">
            Choose your requirement to connect with our team.
          </p>
          <div className="actions" style={{ flexDirection: "column" }}>
            <Link
              className="btn outline"
              to="/contact?intent=Residential"
              onClick={() => setConciergeOpen(false)}
            >
              Buy or rent a home
            </Link>
            <Link
              className="btn outline"
              to="/commercial/requirement"
              onClick={() => setConciergeOpen(false)}
            >
              Find a business space
            </Link>
            <Link
              className="btn outline"
              to="/invest/consult"
              onClick={() => setConciergeOpen(false)}
            >
              Explore investment options
            </Link>
            <Link
              className="btn outline"
              to="/management/request"
              onClick={() => setConciergeOpen(false)}
            >
              Manage my property
            </Link>
          </div>
          <p className="hint">
            Or call <a href="tel:+917702688776">+91 77026 88776</a>
          </p>
        </div>
      </div>
    </>
  );
};
