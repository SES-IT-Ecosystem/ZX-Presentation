/**
 * Shared Google Sheets data fetching service
 * Fetches property data from a published Google Sheet CSV
 * 
 * Handles dynamic column mapping by header names (not fixed indices)
 * because the form has duplicate columns from old/new versions
 */

export const SPREADSHEET_ID = "1oQi3Qy59WoV60n9oiNpHP3-xVlcCnpM46VVezZZ7Kw4";
export const SHEET_GID = "1693064008";

// Primary URL format (requires sheet to be "Published to web")
export const SPREADSHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${SHEET_GID}&t=${Date.now()}`;

// Fallback URL format (older "Publish to web" format)
// This works if the sheet was published with the older method
export const SPREADSHEET_CSV_URL_FALLBACK = `https://docs.google.com/spreadsheets/d/e/2PACX-1vRzTnHyoBVMX54piWnJymQl950ApwYBUM3_2Sf39zWDKZrCgaa3mCnJ5rPbQ_rr8nXBSMnioQiH3ONp/pub?gid=${SHEET_GID}&single=true&output=csv&t=${Date.now()}`;

// Expected header names (from your new form)
const EXPECTED_HEADERS = {
  timestamp: "Timestamp",
  title: "Property Title/Name",
  transactionType: "Transaction Type",
  propertyCategory: "Property Category",
  propertySubType: "Property Sub-Type",
  city: "City",
  area: "Area/Locality",
  address: "Exact Address/Landmark",
  size: "Size (sq ft)",
  sizeUnit: "Size Unit",
  rate: "Rate per sq ft/month",
  totalPrice: "Total Price (Optional)",
  securityDeposit: "Security Deposit (Months)",
  maintenance: "Maintenance Charges (₹/sq ft)",
  bhk: "BHK / Configuration",
  bathrooms: "Bathrooms",
  floorNumber: "Floor Number",
  totalFloors: "Total Floors in Building",
  parking: "Parking Spaces",
  furnishing: "Furnishing Status",
  age: "Age of Property",
  leaseTerm: "Lease Term (Years)",
  lockinPeriod: "Lock-in Period (Years)",
  escalation: "Escalation %",
  powerBackup: "Power Backup",
  certifications: "Certifications",
  images: "Property Images",
  videoLink: "Video Tour Link",
  floorPlan: "Floor Plan Image",
  description: "Description",
  highlights: "Key Highlights (Bullet points)",
  ownerName: "Owner/Agent Name",
  contactPhone: "Contact Phone",
  contactEmail: "Contact Email",
  isOwner: "Are you the Owner?",
  documentsVerified: "Property Documents Verified",
};

export interface Property {
  id: string;
  title: string;
  location: string;
  price: string;
  priceType: string;
  image: string;
  images: string[];
  beds: number;
  baths: number;
  sqft: number;
  sqftRange?: string;
  type: "rent" | "buy" | "lease";
  isAvailable: boolean;
  isVerified: boolean;
  daysActive: number;
  // Form data
  transactionType: string;
  propertyCategory: string;
  propertySubType: string;
  city: string;
  area: string;
  address: string;
  sizeUnit: string;
  rate: string;
  totalPrice: string;
  securityDeposit: string;
  maintenance: string;
  bhk: string;
  bathrooms: string;
  floorNumber: string;
  totalFloors: string;
  parking: string;
  furnishing: string;
  age: string;
  leaseTerm: string;
  lockinPeriod: string;
  escalation: string;
  powerBackup: string;
  certifications: string;
  videoLink: string;
  floorPlan: string;
  description: string;
  highlights: string;
  ownerName: string;
  contactPhone: string;
  contactEmail: string;
  isOwner: string;
  documentsVerified: string;
  createdAt: string;
}

/**
 * Parse CSV text into rows, handling quoted fields and multiline
 */
