import seedListings from "./listings.json";

export type PropertyKind = "Residential" | "Commercial";
export type PropertyIntent = "buy" | "rent" | "offices" | "gcc" | "retail" | "sale";

export interface Listing {
  id: string;
  /** Permanent address, set by the server. */
  url?: string;
  kind: PropertyKind;
  intent: PropertyIntent;
  type: string;
  title: string;
  loc: string;
  locText?: string;
  price: number | null;
  priceText?: string;
  rent?: number;
  area: number | null;
  areaText?: string;
  bhk?: number;
  fit?: string;
  imgs?: string[];
  img?: string;
  imgPos?: string;
  art?: "city" | "villa" | "retail" | "office" | "home";
  facts: string[];
  rows?: [string, string][];
  status: string;
  ideal?: string;
  desc: string;
  /** Question and answer pairs written by the team. */
  faqs?: [string, string][];
  /** Date the details were last checked, YYYY-MM-DD. */
  verified?: string;
  video?: string;
}

export const locs = [
  "Kokapet",
  "Financial District",
  "Gachibowli",
  "Nallagandla",
  "HITEC City",
  "Miyapur",
  "Kondapur",
  "Tellapur",
  "Shamshabad",
  "Kukatpally",
  "Patancheru",
  "Film Nagar",
  "Osman Sagar",
] as const;

export const locsOf = (list: Listing[]): string[] =>
  [...new Set(list.map((p) => p.loc).filter(Boolean))].sort();

export const money = (n: number): string =>
  "₹" + Number(n).toLocaleString("en-IN");

/** Card image: the first photo. */
export const withCover = (p: Listing): Listing => ({
  ...p,
  img: p.imgs?.length ? p.imgs[0] : p.img,
});

/**
 * The listings the site launched with. They seed the admin portal's database
 * and are shown only if the listings API cannot be reached.
 * Day-to-day changes are made in the portal, not here.
 */
export const bundledListings: Listing[] = (
  seedListings as unknown as Listing[]
).map(withCover);

export const propertyPrice = (p: Listing): string => {
  if (p.priceText) return p.priceText;
  if (p.price == null) {
    return ["buy", "sale"].includes(p.intent)
      ? "Price on request"
      : "Lease on request";
  }
  return (
    money(p.price) +
    (p.intent === "rent"
      ? " / month"
      : p.kind === "Commercial" && p.intent !== "sale"
        ? " / sq ft / mo"
        : "")
  );
};

export const badgeText = (p: Listing): string =>
  ["buy", "sale"].includes(p.intent)
    ? "FOR SALE"
    : p.intent === "rent"
      ? "FOR RENT"
      : "FOR LEASE";
