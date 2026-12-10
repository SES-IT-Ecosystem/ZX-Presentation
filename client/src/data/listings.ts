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

const ph = (name: string, order: number[]): string[] =>
  order.map((i) => `/assets/img/listings/${name}-${i}.jpg`);

const rawListings: Listing[] = [
  {
    id: "JX-R-0001",
    kind: "Residential",
    intent: "buy",
    type: "Apartment",
    title: "My Home Jewel, 3 BHK",
    loc: "Miyapur",
    locText: "Madinaguda, Miyapur",
    price: 17600000,
    priceText: "₹1.76 crore (approx.)",
    area: 1675,
    bhk: 3,
    imgs: ph("my-home-jewel", [3, 1, 2, 4, 5, 6]),
    facts: ["3 BHK", "1,675 sq ft", "₹10,500 per sq ft"],
    rows: [["Price per sq ft", "₹10,500"]],
    status: "For sale",
    desc: "Premium 3 BHK apartment available for sale at My Home Jewel, located in Madinaguda, Miyapur, Hyderabad. The apartment has an area of 1,675 sq ft and an asking price of approximately ₹1.76 crore.",
  },
  {
    id: "JX-C-0001",
    kind: "Commercial",
    intent: "sale",
    type: "Retail space",
    title: "Pre-leased Retail Showroom, Kukatpally",
    loc: "Kukatpally",
    price: 25000000,
    priceText: "₹2.50 crore",
    rent: 200000,
    area: 1600,
    imgs: ph("kukatpally", [1, 2, 3, 4, 5]),
    facts: ["1,600 sq ft", "Pre-leased", "₹2 lakh/month rent", "9.6% gross yield"],
    rows: [
      ["Monthly rental income", "₹2 lakh"],
      ["Annual rental income", "₹24 lakh"],
      ["Gross annual rental yield", "9.6%"],
    ],
    status: "For sale · pre-leased",
    desc: "A 1,600 sq ft retail showroom in Kukatpally, offered for sale with a tenant already in place. It brings in ₹2 lakh a month, or ₹24 lakh a year: a gross annual rental yield of 9.6% on the ₹2.50 crore asking price.",
  },
  {
    id: "JX-C-0002",
    kind: "Commercial",
    intent: "retail",
    type: "Retail space",
    title: "Luxury Retail Spaces, Nanakramguda",
    loc: "Financial District",
    locText: "Nanakramguda, Financial District",
    price: null,
    area: 5000,
    areaText: "1,200–5,000 sq ft",
    imgs: ph("nanakramguda", [1, 2]),
    imgPos: "center 30%",
    facts: ["1,200–5,000 sq ft", "Ground floor", "Immediate possession"],
    rows: [["Floor", "Ground floor"]],
    status: "For lease · immediate possession",
    ideal: "Luxury fashion, designer boutiques, premium jewellery, lifestyle and international brands.",
    desc: "Luxury retail spaces and showrooms for lease on the ground floor in Nanakramguda, Financial District, Hyderabad. Units range from 1,200 to 5,000 sq ft, with immediate possession.",
  },
  {
    id: "JX-R-0002",
    kind: "Residential",
    intent: "buy",
    type: "Apartment",
    title: "APR Praveen Higheria, 3 BHK",
    loc: "Patancheru",
    price: 10500000,
    priceText: "₹1.05 crore",
    area: 1710,
    bhk: 3,
    imgs: ph("apr-higheria", [4, 1, 2, 3, 5]),
    facts: ["3 BHK", "1,710 sq ft", "Brand new", "About ₹6,140 per sq ft"],
    rows: [
      ["Community", "Premium residential community"],
      ["Price per sq ft", "About ₹6,140"],
    ],
    status: "For sale · brand new",
    desc: "Brand-new 3 BHK apartment in APR Praveen Higheria, Patancheru, Hyderabad, offered for sale at an asking price of ₹1.05 crore.",
  },
  {
    id: "JX-R-0003",
    kind: "Residential",
    intent: "buy",
    type: "Apartment",
    title: "Aadi Emerald, 3 BHK",
    loc: "",
    price: null,
    priceText: "₹10,500 per sq ft",
    area: 2214,
    areaText: "2,214 sq ft total",
    bhk: 3,
    imgs: ph("aadi-emerald", [2, 1, 3, 4, 5]),
    facts: ["3 BHK", "2,214 sq ft total", "1,726 sq ft plinth", "Built 2015"],
    rows: [
      ["Plinth area", "1,726 sq ft"],
      ["Flat number", "205"],
      ["Year of construction", "2015"],
    ],
    status: "For sale",
    desc: "3 BHK residential apartment for sale in Aadi Emerald. It has a total area of 2,214 sq ft and a plinth area of 1,726 sq ft, priced at ₹10,500 per sq ft.",
  },
  {
    id: "JX-C-0003",
    kind: "Commercial",
    intent: "retail",
    type: "Retail space",
    title: "Premium Retail Space, Gachibowli",
    loc: "Gachibowli",
    price: null,
    area: 20000,
    imgs: ph("gachibowli-retail", [1]),
    imgPos: "center 40%",
    facts: ["20,000 sq ft", "Ground + first floor", "Main road facing", "Available immediately"],
    rows: [
      ["Floors", "Ground and first floor"],
      ["Frontage", "Main road facing"],
    ],
    status: "For lease · available immediately",
    desc: "Premium main-road-facing retail space available for immediate lease in Gachibowli, Hyderabad. The property offers a total area of 20,000 sq ft across the ground and first floors.",
  },
  {
    id: "JX-C-0004",
    kind: "Commercial",
    intent: "retail",
    type: "Commercial building",
    title: "Large-format Commercial Space, Shamshabad",
    loc: "Shamshabad",
    price: null,
    area: 49000,
    areaText: "Up to 49,000 sq ft across five levels",
    imgs: ph("shamshabad", [1, 2]),
    facts: ["Up to 49,000 sq ft", "Flexible portion sizes", "Long-term lease", "Ample parking"],
    rows: [
      ["Ground floor", "6,000 sq ft (3,000 + 3,000 sq ft)"],
      ["Basement", "7,000 sq ft"],
      ["First floor", "12,000 sq ft"],
      ["Second floor", "12,000 sq ft"],
      ["Third floor", "12,000 sq ft, suitable for a banquet hall or other commercial use"],
      ["Open land", "2,400 sq yds behind the building"],
      ["Parking", "Ample parking space"],
    ],
    status: "For lease · long-term",
    ideal: "Large-format retailers, banks, schools, colleges, automobile showrooms and service centres, corporate offices, restaurants, banquet halls and established brands.",
    desc: "A large-format commercial building in Shamshabad, Hyderabad, offered on a long-term lease with flexible portion sizes. Space is available on the basement, ground and three upper floors, with ample parking and a further 2,400 sq yds of open land behind the building.",
  },
  {
    id: "JX-C-0005",
    kind: "Commercial",
    intent: "offices",
    type: "Commercial building",
    title: "Independent Commercial Building, Film Nagar",
    loc: "Film Nagar",
    locText: "Near Annapurna Studios, Film Nagar",
    price: null,
    area: null,
    imgs: ph("film-nagar", [2, 1, 3]),
    imgPos: "center 35%",
    facts: ["Entire building", "Single occupier", "Near Annapurna Studios"],
    status: "For lease · entire building",
    ideal: "Hospitals, healthcare centres, educational institutions, schools, corporate offices, and established brands seeking a prominent standalone address.",
    desc: "An independent commercial building available for lease near Annapurna Studios in Film Nagar, Hyderabad. The entire building is offered to a single occupier.",
  },
  {
    id: "JX-C-0006",
    kind: "Commercial",
    intent: "retail",
    type: "Commercial land",
    title: "Commercial Open Land, Osman Sagar",
    loc: "Osman Sagar",
    price: null,
    area: 65340,
    areaText: "1.50 acres (65,340 sq ft)",
    facts: ["1.50 acres", "65,340 sq ft", "Immediate lease"],
    status: "For lease · available immediately",
    ideal: "Premium F&B brands, fine-dining restaurants, luxury lifestyle destinations, drive-in food courts, padel and pickleball courts, sports academies, wellness centres, and experiential retail concepts.",
    desc: "1.50 acres (65,340 sq ft) of commercial open land at Osman Sagar, Hyderabad, available for lease immediately.",
  },
];

export const listings: Listing[] = rawListings.map((p) => ({
  ...p,
  img: p.imgs ? p.imgs[0] : p.img,
}));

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