export function parseCSV(text: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [""];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        row[row.length - 1] += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push("");
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      lines.push(row);
      row = [""];
    } else {
      row[row.length - 1] += char;
    }
  }
  if (row.length > 1 || row[0] !== "") {
    lines.push(row);
  }
  return lines;
}

/**
 * Build column index map from header row
 * Uses EXACT match only, prefers FIRST occurrence
 */
function buildColumnMap(headers: string[]): Record<string, number> {
  const map: Record<string, number> = {};
  headers.forEach((header, index) => {
    const cleanHeader = header.trim();
    // Exact match only - ONLY if not already mapped (prefers first occurrence)
    for (const [key, expected] of Object.entries(EXPECTED_HEADERS)) {
      if (cleanHeader === expected && !(key in map)) {
        map[key] = index;
      }
    }
  });
  return map;
}

/**
 * Get cell value by column name
 */
function getCell(row: string[], columnMap: Record<string, number>, key: string, fallback = ""): string {
  const idx = columnMap[key];
  if (idx !== undefined && idx < row.length) {
    return row[idx] || fallback;
  }
  return fallback;
}

/**
 * Convert Google Drive URL to multiple direct image URL formats
 * Returns array of URLs to try in order (first working one will be used)
 */
export function convertDriveUrlToImageUrl(driveUrl: string): string[] {
  const trimmed = driveUrl.trim();
  if (!trimmed) return [];
  
  const urls = trimmed.split(',').map(u => u.trim()).filter(u => u.length > 0);
  const allImageUrls: string[] = [];
  
  for (const url of urls) {
    let fileId: string | null = null;
    
    // Format: https://drive.google.com/file/d/FILE_ID/view
    const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch) fileId = fileMatch[1];
    
    // Format: https://drive.google.com/open?id=FILE_ID
    if (!fileId) {
      const openMatch = url.match(/\/open\?id=([a-zA-Z0-9_-]+)/);
      if (openMatch) fileId = openMatch[1];
    }
    
    // Format: https://drive.google.com/uc?id=FILE_ID
    if (!fileId) {
      const ucMatch = url.match(/\/uc\?id=([a-zA-Z0-9_-]+)/);
      if (ucMatch) fileId = ucMatch[1];
    }
    
    if (fileId) {
      // Try multiple URL formats - thumbnail often works better than uc?export=view
      allImageUrls.push(
        `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`,  // Thumbnail API (often works)
        `https://drive.google.com/uc?export=view&id=${fileId}`,      // Standard view
        `https://drive.google.com/uc?export=download&id=${fileId}`,  // Direct download
        `https://lh3.googleusercontent.com/d/${fileId}=w1200`,       // Alternative format
      );
    } else if (url.startsWith('http')) {
      // Try as direct image URL
      allImageUrls.push(url);
    }
  }
  
  return allImageUrls;
}

/**
 * Get the first working image URL by testing each format
 * This is used client-side to find a working URL
 */
export function getWorkingImageUrl(fileId: string): string[] {
  return [
    `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`,
    `https://drive.google.com/uc?export=view&id=${fileId}`,
    `https://drive.google.com/uc?export=download&id=${fileId}`,
    `https://lh3.googleusercontent.com/d/${fileId}=w1200`,
  ];
}

/**
 * Parse size string to extract numeric value
 */
export function parseSize(sizeStr: string): { numeric: number; range: string } {
  const cleaned = sizeStr.replace(/,/g, '').replace(/[–—]/g, '-').trim();
  
  // Range with "to" (e.g., "15000 to 45000")
  const rangeMatchTo = cleaned.match(/(\d+(?:\.\d+)?)\s+to\s+(\d+(?:\.\d+)?)/i);
  if (rangeMatchTo) {
    const min = parseFloat(rangeMatchTo[1]);
    const max = parseFloat(rangeMatchTo[2]);
    return { numeric: Math.round((min + max) / 2), range: sizeStr.trim() };
  }
  
  // Range with dash (e.g., "15000-45000" or "15000 - 45000")
  const rangeMatchDash = cleaned.match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/);
  if (rangeMatchDash) {
    const min = parseFloat(rangeMatchDash[1]);
    const max = parseFloat(rangeMatchDash[2]);
    return { numeric: Math.round((min + max) / 2), range: sizeStr.trim() };
  }
  
  // Single number
  const singleMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
  if (singleMatch) {
    const num = parseFloat(singleMatch[1]);
    return { numeric: num, range: sizeStr.trim() };
  }
  
  return { numeric: 0, range: sizeStr.trim() };
}

