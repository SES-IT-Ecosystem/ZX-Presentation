import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../../lib/api";

const Card: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <main className="portal-login">
    <div className="card form-card">
      <img src="/assets/img/logo-header.webp" alt="JameenX" />
      <h1>{title}</h1>
      {children}
    </div>
  </main>
);

export const SignIn: React.FC<{ configured: boolean; onDone: () => void }> = ({
  configured,
  onDone,
}) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [linkSent, setLinkSent] = useState(false);

  const run = async (action: () => Promise<unknown>, done: () => void) => {
    setBusy(true);
    setError("");
    try {
      await action();
      done();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card title={configured ? "Admin sign in" : "Set up the admin portal"}>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {linkSent ? (
        <p role="status">
          We emailed a link to the portal owner. It works once and expires in
          one hour. Check the spam folder if it is not in the inbox.
        </p>
      ) : (
        <>
          {configured ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run(() => api.login(password), onDone);
              }}
            >
              <label htmlFor="pw">Password</label>
              <input
                id="pw"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
              />
              <button type="submit" className="btn gold" disabled={busy}>
                Sign in
              </button>
            </form>
          ) : (
            <p>
              No password has been set yet. We will email a link to the portal
              owner to choose one.
            </p>
          )}
          <button
            type="button"
            className={configured ? "text-btn" : "btn gold"}
            disabled={busy}
            onClick={() => run(api.requestPasswordLink, () => setLinkSent(true))}
          >
            {configured ? "Forgot password?" : "Email me the link"}
          </button>
        </>
      )}
    </Card>
  );
};

export const SetPassword: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  // After the #, so the token never reaches the server logs.
  const token = useLocation().hash.slice(1);
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== again) {
      setError("The two passwords are not the same");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api.setPassword(token, password);
      onDone();
      navigate("/admin/leads", { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Card title="Choose your admin password">
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <form onSubmit={submit}>
        <label htmlFor="pw-new">New password (at least 10 characters)</label>
        <input
          id="pw-new"
          type="password"
          autoComplete="new-password"
          minLength={10}
          maxLength={72}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <label htmlFor="pw-again">Type it again</label>
        <input
          id="pw-again"
          type="password"
          autoComplete="new-password"
          value={again}
          onChange={(e) => setAgain(e.target.value)}
          required
        />
        <button type="submit" className="btn gold" disabled={busy}>
          Save password
        </button>
      </form>
      <Link className="text-btn" to="/admin">
        Back to sign in
      </Link>
    </Card>
  );
};
