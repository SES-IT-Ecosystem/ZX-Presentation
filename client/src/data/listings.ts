import seedListings from "./listings.json";

export type PropertyKind = "Residential" | "Commercial";
export type PropertyIntent = "buy" | "rent" | "offices" | "gcc" | "retail" | "sale";

export interface Listing {
  id: string;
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

export interface InsightArticle {
  category: string;
  title: string;
  summary: string;
}

export const articles: InsightArticle[] = [
  {
    category: "Hyderabad Explained",
    title: "How to compare neighbourhoods",
    summary:
      "Compare commuting time, infrastructure, amenities, total costs and property documentation before choosing a location.",
  },
  {
    category: "Commercial Real Estate",
    title: "Choosing a 100-seat GCC office",
    summary:
      "Consider chargeable area, seat density, connectivity, power, fit-out costs, lease terms and expansion needs.",
  },
  {
    category: "NRI Investment",
    title: "Understanding rental yield",
    summary:
      "Gross yield is annual rent divided by acquisition cost; net yield accounts for vacancy and operating expenses. Actual returns vary.",
  },
  {
    category: "Property Management",
    title: "Managing a home from abroad",
    summary:
      "Agree inspection frequency, maintenance approvals, tenant handling and reporting before engaging a property manager.",
  },
];