/**
 * Parse rate string
 */
export function parseRate(rateStr: string): { numeric: number; display: string } {
  const cleaned = rateStr.trim();
  
  if (/contact\s*for\s*info/i.test(cleaned)) {
    return { numeric: 0, display: "Contact for info" };
  }
  
  const numMatch = cleaned.match(/([\d,]+(?:\.\d+)?)/);
  if (numMatch) {
    const num = parseFloat(numMatch[1].replace(/,/g, ''));
    return { numeric: num, display: `₹${num.toLocaleString("en-IN")}/sq ft` };
  }
  
  return { numeric: 0, display: cleaned || "Price on request" };
}

/**
 * Determine UI type from transaction type
 */
export function determineUiType(transactionType: string): "rent" | "buy" | "lease" {
  const lower = transactionType.toLowerCase();
  if (lower.includes("rent")) return "rent";
  if (lower.includes("lease")) return "lease";
  return "buy";
}

/**
 * Generate title
 */
export function generateTitle(subType: string, transactionType: string, location: string): string {
  const typeLabel = transactionType.charAt(0).toUpperCase() + transactionType.slice(1).toLowerCase();
  return `${subType} for ${typeLabel} in ${location}`;
}

/**
 * Parse numeric value from string
 */
function parseNumeric(str: string): number {
  const match = str.match(/([\d.]+)/);
  return match ? parseFloat(match[1]) : 0;
}

/**
 * Fetch CSV text with fallback URLs
 */
async function fetchCSVText(): Promise<string> {
  const urls = [SPREADSHEET_CSV_URL, SPREADSHEET_CSV_URL_FALLBACK];
  let lastError: Error | null = null;
  
  for (const url of urls) {
    try {
      console.log(`Trying to fetch: ${url}`);
      const res = await fetch(url);
      if (res.ok) {
        const text = await res.text();
        // Check if we got actual CSV (not HTML error page)
        if (text.trim().startsWith('<') || text.includes('<html')) {
          throw new Error("Received HTML instead of CSV - sheet not published to web");
        }
        console.log(`Successfully fetched from: ${url}`);
        return text;
      } else {
        throw new Error(`HTTP ${res.status}`);
      }
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      console.warn(`Fetch failed for ${url}:`, lastError.message);
    }
  }
  
  throw lastError || new Error("All fetch attempts failed");
}

/**
 * Fetch and parse spreadsheet data with dynamic column mapping
 */
