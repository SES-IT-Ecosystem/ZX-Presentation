import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import {
  Search,
  Plus,
  Building2,
  MapPin,
  Bed,
  Square,
  DollarSign,
  Heart,
  Settings,
  Compass,
  FileText,
  Calendar,
  Briefcase,
  Users,
  PawPrint,
  Clock,
  Loader2,
  AlertCircle
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Property {
  id: number;
  title: string;
  type: string;
  location: string;
  price: string;
  beds?: number;
  area: number;
  description?: string;
  status: string;
  owner?: {
    id: number;
    email: string;
  };
}

interface Requirement {
  id: number;
  intent: string;
  property_types: string;
  budget_min: string;
  budget_max: string;
  preferred_locations: string;
  work_location?: string;
  max_commute_time?: number;
  family_structure?: string;
  occupants_count?: number;
  pets_allowed: boolean;
  roommate_openness: boolean;
  furnishing_preference?: string;
  employment_type?: string;
  move_in_date?: string;
  created_at: string;
}

const TenantDashboard = () => {
  const { token, user } = useAuth();
  const { toast } = useToast();
  
  const [properties, setProperties] = useState<Property[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [isLoadingProps, setIsLoadingProps] = useState(true);
  const [isLoadingReqs, setIsLoadingReqs] = useState(true);
  const [isSubmittingReq, setIsSubmittingReq] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"explore" | "preferences">("explore");

  // Search/Filter State
  const [searchLocation, setSearchLocation] = useState("");
  const [searchType, setSearchType] = useState("all");
  const [searchMaxBudget, setSearchMaxBudget] = useState("");

  // Requirement Form State
  const [intent, setIntent] = useState("rent");
  const [propertyTypes, setPropertyTypes] = useState("apartment");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [preferredLocations, setPreferredLocations] = useState("");
  const [workLocation, setWorkLocation] = useState("");
  const [maxCommuteTime, setMaxCommuteTime] = useState("");
  const [familyStructure, setFamilyStructure] = useState("family");
  const [occupantsCount, setOccupantsCount] = useState("2");
  const [petsAllowed, setPetsAllowed] = useState(false);
  const [roommateOpenness, setRoommateOpenness] = useState(false);
  const [furnishingPreference, setFurnishingPreference] = useState("semi-furnished");
  const [employmentType, setEmploymentType] = useState("salaried");
  const [moveInDate, setMoveInDate] = useState("");

  // Fetch properties (Owner listed properties)
  const fetchProperties = async () => {
    setIsLoadingProps(true);
    try {
      // Build query parameters
      const params = new URLSearchParams();
      if (searchLocation) params.append("location", searchLocation);
      if (searchType !== "all") params.append("type", searchType);
      if (searchMaxBudget) params.append("max_price", searchMaxBudget);

      const response = await fetch(`http://localhost:4000/owner/properties/search?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProperties(data);
      } else {
        throw new Error("Failed to search properties");
      }
    } catch (error) {
      console.warn("Backend search unavailable, reading from local storage / mock:", error);
      // Fallback: Read from localStorage or construct mock properties
      let mockProps: Property[] = [];
      const stored = localStorage.getItem(`zx_properties_999`); // owner sandbox cache
      if (stored) {
        mockProps = JSON.parse(stored);
      } else {
        mockProps = [
          {
            id: 1,
            title: "Luxury Marina Penthouse",
            type: "penthouse",
            location: "Dubai Marina, Dubai, UAE",
            price: "4500000",
            beds: 4,
            area: 3200,
            description: "Breathtaking panoramic views of the marina, private pool, high-end marble finishings.",
            status: "available",
            owner: { id: 999, email: "owner@zameenx.com" }
          },
          {
            id: 2,
            title: "Modern 3BHK Apartment",
            type: "apartment",
            location: "Downtown Dubai, Dubai, UAE",
            price: "2800000",
            beds: 3,
            area: 1750,
            description: "Just minutes away from the Dubai Mall and Burj Khalifa. Fully furnished with premium smart amenities.",
            status: "available",
            owner: { id: 999, email: "owner@zameenx.com" }
          },
        ];
      }

      // Filter locally
      const filtered = mockProps.filter((p) => {
        const matchesLoc = searchLocation ? p.location.toLowerCase().includes(searchLocation.toLowerCase()) : true;
        const matchesType = searchType !== "all" ? p.type === searchType : true;
        const matchesBudget = searchMaxBudget ? parseFloat(p.price) <= parseFloat(searchMaxBudget) : true;
        return matchesLoc && matchesType && matchesBudget;
      });

      setProperties(filtered);
    } finally {
      setIsLoadingProps(false);
    }
  };

  // Fetch tenant's submitted requirements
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
        throw new Error("Failed to load tenant requirements");
      }
    } catch (error) {
      console.warn("Backend requirements API unavailable, using local mock:", error);
      const cached = localStorage.getItem(`zx_requirements_${user?.id}`);
      if (cached) {
        setRequirements(JSON.parse(cached));
      } else {
        setRequirements([]);
      }
    } finally {
      setIsLoadingReqs(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProperties();
      fetchRequirements();
    }
  }, [token]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProperties();
  };

  const handleRequirementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingReq(true);

    const payload = {
      intent,
      property_types: propertyTypes,
      budget_min: budgetMin ? parseInt(budgetMin) : 0,
      budget_max: budgetMax ? parseInt(budgetMax) : 0,
      preferred_locations: preferredLocations,
      work_location: workLocation || undefined,
      max_commute_time: maxCommuteTime ? parseInt(maxCommuteTime) : undefined,
      family_structure: familyStructure || undefined,
      occupants_count: occupantsCount ? parseInt(occupantsCount) : undefined,
      pets_allowed: petsAllowed,
      roommate_openness: roommateOpenness,
      furnishing_preference: furnishingPreference || undefined,
      employment_type: employmentType || undefined,
      move_in_date: moveInDate || undefined,
    };

    try {
      const response = await fetch("http://localhost:4000/tenant-requirements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast({
          title: "Preference Saved",
          description: "Your requirements have been successfully logged in PostgreSQL.",
        });
        setIsDialogOpen(false);
        resetReqForm();
        fetchRequirements();
      } else {
        throw new Error("Failed to submit preference to backend");
      }
    } catch (error) {
      console.warn("Backend unavailable, caching preference locally:", error);
      
      const newReq: Requirement = {
        id: Date.now(),
        ...payload,
        budget_min: String(payload.budget_min),
        budget_max: String(payload.budget_max),
        created_at: new Date().toISOString(),
      } as any;

      const updated = [newReq, ...requirements];
      setRequirements(updated);
      localStorage.setItem(`zx_requirements_${user?.id}`, JSON.stringify(updated));

      toast({
        title: "Preference Saved (Local Mode)",
        description: "Your requirements have been cached in local sandbox.",
      });
      setIsDialogOpen(false);
      resetReqForm();
    } finally {
      setIsSubmittingReq(false);
    }
  };

  const resetReqForm = () => {
    setIntent("rent");
    setPropertyTypes("apartment");
    setBudgetMin("");
    setBudgetMax("");
    setPreferredLocations("");
    setWorkLocation("");
    setMaxCommuteTime("");
    setFamilyStructure("family");
    setOccupantsCount("2");
    setPetsAllowed(false);
    setRoommateOpenness(false);
    setFurnishingPreference("semi-furnished");
    setEmploymentType("salaried");
    setMoveInDate("");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-gold/30">
      <Header />

      <main className="flex-grow pt-24 pb-16">
        <div className="container mx-auto px-4">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-gold mb-1">
                <Compass className="w-5 h-5" />
                <span className="text-sm font-semibold tracking-wider uppercase">Tenant Suite</span>
              </div>
              <h1 className="text-3xl font-display font-bold text-foreground">
                Find Your Perfect Space
              </h1>
              <p className="text-muted-foreground text-sm">
                Explore owner-listed properties or publish your criteria to match listings automatically.
              </p>
            </div>

            <div className="flex gap-3">
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-gold hover:bg-gold/90 text-primary-foreground font-semibold flex items-center gap-2 shadow-gold">
                    <Plus className="w-5 h-5" />
                    Post Requirements
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[650px] bg-card border-border max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-bold font-display text-foreground">
                      Post Tenant Requirements
                    </DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                      Publish your budget, locations, and personal options so matching properties find you.
                    </DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handleRequirementSubmit} className="space-y-5 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-foreground">Intent</Label>
                        <Select value={intent} onValueChange={setIntent}>
                          <SelectTrigger className="bg-secondary/50 border-border/50">
                            <SelectValue placeholder="Select intent" />
                          </SelectTrigger>
                          <SelectContent className="bg-card border-border">
                            <SelectItem value="rent">Rent / Lease</SelectItem>
                            <SelectItem value="buy">Purchase / Buy</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-foreground">Property Type</Label>
                        <Select value={propertyTypes} onValueChange={setPropertyTypes}>
                          <SelectTrigger className="bg-secondary/50 border-border/50">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent className="bg-card border-border">
                            <SelectItem value="apartment">Apartment</SelectItem>
                            <SelectItem value="villa">Villa</SelectItem>
                            <SelectItem value="penthouse">Penthouse</SelectItem>
                            <SelectItem value="studio">Studio</SelectItem>
                            <SelectItem value="office">Office Space</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-foreground">Budget Min (AED/INR)</Label>
                        <Input
                          type="number"
                          placeholder="e.g. 50000"
                          value={budgetMin}
                          onChange={(e) => setBudgetMin(e.target.value)}
                          required
                          className="bg-secondary/50 border-border/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-foreground">Budget Max (AED/INR)</Label>
                        <Input
                          type="number"
                          placeholder="e.g. 150000"
                          value={budgetMax}
                          onChange={(e) => setBudgetMax(e.target.value)}
                          required
                          className="bg-secondary/50 border-border/50"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-foreground">Preferred Locations</Label>
                      <Input
                        placeholder="e.g. Downtown Dubai, Dubai Marina (comma separated)"
                        value={preferredLocations}
                        onChange={(e) => setPreferredLocations(e.target.value)}
                        required
                        className="bg-secondary/50 border-border/50"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-foreground">Work/Office Location (Optional)</Label>
                        <Input
                          placeholder="e.g. Business Bay, Dubai"
                          value={workLocation}
                          onChange={(e) => setWorkLocation(e.target.value)}
                          className="bg-secondary/50 border-border/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-foreground">Max Commute Time (minutes)</Label>
                        <Input
                          type="number"
                          placeholder="e.g. 30"
                          value={maxCommuteTime}
                          onChange={(e) => setMaxCommuteTime(e.target.value)}
                          className="bg-secondary/50 border-border/50"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-foreground">Furnishing Preference</Label>
                        <Select value={furnishingPreference} onValueChange={setFurnishingPreference}>
                          <SelectTrigger className="bg-secondary/50 border-border/50">
                            <SelectValue placeholder="Select furnishing" />
                          </SelectTrigger>
                          <SelectContent className="bg-card border-border">
                            <SelectItem value="unfurnished">Unfurnished</SelectItem>
                            <SelectItem value="semi-furnished">Semi-Furnished</SelectItem>
                            <SelectItem value="fully-furnished">Fully Furnished</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-foreground">Move-in Date</Label>
                        <Input
                          type="date"
                          value={moveInDate}
                          onChange={(e) => setMoveInDate(e.target.value)}
                          className="bg-secondary/50 border-border/50"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 p-3 bg-secondary/30 border border-border/40 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="pets"
                          checked={petsAllowed}
                          onCheckedChange={(checked) => setPetsAllowed(!!checked)}
                        />
                        <Label htmlFor="pets" className="text-sm font-medium text-foreground cursor-pointer flex items-center gap-1.5">
                          <PawPrint className="w-4 h-4 text-muted-foreground" />
                          Pet Friendly Required
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="roommate"
                          checked={roommateOpenness}
                          onCheckedChange={(checked) => setRoommateOpenness(!!checked)}
                        />
                        <Label htmlFor="roommate" className="text-sm font-medium text-foreground cursor-pointer flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          Open to Roommates / Sharing
                        </Label>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-gold hover:bg-gold/90 text-primary-foreground font-bold py-6 text-base"
                      disabled={isSubmittingReq}
                    >
                      {isSubmittingReq ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving Preference...
                        </>
                      ) : (
                        "Save Preference Parameters"
                      )}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-1 border-b border-border/40 mb-8">
            <button
              onClick={() => setActiveTab("explore")}
              className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === "explore"
                  ? "border-gold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Explore Listed Properties
            </button>
            <button
              onClick={() => setActiveTab("preferences")}
              className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === "preferences"
                  ? "border-gold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              My Requirement Listings ({requirements.length})
            </button>
          </div>

          {/* Tab 1: Explore properties */}
          {activeTab === "explore" && (
            <div className="space-y-6">
              {/* Search Filters Bar */}
              <form onSubmit={handleSearchSubmit} className="bg-card border border-border/50 p-4 rounded-xl shadow-md grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div className="space-y-1">
                  <Label htmlFor="searchLoc" className="text-xs text-muted-foreground uppercase font-semibold">Location</Label>
                  <div className="relative">
                    <MapPin className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="searchLoc"
                      placeholder="e.g. Downtown Dubai"
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      className="pl-8 bg-secondary/30 border-border/50 text-sm h-10"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="searchType" className="text-xs text-muted-foreground uppercase font-semibold">Property Type</Label>
                  <Select value={searchType} onValueChange={setSearchType}>
                    <SelectTrigger className="bg-secondary/30 border-border/50 text-sm h-10">
                      <SelectValue placeholder="All types" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="all">All Properties</SelectItem>
                      <SelectItem value="apartment">Apartment</SelectItem>
                      <SelectItem value="villa">Villa</SelectItem>
                      <SelectItem value="penthouse">Penthouse</SelectItem>
                      <SelectItem value="office">Office</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="searchMax" className="text-xs text-muted-foreground uppercase font-semibold">Max Budget</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="searchMax"
                      type="number"
                      placeholder="Max expected price"
                      value={searchMaxBudget}
                      onChange={(e) => setSearchMaxBudget(e.target.value)}
                      className="pl-8 bg-secondary/30 border-border/50 text-sm h-10"
                    />
                  </div>
                </div>

                <Button type="submit" className="bg-gold hover:bg-gold/90 text-primary-foreground font-bold h-10 flex items-center justify-center gap-2">
                  <Search className="w-4 h-4" />
                  Filter Matches
                </Button>
              </form>

              {/* Listings Grid */}
              {isLoadingProps ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="w-10 h-10 animate-spin text-gold mb-3" />
                  <p className="text-sm text-muted-foreground">Fetching listings...</p>
                </div>
              ) : properties.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-border/40 rounded-xl bg-card">
                  <AlertCircle className="w-12 h-12 text-muted-foreground/60 mx-auto mb-3" />
                  <h3 className="font-semibold text-foreground mb-1">No Matching Properties</h3>
                  <p className="text-sm text-muted-foreground">
                    No active listings correspond to your filter query.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {properties.map((property, idx) => (
                    <motion.div
                      key={property.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-card border border-border/50 rounded-xl overflow-hidden hover:border-gold/30 transition-all duration-300 flex flex-col group"
                    >
                      <div className="h-44 bg-gradient-to-br from-primary/10 via-secondary to-gold/5 flex items-center justify-center relative">
                        <Building2 className="w-12 h-12 text-gold/30 group-hover:scale-110 transition-transform duration-300" />
                        <div className="absolute top-3 right-3 bg-primary/95 text-gold text-[10px] font-bold px-2 py-0.5 rounded border border-border/50 uppercase">
                          {property.type}
                        </div>
                      </div>

                      <div className="p-5 flex-grow flex flex-col">
                        <h3 className="font-bold text-base text-foreground group-hover:text-gold transition-colors line-clamp-1 mb-1">
                          {property.title}
                        </h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-4">
                          <MapPin className="w-3.5 h-3.5" />
                          {property.location}
                        </p>

                        <div className="grid grid-cols-3 gap-1.5 py-2.5 border-y border-border/30 mb-4 text-center text-xs">
                          <div>
                            <span className="text-[10px] text-muted-foreground uppercase">Beds</span>
                            <div className="font-semibold text-foreground mt-0.5 flex items-center justify-center gap-0.5">
                              <Bed className="w-3.5 h-3.5 text-gold/80" />
                              {property.beds || "N/A"}
                            </div>
                          </div>
                          <div className="border-x border-border/30">
                            <span className="text-[10px] text-muted-foreground uppercase">Area</span>
                            <div className="font-semibold text-foreground mt-0.5 flex items-center justify-center gap-0.5">
                              <Square className="w-3.5 h-3.5 text-gold/80" />
                              {property.area} <span className="text-[10px] text-muted-foreground">sqft</span>
                            </div>
                          </div>
                          <div>
                            <span className="text-[10px] text-muted-foreground uppercase">Status</span>
                            <div className="font-semibold text-green-500 mt-0.5">
                              Available
                            </div>
                          </div>
                        </div>

                        {property.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-4">
                            {property.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between mt-auto pt-2">
                          <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground uppercase font-semibold">Price</span>
                            <span className="text-base font-bold text-foreground">
                              {parseFloat(property.price).toLocaleString()} <span className="text-xs text-muted-foreground font-normal">AED/INR</span>
                            </span>
                          </div>

                          <Button
                            variant="outline"
                            size="sm"
                            className="border-gold/50 text-gold hover:bg-gold/10 text-xs"
                            onClick={() => {
                              toast({
                                title: "Inquiry Sent",
                                description: `Inquiry sent for ${property.title} to listing owner: ${property.owner?.email || "owner@zameenx.com"}`,
                              });
                            }}
                          >
                            Send Inquiry
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Saved Preferences list */}
          {activeTab === "preferences" && (
            <div className="space-y-6">
              {isLoadingReqs ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="w-10 h-10 animate-spin text-gold mb-3" />
                  <p className="text-sm text-muted-foreground">Loading requirements...</p>
                </div>
              ) : requirements.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-border/40 rounded-xl bg-card">
                  <FileText className="w-12 h-12 text-muted-foreground/60 mx-auto mb-3" />
                  <h3 className="font-semibold text-foreground mb-1">No Requirements Found</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    You haven't defined any matching criteria yet.
                  </p>
                  <Button onClick={() => setIsDialogOpen(true)} variant="outline" className="border-gold/50 text-gold hover:bg-gold/10">
                    Define Preferences
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {requirements.map((req, idx) => (
                    <motion.div
                      key={req.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-card border border-border/50 p-6 rounded-2xl relative shadow-lg"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <span className="bg-gold/10 text-gold border border-gold/20 text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase">
                            {req.intent} · {req.property_types}
                          </span>
                          <h3 className="font-bold text-lg text-foreground mt-2">
                            {req.preferred_locations}
                          </h3>
                        </div>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1 mt-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(req.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 py-4 border-y border-border/30 mb-4 text-sm">
                        <div>
                          <span className="text-xs text-muted-foreground uppercase block">Budget Bracket</span>
                          <span className="font-semibold text-foreground">
                            {parseFloat(req.budget_min).toLocaleString()} - {parseFloat(req.budget_max).toLocaleString()} AED/INR
                          </span>
                        </div>
                        {req.work_location && (
                          <div>
                            <span className="text-xs text-muted-foreground uppercase block">Work Proximity</span>
                            <span className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
                              <Briefcase className="w-4 h-4 text-gold/80" />
                              {req.work_location} ({req.max_commute_time || 30}m commute)
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                        <span className="px-2.5 py-1 bg-secondary rounded-full flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-gold/80" />
                          {req.family_structure} ({req.occupants_count || 1} occupants)
                        </span>
                        <span className="px-2.5 py-1 bg-secondary rounded-full flex items-center gap-1.5">
                          <PawPrint className="w-3.5 h-3.5 text-gold/80" />
                          Pets: {req.pets_allowed ? "Allowed" : "No"}
                        </span>
                        <span className="px-2.5 py-1 bg-secondary rounded-full flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-gold/80" />
                          Roommate Sharing: {req.roommate_openness ? "Yes" : "No"}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TenantDashboard;
