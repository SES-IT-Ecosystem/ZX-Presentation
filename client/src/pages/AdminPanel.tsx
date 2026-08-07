import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getStoredConfig } from "@/components/GoogleFormConfigModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { 
  Building2, 
  Home, 
  Key, 
  MapPin, 
  Square, 
  DollarSign, 
  Trash2, 
  MessageSquare, 
  PlusCircle,
  RefreshCw,
  Lock,
  LogOut,
  Users,
  FileText,
  ShieldAlert,
  Loader2,
  Mail,
  UserCheck
} from "lucide-react";
import { toast } from "sonner";

// Spreadsheet Ad interface
interface Ad {
  id: string;
  category: string;
  location: string;
  size: number;
  rate: number;
  price: number;
  contact: { name: string; phone: string; email: string };
  createdAt: string;
}

// Database Interfaces
interface DBUser {
  id: number;
  email: string;
  role: string;
  is_active?: boolean;
  created_at?: string;
}

interface DBProperty {
  id: number;
  title: string;
  type: string;
  location: string;
  price: string;
  status: string;
  owner?: {
    id: number;
    email: string;
  };
}

interface TenantRequirement {
  id: number;
  intent: string;
  property_types: string;
  budget_min: string;
  budget_max: string;
  preferred_locations: string;
  user?: {
    id: number;
    email: string;
  };
  created_at: string;
}

