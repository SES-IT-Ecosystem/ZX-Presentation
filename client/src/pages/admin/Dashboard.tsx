import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import {
  Users,
  Building2,
  FileText,
  ShieldAlert,
  Loader2,
  Trash2,
  Mail,
  UserCheck,
  MapPin,
  DollarSign,
  Briefcase,
  AlertCircle
} from "lucide-react";

interface DBUser {
  id: number;
  email: string;
  role: string;
  is_active?: boolean;
  created_at?: string;
}

interface Property {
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

const AdminDashboard = () => {
  const { token } = useAuth();
  const { toast } = useToast();

  const [users, setUsers] = useState<DBUser[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [requirements, setRequirements] = useState<TenantRequirement[]>([]);

  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isLoadingProps, setIsLoadingProps] = useState(true);
  const [isLoadingReqs, setIsLoadingReqs] = useState(true);
  const [activeTab, setActiveTab] = useState<"users" | "properties" | "requirements">("users");

  const fetchUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const response = await fetch("http://localhost:4000/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      } else {
        throw new Error("Failed to load users");
      }
    } catch (error) {
      console.warn("Backend users unavailable, loading simulated data:", error);
      setUsers([
        { id: 1, email: "admin@zameenx.com", role: "admin", is_active: true, created_at: new Date().toISOString() },
        { id: 2, email: "owner@zameenx.com", role: "owner", is_active: true, created_at: new Date().toISOString() },
        { id: 3, email: "tenant@zameenx.com", role: "tenant", is_active: true, created_at: new Date().toISOString() },
      ]);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const fetchProperties = async () => {
    setIsLoadingProps(true);
    try {
      const response = await fetch("http://localhost:4000/owner/properties", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setProperties(data);
      } else {
        throw new Error("Failed to load properties");
      }
    } catch (error) {
      console.warn("Backend properties unavailable, loading simulated data:", error);
      setProperties([
        {
          id: 1,
          title: "Luxury Marina Penthouse",
          type: "penthouse",
          location: "Dubai Marina, Dubai, UAE",
          price: "4500000",
          status: "available",
          owner: { id: 2, email: "owner@zameenx.com" },
        },
        {
          id: 2,
          title: "Modern 3BHK Apartment",
          type: "apartment",
          location: "Downtown Dubai, Dubai, UAE",
          price: "2800000",
          status: "available",
          owner: { id: 2, email: "owner@zameenx.com" },
        },
      ]);
    } finally {
      setIsLoadingProps(false);
    }
  };

  const fetchRequirements = async () => {
    setIsLoadingReqs(true);
    try {
      const response = await fetch("http://localhost:4000/tenant-requirements", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setRequirements(data);
      } else {
        throw new Error("Failed to load requirements");
      }
    } catch (error) {
      console.warn("Backend requirements unavailable, loading simulated data:", error);
      setRequirements([
        {
          id: 1,
          intent: "rent",
          property_types: "apartment",
          budget_min: "5000",
          budget_max: "12000",
          preferred_locations: "Dubai Marina, Downtown Dubai",
          user: { id: 3, email: "tenant@zameenx.com" },
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoadingReqs(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchUsers();
      fetchProperties();
      fetchRequirements();
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-gold/30">
      <Header />

      <main className="flex-grow pt-24 pb-16">
        <div className="container mx-auto px-4">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-red-500 mb-1">
                <ShieldAlert className="w-5 h-5" />
                <span className="text-sm font-semibold tracking-wider uppercase">System administration</span>
              </div>
              <h1 className="text-3xl font-display font-bold text-foreground">
                ZameenX Admin Console
              </h1>
              <p className="text-muted-foreground text-sm">
                Real-time monitoring and database management of users, listings, and tenant queries.
              </p>
            </div>
          </div>

          {/* KPI Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-card border border-border/50 p-6 rounded-2xl flex items-center gap-4 hover:border-gold/30 transition-all">
              <div className="p-3 bg-secondary rounded-xl text-blue-500">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase">Registered Users</p>
                <h3 className="text-2xl font-bold font-display mt-0.5">{users.length}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Owners, Tenants & Admins</p>
              </div>
            </div>

            <div className="bg-card border border-border/50 p-6 rounded-2xl flex items-center gap-4 hover:border-gold/30 transition-all">
              <div className="p-3 bg-secondary rounded-xl text-gold">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase">Total Listings</p>
                <h3 className="text-2xl font-bold font-display mt-0.5">{properties.length}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Active owner listings</p>
              </div>
            </div>

            <div className="bg-card border border-border/50 p-6 rounded-2xl flex items-center gap-4 hover:border-gold/30 transition-all">
              <div className="p-3 bg-secondary rounded-xl text-green-500">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase">Tenant Requirements</p>
                <h3 className="text-2xl font-bold font-display mt-0.5">{requirements.length}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Logged search profiles</p>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-1 border-b border-border/40 mb-6">
            <button
              onClick={() => setActiveTab("users")}
              className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === "users"
                  ? "border-gold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Users database ({users.length})
            </button>
            <button
              onClick={() => setActiveTab("properties")}
              className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === "properties"
                  ? "border-gold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Properties database ({properties.length})
            </button>
            <button
              onClick={() => setActiveTab("requirements")}
              className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === "requirements"
                  ? "border-gold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Tenant Requirements ({requirements.length})
            </button>
          </div>

          {/* Tab Content */}
          <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
            {activeTab === "users" && (
              <div>
                <h2 className="text-lg font-bold font-display text-foreground mb-4">Users Database</h2>
                {isLoadingUsers ? (
                  <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-gold" /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-border/40 text-muted-foreground">
                          <th className="py-3 font-semibold">User ID</th>
                          <th className="py-3 font-semibold">Email</th>
                          <th className="py-3 font-semibold">Role</th>
                          <th className="py-3 font-semibold">Status</th>
                          <th className="py-3 font-semibold">Created At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id} className="border-b border-border/30 hover:bg-secondary/10 transition-colors">
                            <td className="py-3 font-medium text-foreground">#{u.id}</td>
                            <td className="py-3 text-foreground flex items-center gap-1.5">
                              <Mail className="w-4 h-4 text-muted-foreground" />
                              {u.email}
                            </td>
                            <td className="py-3">
                              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                                u.role === "admin" ? "bg-red-500/10 text-red-500 border border-red-500/20" :
                                u.role === "owner" ? "bg-gold/10 text-gold border border-gold/20" :
                                "bg-green-500/10 text-green-500 border border-green-500/20"
                              }`}>
                                {u.role}
                              </span>
                            </td>
                            <td className="py-3">
                              <span className="text-xs text-green-500 flex items-center gap-1">
                                <UserCheck className="w-3.5 h-3.5" />
                                {u.is_active !== false ? "Active" : "Suspended"}
                              </span>
                            </td>
                            <td className="py-3 text-muted-foreground text-xs">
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

            {activeTab === "properties" && (
              <div>
                <h2 className="text-lg font-bold font-display text-foreground mb-4">Properties Database</h2>
                {isLoadingProps ? (
                  <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-gold" /></div>
                ) : properties.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">No property listings found in database.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-border/40 text-muted-foreground">
                          <th className="py-3 font-semibold">Title</th>
                          <th className="py-3 font-semibold">Owner</th>
                          <th className="py-3 font-semibold">Type</th>
                          <th className="py-3 font-semibold">Location</th>
                          <th className="py-3 font-semibold">Price</th>
                          <th className="py-3 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {properties.map((p) => (
                          <tr key={p.id} className="border-b border-border/30 hover:bg-secondary/10 transition-colors">
                            <td className="py-3 font-semibold text-foreground">{p.title}</td>
                            <td className="py-3 text-xs text-muted-foreground">{p.owner?.email || "N/A"}</td>
                            <td className="py-3 text-xs uppercase text-gold font-semibold">{p.type}</td>
                            <td className="py-3 text-foreground text-xs flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                              {p.location}
                            </td>
                            <td className="py-3 font-bold text-foreground">
                              {parseFloat(p.price).toLocaleString()} <span className="text-[10px] text-muted-foreground font-normal">AED/INR</span>
                            </td>
                            <td className="py-3">
                              <span className="text-xs text-green-500 uppercase font-semibold">{p.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "requirements" && (
              <div>
                <h2 className="text-lg font-bold font-display text-foreground mb-4">Tenant Requirements</h2>
                {isLoadingReqs ? (
                  <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-gold" /></div>
                ) : requirements.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">No tenant requirement parameters found.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-border/40 text-muted-foreground">
                          <th className="py-3 font-semibold">Tenant Email</th>
                          <th className="py-3 font-semibold">Intent/Type</th>
                          <th className="py-3 font-semibold">Budget (Range)</th>
                          <th className="py-3 font-semibold">Locations</th>
                          <th className="py-3 font-semibold">Created At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {requirements.map((r) => (
                          <tr key={r.id} className="border-b border-border/30 hover:bg-secondary/10 transition-colors">
                            <td className="py-3 text-foreground font-medium flex items-center gap-1">
                              <Mail className="w-4 h-4 text-muted-foreground" />
                              {r.user?.email || "N/A"}
                            </td>
                            <td className="py-3">
                              <span className="bg-secondary text-foreground text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                                {r.intent} · {r.property_types}
                              </span>
                            </td>
                            <td className="py-3 font-bold text-foreground">
                              {parseFloat(r.budget_min).toLocaleString()} - {parseFloat(r.budget_max).toLocaleString()} AED/INR
                            </td>
                            <td className="py-3 text-xs text-muted-foreground">{r.preferred_locations}</td>
                            <td className="py-3 text-xs text-muted-foreground">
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

      <Footer />
    </div>
  );
};

export default AdminDashboard;
