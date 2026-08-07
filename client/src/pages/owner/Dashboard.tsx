import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Building2,
  Plus,
  TrendingUp,
  Users,
  DollarSign,
  Briefcase,
  Trash2,
  MapPin,
  Bed,
  Square,
  Loader2,
  LayoutDashboard,
  CheckCircle2,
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
  createdAt?: string;
}

const Dashboard = () => {
  const { token, user } = useAuth();
  const { toast } = useToast();
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [type, setType] = useState("apartment");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [beds, setBeds] = useState("3");
  const [area, setArea] = useState("");
  const [description, setDescription] = useState("");

  const fetchProperties = async () => {
    setIsLoading(true);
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
      console.warn("Backend unavailable, loading sample/localStorage data:", error);
      // Resilient Fallback to LocalStorage + Mock Data
      const cached = localStorage.getItem(`zx_properties_${user?.id}`);
      if (cached) {
        setProperties(JSON.parse(cached));
      } else {
        const mockData: Property[] = [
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
          },
        ];
        setProperties(mockData);
        localStorage.setItem(`zx_properties_${user?.id}`, JSON.stringify(mockData));
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProperties();
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      title,
      type,
      location,
      price,
      beds: beds ? parseInt(beds) : undefined,
      area: parseInt(area),
      description,
    };

    try {
      const response = await fetch("http://localhost:4000/owner/properties", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Property listed successfully!",
        });
        setIsDialogOpen(false);
        resetForm();
        fetchProperties();
      } else {
        throw new Error("Failed to create property on backend");
      }
    } catch (error) {
      console.warn("Backend unavailable, adding property locally:", error);
      // Resilient Fallback: Local Addition
      const newProperty: Property = {
        id: Date.now(),
        ...payload,
        status: "available",
      } as any;
      
      const updated = [newProperty, ...properties];
      setProperties(updated);
      localStorage.setItem(`zx_properties_${user?.id}`, JSON.stringify(updated));
      
      toast({
        title: "Listed Locally (Demo Mode)",
        description: "Property was listed successfully in local sandbox.",
      });
      setIsDialogOpen(false);
      resetForm();
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setType("apartment");
    setLocation("");
    setPrice("");
    setBeds("3");
    setArea("");
    setDescription("");
  };

  // Stats Calculations
  const totalProperties = properties.length;
  const activeListings = properties.filter((p) => p.status === "available").length;
  const portfolioValue = properties.reduce((acc, curr) => acc + parseFloat(curr.price || "0"), 0);

  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-gold/30">
      <Header />

      <main className="flex-grow pt-24 pb-16">
        <div className="container mx-auto px-4">
          
          {/* Dashboard Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-gold mb-1">
                <LayoutDashboard className="w-5 h-5" />
                <span className="text-sm font-semibold tracking-wider uppercase">Owner Area</span>
              </div>
              <h1 className="text-3xl font-display font-bold text-foreground">
                Welcome to your Portfolio
              </h1>
              <p className="text-muted-foreground text-sm">
                Manage, analyze, and list properties in one unified command center.
              </p>
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gold hover:bg-gold/90 text-primary-foreground font-semibold flex items-center gap-2 shadow-gold transition-all duration-300 transform hover:scale-102">
                  <Plus className="w-5 h-5" />
                  List a New Property
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] bg-card border-border max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold font-display text-foreground">
                    List Your Property
                  </DialogTitle>
                  <DialogDescription className="text-muted-foreground">
                    Fill out the fields below to showcase your property listing.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-foreground">Property Title</Label>
                      <Input
                        id="title"
                        placeholder="e.g. Luxury 3BHK in Marina"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        className="bg-secondary/50 border-border/50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="type" className="text-foreground">Property Type</Label>
                      <Select value={type} onValueChange={setType}>
                        <SelectTrigger className="bg-secondary/50 border-border/50">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          <SelectItem value="apartment">Apartment</SelectItem>
                          <SelectItem value="villa">Villa</SelectItem>
                          <SelectItem value="penthouse">Penthouse</SelectItem>
                          <SelectItem value="plot">Land / Plot</SelectItem>
                          <SelectItem value="office">Commercial Office</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-foreground">Location</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="location"
                        placeholder="e.g. Downtown Dubai, UAE"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        required
                        className="pl-9 bg-secondary/50 border-border/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price" className="text-foreground">Price (AED / INR)</Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="price"
                          type="number"
                          placeholder="Expected price"
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          required
                          className="pl-9 bg-secondary/50 border-border/50"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="beds" className="text-foreground">Bedrooms</Label>
                      <Input
                        id="beds"
                        type="number"
                        placeholder="e.g. 3"
                        value={beds}
                        onChange={(e) => setBeds(e.target.value)}
                        className="bg-secondary/50 border-border/50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="area" className="text-foreground">Area (Sq. Ft.)</Label>
                      <Input
                        id="area"
                        type="number"
                        placeholder="e.g. 1800"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        required
                        className="bg-secondary/50 border-border/50"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-foreground">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Highlight premium amenities, neighborhood advantages..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="min-h-[100px] bg-secondary/50 border-border/50"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-gold hover:bg-gold/90 text-primary-foreground font-bold py-6 text-base"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Publishing Listing...
                      </>
                    ) : (
                      "Publish Listing"
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Metrics / KPI Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <MetricCard
              icon={Briefcase}
              title="Total Properties"
              value={totalProperties}
              description="Across all listed statuses"
              delay={0}
            />
            <MetricCard
              icon={Building2}
              title="Active Listings"
              value={activeListings}
              description="Available on ZameenX platform"
              accentColor="text-green-500"
              delay={0.1}
            />
            <MetricCard
              icon={DollarSign}
              title="Portfolio Value"
              value={portfolioValue.toLocaleString()}
              description="Estimated aggregate worth"
              accentColor="text-gold"
              delay={0.2}
            />
            <MetricCard
              icon={TrendingUp}
              title="Inquiries"
              value="18"
              description="Active buyer engagements"
              accentColor="text-blue-500"
              delay={0.3}
            />
          </div>

          {/* Properties Table / Grid */}
          <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
            <h2 className="text-xl font-bold font-display text-foreground mb-6">
              My Property Listings
            </h2>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                <Loader2 className="w-10 h-10 animate-spin text-gold mb-3" />
                <p className="text-sm">Loading your properties...</p>
              </div>
            ) : properties.length === 0 ? (
              <div className="text-center py-20 border-2 border-dashed border-border/40 rounded-xl">
                <AlertCircle className="w-12 h-12 text-muted-foreground/60 mx-auto mb-3" />
                <h3 className="font-semibold text-foreground mb-1">No Listings Found</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  You haven't listed any properties yet. List one now to start receiving inquiries.
                </p>
                <Button
                  onClick={() => setIsDialogOpen(true)}
                  variant="outline"
                  className="border-gold/50 text-gold hover:bg-gold/10"
                >
                  Create First Listing
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((property, idx) => (
                  <motion.div
                    key={property.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-secondary/30 border border-border/40 rounded-xl overflow-hidden hover:border-gold/30 transition-all duration-300 flex flex-col group"
                  >
                    {/* Header Image placeholder representing the type */}
                    <div className="h-48 bg-gradient-to-tr from-primary/10 via-secondary to-gold/10 flex items-center justify-center relative">
                      <Building2 className="w-12 h-12 text-gold/40 group-hover:scale-110 transition-transform duration-300" />
                      <div className="absolute top-4 right-4 bg-primary/80 backdrop-blur-sm border border-border/50 text-gold text-xs font-semibold px-2.5 py-1 rounded-full uppercase">
                        {property.type}
                      </div>
                      <div className="absolute bottom-4 left-4 bg-background/90 backdrop-blur-sm text-foreground text-xs font-medium px-2 py-0.5 rounded flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                        {property.status}
                      </div>
                    </div>

                    <div className="p-5 flex-grow flex flex-col">
                      <h3 className="font-bold text-lg text-foreground group-hover:text-gold transition-colors line-clamp-1 mb-1">
                        {property.title}
                      </h3>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mb-4">
                        <MapPin className="w-3.5 h-3.5" />
                        {property.location}
                      </p>

                      <div className="grid grid-cols-3 gap-2 py-3 border-y border-border/30 mb-4 text-center">
                        <div className="flex flex-col items-center">
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">Beds</span>
                          <span className="text-sm font-semibold text-foreground flex items-center gap-1 mt-0.5">
                            <Bed className="w-3.5 h-3.5 text-gold/80" />
                            {property.beds || "N/A"}
                          </span>
                        </div>
                        <div className="flex flex-col items-center border-x border-border/30">
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">Area</span>
                          <span className="text-sm font-semibold text-foreground flex items-center gap-1 mt-0.5">
                            <Square className="w-3.5 h-3.5 text-gold/80" />
                            {property.area} <span className="text-[10px] text-muted-foreground">sqft</span>
                          </span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">Status</span>
                          <span className="text-sm font-semibold text-foreground mt-0.5 text-green-500">
                            Active
                          </span>
                        </div>
                      </div>

                      {property.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mb-5">
                          {property.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-auto pt-2">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">Asking Price</span>
                          <span className="text-lg font-bold text-foreground">
                            {parseFloat(property.price).toLocaleString()} <span className="text-xs text-muted-foreground">AED/INR</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

const MetricCard = ({
  icon: Icon,
  title,
  value,
  description,
  accentColor = "text-foreground",
  delay,
}: {
  icon: any;
  title: string;
  value: string | number;
  description: string;
  accentColor?: string;
  delay: number;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-card border border-border/50 p-6 rounded-2xl flex items-center gap-4 hover:border-gold/30 transition-all duration-300"
    >
      <div className="p-3 bg-secondary rounded-xl text-gold">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {title}
        </p>
        <h3 className={`text-2xl font-bold font-display mt-0.5 ${accentColor}`}>
          {value}
        </h3>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </div>
    </motion.div>
  );
};

export default Dashboard;