export default function AdminPanel() {
  const { user, token, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Tab state
  const [activeTab, setActiveTab] = useState<"spreadsheet" | "users" | "requirements">("spreadsheet");

  // Google Sheets Ads State
  const [ads, setAds] = useState<Ad[]>([]);
  const [isLoadingFeed, setIsLoadingFeed] = useState(false);

  // Backend Database Metrics State
  const [users, setUsers] = useState<DBUser[]>([]);
  const [properties, setProperties] = useState<DBProperty[]>([]);
  const [requirements, setRequirements] = useState<TenantRequirement[]>([]);

  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isLoadingReqs, setIsLoadingReqs] = useState(true);

  // Route protection
  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") {
      toast.error("Unauthorized access. Admin login required.");
      navigate("/login");
    }
  }, [isAuthenticated, user, navigate]);

  // Simulated data for registered users (Frontend-only)
  const fetchUsers = async () => {
    setIsLoadingUsers(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    setUsers([
      { id: 1, email: "neha.khan@sesit.in", role: "admin", is_active: true, created_at: new Date().toISOString() }
    ]);
    setIsLoadingUsers(false);
  };

  // Simulated data for tenant requirements (Frontend-only)
  const fetchRequirements = async () => {
    setIsLoadingReqs(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    setRequirements([
      { 
        id: 1, 
        intent: "Rent", 
        property_types: "Commercial spaces for offices - Hyd", 
        budget_min: "50000", 
        budget_max: "100000", 
        preferred_locations: "Gachibowli, Madhapur", 
        user: { id: 2, email: "client@example.com" }, 
        created_at: new Date().toISOString() 
      }
    ]);
    setIsLoadingReqs(false);
  };

  // Helper function to parse CSV from published Google Sheet
  const parseCSV = (text: string): string[][] => {
    const lines: string[][] = [];
    let row: string[] = [""];
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          row[row.length - 1] += '"';
          i++; // skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        row.push("");
      } else if ((char === '\r' || char === '\n') && !inQuotes) {
        if (char === '\r' && nextChar === '\n') {
          i++; // skip \n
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
  };

  // Fetch from Google Sheet Responses
  const fetchSpreadsheetData = async (): Promise<Ad[] | null> => {
    try {
      const sheetUrl = `https://docs.google.com/spreadsheets/d/e/2PACX-1vRzTnHyoBVMX54piWnJymQl950ApwYBUM3_2Sf39zWDKZrCgaa3mCnJ5rPbQ_rr8nXBSMnioQiH3ONp/pub?gid=1693064008&single=true&output=csv&t=${Date.now()}`;
      const res = await fetch(sheetUrl);
      if (!res.ok) throw new Error("Google Sheets CSV access failed");
      const csvText = await res.text();

      const parsedRows = parseCSV(csvText);
      if (parsedRows.length <= 1 || (parsedRows.length === 2 && parsedRows[1].join("").trim() === "")) return [];

      const dataRows = parsedRows.slice(1);

      return dataRows
        .filter((r) => r.length >= 3 && r[1] && r[1].trim() !== "")
        .map((r, index) => {
          const timestamp = r[0] || "Recent Listing";
          const location = r[1] || "Hyderabad";
          const size = parseFloat(r[2]) || 0;
          const rate = parseFloat(r[3]) || 0;

          const category = r[4] || "Commercial spaces for offices - Hyd";
          const name = r[5] || "Neha Khan";
          const phone = r[6] || "918074655041";
          const email = r[7] || "neha.khan@sesit.in";

          return {
            id: `sheet-${index}-${Date.now()}`,
            category,
            location,
            size,
            rate,
            price: size * rate,
            contact: { name, phone, email },
            createdAt: timestamp
          };
        });
    } catch (err) {
      console.warn("Spreadsheet parsing failed. Using local storage fallback:", err);
      return null;
    }
  };

  const loadAds = async (showToast = false) => {
    setIsLoadingFeed(true);
    const sheetAds = await fetchSpreadsheetData();
    if (sheetAds !== null) {
      setAds(sheetAds.reverse());
      if (showToast) {
        toast.success(
          sheetAds.length > 0 
            ? "Listings feed refreshed from Google Sheets!" 
            : "Synced! Google Sheet is currently empty."
        );
      }
    } else {
      const local = localStorage.getItem("jameenx_local_ads");
      if (local) {
        try {
          setAds(JSON.parse(local));
        } catch (e) {
          setAds([]);
        }
      } else {
        setAds([]);
      }
      if (showToast) {
        toast.error("Spreadsheet sync failed. Loaded cached ads.");
      }
    }
    setIsLoadingFeed(false);
  };

  useEffect(() => {
    if (token) {
      fetchUsers();
      fetchRequirements();
    }
    loadAds();
  }, [token]);



  const handleClearAds = () => {
    if (confirm("Are you sure you want to reset all local ads?")) {
      localStorage.removeItem("jameenx_local_ads");
      loadAds();
      toast.success("Local listings database reset");
    }
  };

  const handleDirectWhatsAppInquiry = (ad: Ad) => {
    const config = getStoredConfig();
    const inquiryMsg = `*JameenX.com Ad Inquiry*\n` +
      `---------------------------------\n` +
      `*Property:* ${ad.category} in ${ad.location}\n` +
      `*Size/Rate:* ${ad.size} Sq Ft @ ₹${ad.rate}/sqft\n` +
      `*Total Price:* ₹${ad.price.toLocaleString("en-IN")}`;

    const waLink = `https://wa.me/${config.phone}?text=${encodeURIComponent(inquiryMsg)}`;
    toast.success("Opening WhatsApp chat...");
    window.open(waLink, "_blank");
  };

  const getCategoryIcon = (categoryStr: string) => {
    const lower = categoryStr.toLowerCase();
    if (lower.includes("office") || lower.includes("commercial")) {
      return <Building2 className="w-4 h-4 text-gold" />;
    } else if (lower.includes("sale") || lower.includes("sell") || lower.includes("buy")) {
      return <Home className="w-4 h-4 text-gold" />;
    } else {
      return <Key className="w-4 h-4 text-gold" />;
    }
  };

  return (
    <div className="min-h-screen bg-background w-full overflow-x-hidden selection:bg-gold/30 flex flex-col justify-between">
      <div>
        <Header />

        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4">
            
            {/* Unified Admin Console Header */}
            <div className="max-w-5xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/40 pb-6">
              <div>
                <div className="flex items-center gap-2 text-gold mb-1">
                  <ShieldAlert className="w-5 h-5 animate-pulse" />
                  <span className="text-xs font-bold tracking-wider uppercase">JameenX Console</span>
                </div>
                <h1 className="text-3xl font-display font-black text-foreground">
                  Control & Sync Dashboard
                </h1>
                <p className="text-muted-foreground text-xs mt-1">
                  Manage inventory, sync spreadsheet logs, and view database metrics.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Badge className="bg-gold/10 text-gold border border-gold/30 px-3 py-1 rounded-full text-xs font-semibold uppercase">
                  <Lock className="w-3 h-3 inline mr-1" /> {user?.email || "neha.khan@sesit.in"}
                </Badge>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    logout();
                    toast.success("Logged out successfully.");
                    navigate("/login");
                  }}
                  className="h-8 text-xs text-muted-foreground hover:text-destructive gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </Button>
              </div>
            </div>

            {/* Flat Navigation Tabs */}
            <div className="max-w-5xl mx-auto flex flex-wrap gap-2 border-b border-border/20 pb-4 mb-8">
              <button
                onClick={() => setActiveTab("spreadsheet")}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "spreadsheet"
                    ? "bg-gold text-primary-foreground shadow-md shadow-gold/10"
                    : "bg-secondary/40 text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                Spreadsheet Listings ({ads.length})
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "users"
                    ? "bg-gold text-primary-foreground shadow-md shadow-gold/10"
                    : "bg-secondary/40 text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                Registered Users ({users.length})
              </button>
              <button
                onClick={() => setActiveTab("requirements")}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "requirements"
                    ? "bg-gold text-primary-foreground shadow-md shadow-gold/10"
                    : "bg-secondary/40 text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                Tenant Requirements ({requirements.length})
              </button>
            </div>

            {/* Tab Views */}
            <div className="max-w-5xl mx-auto">
              


              {/* Tab 2: Spreadsheet Synced Ads catalog */}
              {activeTab === "spreadsheet" && (
                <div className="animate-in fade-in duration-300">
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-lg font-bold font-display text-foreground">Google Sheet Inventory Logs</h2>
                      <p className="text-muted-foreground text-xs">Direct dynamic CSV sync of submissions.</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => loadAds(true)}
                        className="border-border text-foreground hover:bg-muted text-xs h-9"
                        disabled={isLoadingFeed}
                      >
                        <RefreshCw className={`w-3 h-3 mr-1.5 ${isLoadingFeed ? "animate-spin" : ""}`} />
                        Sync
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={handleClearAds}
                        className="text-xs h-9 text-muted-foreground hover:text-destructive border border-border/40 hover:border-destructive/30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  {isLoadingFeed ? (
                    <div className="flex justify-center items-center py-20 text-muted-foreground text-xs">
                      <RefreshCw className="w-6 h-6 animate-spin text-gold mr-2" />
                      Loading listings...
                    </div>
                  ) : ads.length === 0 ? (
                    <div className="text-center py-20 border border-dashed border-border rounded-2xl text-muted-foreground text-xs">
                      No spreadsheet records found. Submit a property above to test sync.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {ads.map((ad) => (
                        <div 
                          key={ad.id} 
                          className="group bg-card rounded-2xl border border-border/60 p-5 shadow-sm hover:shadow-gold/5 hover:border-gold/30 transition-all duration-300 flex flex-col justify-between"
                        >
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <Badge className="bg-secondary text-foreground text-[10px] font-semibold py-1 px-2.5 rounded-md flex items-center gap-1.5">
                                {getCategoryIcon(ad.category)}
                                {ad.category}
                              </Badge>
                              <span className="text-[10px] text-muted-foreground">{ad.createdAt}</span>
                            </div>

                            <div>
                              <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-1.5">
                                <MapPin className="w-4 h-4 text-gold/80" />
                                {ad.location}
                              </h3>
                              <p className="text-xs text-muted-foreground mt-1">
                                Contact: {ad.contact.name} ({ad.contact.phone})
                              </p>
                            </div>

                            <div className="grid grid-cols-2 gap-3 py-3 border-t border-b border-border/40 text-xs text-muted-foreground">
                              <span>Size: <strong>{ad.size} sqft</strong></span>
                              <span>Rate: <strong>₹{ad.rate}/sqft</strong></span>
                            </div>
                          </div>

                          <div className="mt-6 pt-4 border-t border-border/40">
                            <div className="flex items-baseline justify-between mb-4">
                              <span className="text-xs text-muted-foreground">Calculated Price:</span>
                              <span className="text-lg font-bold text-gold">₹{ad.price.toLocaleString("en-IN")}</span>
                            </div>
                            <Button 
                              onClick={() => handleDirectWhatsAppInquiry(ad)}
                              className="w-full bg-primary hover:bg-gold text-primary-foreground hover:text-primary-foreground font-semibold flex items-center justify-center gap-1.5 py-4 transition-all duration-300 text-xs"
                            >
                              <PlusCircle className="w-3.5 h-3.5" />
                              Inquire on WhatsApp
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: System Users Database View */}
              {activeTab === "users" && (
                <div className="animate-in fade-in duration-300 bg-card border border-border/40 rounded-2xl p-6 shadow-md">
                  <h2 className="text-lg font-bold font-display text-foreground mb-4">Registered Users</h2>
                  {isLoadingUsers ? (
                    <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-gold" /></div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-border/40 text-muted-foreground font-semibold">
                            <th className="py-3 pr-2">User ID</th>
                            <th className="py-3">Email Address</th>
                            <th className="py-3">System Role</th>
                            <th className="py-3">Status</th>
                            <th className="py-3">Created At</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((u) => (
                            <tr key={u.id} className="border-b border-border/20 hover:bg-secondary/10 transition-colors">
                              <td className="py-3 text-foreground">#{u.id}</td>
                              <td className="py-3 text-foreground font-semibold flex items-center gap-1.5">
                                <Mail className="w-4 h-4 text-muted-foreground" />
                                {u.email}
                              </td>
                              <td className="py-3">
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                  u.role === "admin" 
                                    ? "bg-red-500/10 text-red-500 border border-red-500/25" 
                                    : "bg-gold/10 text-gold border border-gold/25"
                                }`}>
                                  {u.role}
                                </span>
                              </td>
                              <td className="py-3">
                                <span className="text-xs text-green-500 flex items-center gap-1">
                                  <UserCheck className="w-3.5 h-3.5" />
                                  Active
                                </span>
                              </td>
                              <td className="py-3 text-muted-foreground">
                                {u.created_at ? new Date(u.created_at).toLocaleDateString() : "N/A"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 4: System Tenant Requirements View */}
              {activeTab === "requirements" && (
                <div className="animate-in fade-in duration-300 bg-card border border-border/40 rounded-2xl p-6 shadow-md">
                  <h2 className="text-lg font-bold font-display text-foreground mb-4">Tenant Requirements Logs</h2>
                  {isLoadingReqs ? (
                    <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-gold" /></div>
                  ) : requirements.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground text-xs">
                      No search profiles recorded in backend database.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-border/40 text-muted-foreground font-semibold">
                            <th className="py-3">Tenant</th>
                            <th className="py-3">Intent / Types</th>
                            <th className="py-3">Budget Limits</th>
                            <th className="py-3">Preferred Locations</th>
                            <th className="py-3">Logged Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {requirements.map((r) => (
                            <tr key={r.id} className="border-b border-border/20 hover:bg-secondary/10 transition-colors">
                              <td className="py-3 text-foreground flex items-center gap-1">
                                <Mail className="w-4 h-4 text-muted-foreground" />
                                {r.user?.email || "N/A"}
                              </td>
                              <td className="py-3">
                                <span className="bg-secondary text-foreground text-[10px] px-2 py-0.5 rounded font-semibold uppercase">
                                  {r.intent} · {r.property_types}
                                </span>
                              </td>
                              <td className="py-3 font-bold text-foreground">
                                {parseFloat(r.budget_min).toLocaleString()} - {parseFloat(r.budget_max).toLocaleString()}
                              </td>
                              <td className="py-3 text-muted-foreground">{r.preferred_locations}</td>
                              <td className="py-3 text-muted-foreground">
                                {new Date(r.created_at).toLocaleDateString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