export async function fetchProperties(): Promise<Property[] | null> {
  try {
    const csvText = await fetchCSVText();

    const parsedRows = parseCSV(csvText);
    
    if (parsedRows.length <= 1) {
      console.warn("Spreadsheet has no data rows");
      return [];
    }

    console.log("=== CSV Parsing Debug ===");
    console.log("Total rows:", parsedRows.length);
    console.log("Header count:", parsedRows[0].length);
    console.log("Headers:", parsedRows[0]);

    // Build column map from headers
    const columnMap = buildColumnMap(parsedRows[0]);
    console.log("Column map:", columnMap);

    const dataRows = parsedRows.slice(1);

    const properties: Property[] = dataRows
      .filter((r) => {
        const titleIdx = columnMap.title;
        return r.length > (titleIdx || 1) && r[titleIdx || 1] && r[titleIdx || 1].trim() !== "";
      })
      .map((r, index) => {
        // Extract all fields using column map
        const timestamp = getCell(r, columnMap, "timestamp", "Recent Listing");
        const title = getCell(r, columnMap, "title", "Untitled Property");
        const transactionType = getCell(r, columnMap, "transactionType", "Lease");
        const propertyCategory = getCell(r, columnMap, "propertyCategory", "Commercial");
        const propertySubType = getCell(r, columnMap, "propertySubType", "Office Space");
        const city = getCell(r, columnMap, "city", "Hyderabad");
        const area = getCell(r, columnMap, "area", "");
        const address = getCell(r, columnMap, "address", "");
        const sizeStr = getCell(r, columnMap, "size", "");
        const sizeUnit = getCell(r, columnMap, "sizeUnit", "sq ft");
        const rateStr = getCell(r, columnMap, "rate", "");
        const totalPriceStr = getCell(r, columnMap, "totalPrice", "");
        const securityDepositStr = getCell(r, columnMap, "securityDeposit", "");
        const maintenanceStr = getCell(r, columnMap, "maintenance", "");
        const bhk = getCell(r, columnMap, "bhk", "");
        const bathrooms = getCell(r, columnMap, "bathrooms", "");
        const floorNumber = getCell(r, columnMap, "floorNumber", "");
        const totalFloors = getCell(r, columnMap, "totalFloors", "");
        const parking = getCell(r, columnMap, "parking", "");
        const furnishing = getCell(r, columnMap, "furnishing", "");
        const age = getCell(r, columnMap, "age", "");
        const leaseTerm = getCell(r, columnMap, "leaseTerm", "");
        const lockinPeriod = getCell(r, columnMap, "lockinPeriod", "");
        const escalation = getCell(r, columnMap, "escalation", "");
        const powerBackup = getCell(r, columnMap, "powerBackup", "");
        const certifications = getCell(r, columnMap, "certifications", "");
        const imagesStr = getCell(r, columnMap, "images", "");
        const videoLink = getCell(r, columnMap, "videoLink", "");
        const floorPlan = getCell(r, columnMap, "floorPlan", "");
        const description = getCell(r, columnMap, "description", "");
        const highlights = getCell(r, columnMap, "highlights", "");
        const ownerName = getCell(r, columnMap, "ownerName", "Owner");
        const contactPhone = getCell(r, columnMap, "contactPhone", "");
        const contactEmail = getCell(r, columnMap, "contactEmail", "");
        const isOwner = getCell(r, columnMap, "isOwner", "");
        const documentsVerified = getCell(r, columnMap, "documentsVerified", "");

        // Parse size
        const { numeric: sizeNumeric, range: sizeRange } = parseSize(sizeStr);
        
        // Parse rate
        const { numeric: rateNumeric, display: rateDisplay } = parseRate(rateStr);
        
        // Determine UI type
        const uiType = determineUiType(transactionType);
        
        // Generate title
        const location = area || city;
        const displayTitle = generateTitle(propertySubType, transactionType, location);
        
        // Parse images
        const imageUrls = convertDriveUrlToImageUrl(imagesStr);
        const primaryImage = imageUrls.length > 0 
          ? imageUrls[0] 
          : `https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80&sig=${index}`;
        
        // Beds/Baths - only for residential
        const isResidential = propertyCategory.toLowerCase().includes("residential");
        let beds = 0, baths = 0;
        if (isResidential) {
          beds = parseNumeric(bhk) || Math.max(1, Math.floor(sizeNumeric / 800));
          baths = parseNumeric(bathrooms) || Math.max(1, Math.floor(sizeNumeric / 1000));
        }
        
        // Format price
        let priceStr: string;
        let priceTypeStr = "";
        
        if (totalPriceStr && totalPriceStr.trim()) {
          priceStr = totalPriceStr.includes('₹') ? totalPriceStr : `₹${totalPriceStr}`;
        } else if (rateNumeric > 0 && sizeNumeric > 0) {
          const total = sizeNumeric * rateNumeric;
          priceStr = `₹${total.toLocaleString("en-IN")}`;
        } else if (rateDisplay !== "Contact for info") {
          priceStr = rateDisplay;
        } else {
          priceStr = "Price on request";
        }
        
        if (uiType === "rent" || uiType === "lease") {
          priceTypeStr = "/month";
        }

        return {
          id: `sheet-${index}-${Date.now()}`,
          title: displayTitle,
          location,
          price: priceStr,
          priceType: priceTypeStr,
          image: primaryImage,
          images: imageUrls,
          beds,
          baths,
          sqft: sizeNumeric,
          sqftRange: sizeRange,
          type: uiType,
          isAvailable: true,
          isVerified: documentsVerified.toLowerCase().includes("yes") || documentsVerified.toLowerCase().includes("verified"),
          daysActive: Math.floor(Math.random() * 30) + 1,
          // Form data
          transactionType,
          propertyCategory,
          propertySubType,
          city,
          area,
          address,
          sizeUnit,
          rate: rateStr,
          totalPrice: totalPriceStr,
          securityDeposit: securityDepositStr,
          maintenance: maintenanceStr,
          bhk,
          bathrooms,
          floorNumber,
          totalFloors,
          parking,
          furnishing,
          age,
          leaseTerm,
          lockinPeriod,
          escalation,
          powerBackup,
          certifications,
          videoLink,
          floorPlan,
          description,
          highlights,
          ownerName,
          contactPhone,
          contactEmail,
          isOwner,
          documentsVerified,
          createdAt: timestamp,
        };
      });

    console.log(`Successfully parsed ${properties.length} properties`);
    return properties;
  } catch (err) {
    console.error("Spreadsheet fetch failed:", err);
    return null;
  }
}

