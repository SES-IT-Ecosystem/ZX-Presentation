import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import { keepServerPage } from "./lib/serverPage";
import { recordVisit, trackClicks } from "./lib/track";
import "./styles/jameenx.css";

if (window.location.hash.startsWith("#/")) {
  // Links from before the site had real addresses, such as /#/contact.
  const old = window.location.hash
    .slice(1)
    .replace(/^\/admin\/password\//, "/admin/password#");
  window.location.replace(window.location.origin + old);
} else {
  const root = document.getElementById("root")!;
  keepServerPage(root);
  recordVisit();
  trackClicks();
  createRoot(root).render(
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}
