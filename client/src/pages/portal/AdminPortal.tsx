import React, { useCallback, useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ApiError, api } from "../../lib/api";
import { ArticleForm } from "./ArticleForm";
import { ArticlesPanel } from "./ArticlesPanel";
import { LeadsPanel } from "./LeadsPanel";
import { ListingForm } from "./ListingForm";
import { ListingsPanel } from "./ListingsPanel";
import { SettingsPanel } from "./SettingsPanel";
import { SetPassword, SignIn } from "./SignIn";
import "./portal.css";

type Session = "checking" | "out" | "in" | "error";

const AdminPortal: React.FC = () => {
  const { pathname } = useLocation();
  const [session, setSession] = useState<Session>("checking");
  const [configured, setConfigured] = useState(true);

  const check = useCallback(() => {
    setSession("checking");
    api
      .me()
      .then((me) => {
        setConfigured(me.configured);
        setSession(me.signedIn ? "in" : "out");
      })
      .catch(() => setSession("error"));
  }, []);

  useEffect(check, [check]);

  const signedIn = () => {
    setConfigured(true);
    setSession("in");
  };

  /** Shows the sign-in page if the session ran out; returns a message to show. */
  const explain = useCallback((e: unknown): string => {
    if (e instanceof ApiError && e.status === 401) setSession("out");
    return (e as Error).message;
  }, []);

  const signOut = () => {
    api
      .logout()
      .then(() => setSession("out"))
      .catch((e) => window.alert(explain(e)));
  };

  if (pathname === "/admin/password") return <SetPassword onDone={signedIn} />;

  if (session === "checking") return <p className="portal-wait">Loading…</p>;

  if (session === "error") {
    return (
      <div className="portal-wait">
        <p>The admin portal could not reach the server.</p>
        <button type="button" className="btn gold" onClick={check}>
          Try again
        </button>
      </div>
    );
  }

  if (session === "out") {
    return <SignIn configured={configured} onDone={signedIn} />;
  }

  const tab = (to: string, label: string) => (
    <Link
      to={to}
      className={pathname.startsWith(to) ? "active" : undefined}
      aria-current={pathname.startsWith(to) ? "page" : undefined}
    >
      {label}
    </Link>
  );

  return (
    <div className="portal">
      <header className="portal-head">
        <img src="/assets/img/logo-header.webp" alt="JameenX" />
        <nav aria-label="Admin">
          {tab("/admin/leads", "Leads")}
          {tab("/admin/listings", "Listings")}
          {tab("/admin/articles", "Articles")}
          {tab("/admin/settings", "Settings")}
        </nav>
        <div className="portal-side">
          <a href="/" target="_blank" rel="noreferrer">
            View site
          </a>
          <button type="button" className="text-btn" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>
      <main className="portal-main">
        <Routes>
          <Route path="leads" element={<LeadsPanel explain={explain} />} />
          <Route path="listings" element={<ListingsPanel explain={explain} />} />
          <Route
            path="listings/new"
            element={<ListingForm key="new" explain={explain} />}
          />
          <Route
            path="listings/:id"
            element={<ListingForm key={pathname} explain={explain} />}
          />
          <Route path="articles" element={<ArticlesPanel explain={explain} />} />
          <Route
            path="articles/new"
            element={<ArticleForm key="new" explain={explain} />}
          />
          <Route
            path="articles/:slug"
            element={<ArticleForm key={pathname} explain={explain} />}
          />
          <Route path="settings" element={<SettingsPanel explain={explain} />} />
          <Route path="*" element={<Navigate to="/admin/leads" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export default AdminPortal;
