import { useState } from "react";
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
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Upload, CheckCircle2, DollarSign, Clock, Shield } from "lucide-react";

const Sell = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      toast({
        title: "Listing Submitted Successfully",
        description: "Our verification team will contact you within 24 hours.",
      });
    }, 2000);
  };

  const features = [
    {
      icon: DollarSign,
      title: "Best Market Price",
      description: "Get the highest value for your property with our competitive bidding system."
    },
    {
      icon: Clock,
      title: "Quick Sale",
      description: "Average selling time of 24 days for verified listings in premium locations."
    },
    {
      icon: Shield,
      title: "Verified Buyers",
      description: "We screen all potential buyers to ensure serious inquiries only."
    }
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-grow pt-24 pb-16">
        <div className="container mx-auto px-4">
          
          {/* Hero / Header Section */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">
                Sell Your Property with <span className="text-gradient-gold">Confidence</span>
              </h1>
              <p className="text-lg text-muted-foreground">
                Join thousands of homeowners who trusted ZameenX to sell their properties. 
                Simple, transparent, and rewarding.
              </p>
            </motion.div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              {features.map((feature, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 + 0.2 }}
                  className="bg-card border border-border/50 p-6 rounded-2xl text-center hover:border-gold/30 transition-colors"
                >
                  <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4 text-gold">
                    <feature.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Listing Form */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="max-w-2xl mx-auto"
          >
            <div className="bg-card border border-border rounded-2xl shadow-lg overflow-hidden">
              <div className="p-6 md:p-8 border-b border-border">
                <h2 className="text-2xl font-display font-bold">List Your Property</h2>
                <p className="text-muted-foreground text-sm mt-1">Fill in the details below to get started.</p>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Property Title</Label>
                    <Input id="title" placeholder="e.g. Luxury 3BHK in Marina" required className="bg-secondary/50" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="type">Property Type</Label>
                    <Select required>
                      <SelectTrigger className="bg-secondary/50">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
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
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" placeholder="e.g. Downtown Dubai, UAE" required className="bg-secondary/50" />
                </div>

                {/* Price & Specs */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="price">Expected Price</Label>
                    <Input id="price" type="number" placeholder="0.00" required className="bg-secondary/50" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="beds">Bedrooms</Label>
                    <Input id="beds" type="number" placeholder="3" className="bg-secondary/50" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="area">Area (sqft)</Label>
                    <Input id="area" type="number" placeholder="1500" required className="bg-secondary/50" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Describe the key features of your property..." 
                    className="min-h-[120px] bg-secondary/50" 
                  />
                </div>

                {/* Image Upload Mock */}
                <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:bg-secondary/30 transition-colors cursor-pointer group">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3 group-hover:text-gold transition-colors" />
                  <p className="text-sm font-medium text-foreground">Click to upload images</p>
                  <p className="text-xs text-muted-foreground mt-1">SVG, PNG, JPG or GIF (max. 10MB)</p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-gold hover:bg-gold/90 text-primary-foreground font-semibold py-6 text-lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Submit Listing"}
                </Button>
                
                <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  No hidden fees. Cancel anytime.
                </p>
              </form>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Sell;