/**
 * Filter properties by category
 */
export function filterByCategory(properties: Property[], category: "rent" | "buy" | "sell" | "lease" | "all"): Property[] {
  if (category === "all") return properties;
  
  return properties.filter(p => {
    const cat = p.transactionType.toLowerCase();
    if (category === "rent") return cat.includes("rent");
    if (category === "buy") return cat.includes("buy");
    if (category === "sell") return cat.includes("sell") || cat.includes("sale");
    if (category === "lease") return cat.includes("lease");
    return true;
  });
}

/**
 * Search properties
 */
export function searchProperties(properties: Property[], query: string): Property[] {
  if (!query.trim()) return properties;
  const q = query.toLowerCase();
  return properties.filter(p => 
    p.location.toLowerCase().includes(q) ||
    p.title.toLowerCase().includes(q) ||
    p.transactionType.toLowerCase().includes(q) ||
    p.propertySubType.toLowerCase().includes(q) ||
    p.propertyCategory.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) ||
    p.area.toLowerCase().includes(q) ||
    p.city.toLowerCase().includes(q)
  );
}

/**
 * Get dynamic stats from properties
 */
export function getPropertyStats(properties: Property[]) {
  const total = properties.length;
  const verified = properties.filter(p => p.isVerified).length;
  const available = properties.filter(p => p.isAvailable).length;
  const cities = new Set(properties.map(p => p.city)).size;
  const subTypes = new Set(properties.map(p => p.propertySubType)).size;
  
  return {
    total,
    verified,
    available,
    cities,
    subTypes,
    forLease: properties.filter(p => p.transactionType.toLowerCase().includes("lease")).length,
    forRent: properties.filter(p => p.transactionType.toLowerCase().includes("rent")).length,
    forSale: properties.filter(p => p.transactionType.toLowerCase().includes("buy") || p.transactionType.toLowerCase().includes("sell")).length,
    residential: properties.filter(p => p.propertyCategory.toLowerCase().includes("residential")).length,
    commercial: properties.filter(p => p.propertyCategory.toLowerCase().includes("commercial")).length,
    land: properties.filter(p => p.propertyCategory.toLowerCase().includes("land") || p.propertyCategory.toLowerCase().includes("plot")).length,
  };
}