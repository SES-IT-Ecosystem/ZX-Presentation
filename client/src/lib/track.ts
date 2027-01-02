/** Google Analytics events, and where each enquiry came from. */

type Gtag = (command: "event", name: string, values?: object) => void;

/** Does nothing until an Analytics ID is saved in the portal settings. */
export const track = (name: string, values: Record<string, string> = {}) =>
  (window as unknown as { gtag?: Gtag }).gtag?.("event", name, values);

/** Counts taps on phone numbers and WhatsApp links anywhere on the site. */
export const trackClicks = () =>
  document.addEventListener("click", (e) => {
    const href = (e.target as Element).closest?.("a")?.getAttribute("href") ?? "";
    const page = window.location.pathname;
    if (page.startsWith("/admin")) return;
    if (href.startsWith("tel:")) track("call_click", { page });
    if (href.startsWith("https://wa.me/")) track("whatsapp_click", { page });
  });

const KEY = "jx-visit";

/** Remembers how the visitor arrived, for this browser tab only. */
export const recordVisit = () => {
  try {
    if (sessionStorage.getItem(KEY)) return;
    const query = new URLSearchParams(window.location.search);
    const from = document.referrer ? new URL(document.referrer).hostname : "";
    const source =
      ["utm_source", "utm_medium", "utm_campaign"]
        .map((k) => query.get(k))
        .filter(Boolean)
        .join(" / ") ||
      (query.has("gclid") ? "Google Ads" : "") ||
      (from && from !== window.location.hostname ? from : "") ||
      "Direct, or not known";
    sessionStorage.setItem(
      KEY,
      JSON.stringify([
        ["Came from", source.slice(0, 200)],
        ["First page seen", window.location.pathname.slice(0, 200)],
      ])
    );
  } catch {
    // Storage is blocked. The enquiry still works without this.
  }
};

export const visitDetails = (): [string, string][] => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
};
