import { useState } from "react";
import { getStoredConfig } from "./GoogleFormConfigModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, MessageSquare, Mail, Building2, Home, Key, Calculator, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface PropertyLeadFormProps {
  onSuccess?: (newAd: any) => void;
}

export default function PropertyLeadForm({ onSuccess }: PropertyLeadFormProps) {
  // Form States
  const [category, setCategory] = useState<string>("Commercial spaces for offices - Hyd");
  const [location, setLocation] = useState<string>("");
  const [size, setSize] = useState<string>("");
  const [rate, setRate] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Calculate dynamic total price
  const sizeNum = parseFloat(size) || 0;
  const rateNum = parseFloat(rate) || 0;
  const totalVal = sizeNum * rateNum;

  const resetForm = () => {
    setLocation("");
    setSize("");
    setRate("");
    setName("");
    setPhone("");
    setEmail("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!location || !size || !rate || !name || !phone || !email) {
      toast.error("Please fill in all the required fields.");
      return;
    }

    setIsSubmitting(true);
    const config = getStoredConfig();

    // 1. Submit to Google Form using CORS-friendly 'no-cors' fetch
    try {
      const formData = new URLSearchParams();
      formData.append(config.entryCategory, category);
      formData.append(config.entryLocation, location);
      formData.append(config.entrySize, size);
      formData.append(config.entryRate, rate);
      formData.append(config.entryName, name);
      formData.append(config.entryPhone, phone);
      formData.append(config.entryEmail, email);

      await fetch(config.formUrl, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      });

      toast.success("Google Form entry submitted successfully!");
    } catch (err) {
      console.error("Google Form Error:", err);
      toast.warning("Google Form submission attempted (network limits might apply)");
    }

    // 2. Prepare dynamic object for Local Storage "Digital Ads"
    const newAd = {
      id: Date.now().toString(),
      category,
      location,
      size: sizeNum,
      rate: rateNum,
      price: totalVal,
      contact: { name, phone, email },
      createdAt: new Date().toLocaleDateString(),
    };

    // Save locally
    const existingAds = JSON.parse(localStorage.getItem("jameenx_local_ads") || "[]");
    localStorage.setItem("jameenx_local_ads", JSON.stringify([newAd, ...existingAds]));

    if (onSuccess) {
      onSuccess(newAd);
    }

    // 3. Trigger WhatsApp Redirect with formatted text
    const whatsAppMessage = `*New Lead from JameenX.com*\n` +
      `---------------------------------\n` +
      `*Category:* ${category}\n` +
      `*Location:* ${location}\n` +
      `*Size:* ${size} Sq. Ft.\n` +
      `*Rate:* ₹${rate} / Sq. Ft.\n` +
      `*Estimated Value:* ₹${totalVal.toLocaleString("en-IN")}\n\n` +
      `*Client Details:*\n` +
      `*Name:* ${name}\n` +
      `*Phone:* ${phone}\n` +
      `*Email:* ${email}`;

    const waLink = `https://wa.me/${config.phone}?text=${encodeURIComponent(whatsAppMessage)}`;
    
    // 4. Trigger Email Mailto fallback
    const emailSubject = `JameenX Lead - ${category} in ${location}`;
    const emailBody = `Property Details:\n- Category: ${category}\n- Location: ${location}\n- Size: ${size} sq ft\n- Rate: INR ${rate}/sq ft\n\nClient Details:\n- Name: ${name}\n- Phone: ${phone}\n- Email: ${email}`;
    const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

    // Show success confirmation card/dialog & fire WhatsApp
    setIsSubmitting(false);
    resetForm();

    toast.success("Lead captured! Opening WhatsApp messenger...", {
      description: "Redirecting to WhatsApp to send detailed summary.",
    });

    // Short timeout to let notifications display before redirecting
    setTimeout(() => {
      window.open(waLink, "_blank");
    }, 1200);
  };

  return (
    <Card className="w-full glass-card border-gold/20 shadow-xl overflow-hidden relative">
      {/* Decorative background flare */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-2xl" />
      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-primary/20 rounded-full blur-2xl" />

      <CardHeader className="border-b border-border/40 bg-secondary/20 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gold/10 text-gold">
            <Building2 className="w-6 h-6 animate-pulse-slow" />
          </div>
          <div>
            <CardTitle className="text-xl md:text-2xl font-bold font-display text-gradient-gold">
              Submit Property & Lead
            </CardTitle>
            <CardDescription className="text-muted-foreground text-sm">
              Push properties straight to your Google Form and sync instantly with WhatsApp.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6 pt-6 relative z-10">
          {/* Section 1: Property Details */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-light">
              1. Property Specs
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category" className="text-sm font-medium text-foreground">
                  Requirement Category
                </Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id="category" className="bg-secondary/30 border-border text-foreground">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    <SelectItem value="Commercial spaces for offices - Hyd">
                      <span className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-gold" />
                        Commercial spaces for offices - Hyd
                      </span>
                    </SelectItem>
                    <SelectItem value="Residential flats for sale">
                      <span className="flex items-center gap-2">
                        <Home className="w-4 h-4 text-gold" />
                        Residential flats for sale
                      </span>
                    </SelectItem>
                    <SelectItem value="Residential flats for rent">
                      <span className="flex items-center gap-2">
                        <Key className="w-4 h-4 text-gold" />
                        Residential flats for rent
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location" className="text-sm font-medium">
                  Location / Area
                </Label>
                <Input
                  id="location"
                  placeholder="e.g. Gachibowli, Hyderabad"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                  className="bg-secondary/30 border-border text-foreground"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="size" className="text-sm font-medium">
                  Size (Sq. Ft.)
                </Label>
                <Input
                  id="size"
                  type="number"
                  placeholder="e.g. 1500"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  required
                  className="bg-secondary/30 border-border text-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rate" className="text-sm font-medium">
                  Rate per Sq. Ft. (₹)
                </Label>
                <Input
                  id="rate"
                  type="number"
                  placeholder="e.g. 60"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  required
                  className="bg-secondary/30 border-border text-foreground"
                />
              </div>

              {/* Dynamic Value Calculator Card */}
              <div className="sm:col-span-2 md:col-span-1 bg-secondary/20 border border-border/50 rounded-lg p-3 flex flex-col justify-center">
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calculator className="w-3.5 h-3.5 text-gold" />
                  Estimated Value
                </div>
                <div className="text-lg font-bold text-gold mt-1">
                  ₹ {totalVal.toLocaleString("en-IN")}
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Contact Details */}
          <div className="space-y-4 pt-4 border-t border-border/40">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-light">
              2. User & Lead Contact Info
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">
                  Your Full Name
                </Label>
                <Input
                  id="name"
                  placeholder="e.g. Neha Ji"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-secondary/30 border-border text-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium">
                  Phone / WhatsApp
                </Label>
                <Input
                  id="phone"
                  placeholder="e.g. +91 99999 99999"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="bg-secondary/30 border-border text-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="e.g. neha@jameenx.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-secondary/30 border-border text-foreground"
                />
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="bg-secondary/10 border-t border-border/40 p-6 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Connects directly to Google Sheets & WhatsApp</span>
          </div>

          <div className="flex w-full sm:w-auto gap-2">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 sm:flex-initial bg-gold text-primary-foreground hover:bg-gold-light hover:shadow-gold font-semibold shadow transition-all duration-300 py-5 px-6 gap-2"
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? "Submitting..." : "Submit to Form & WhatsApp"}
            </Button>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
