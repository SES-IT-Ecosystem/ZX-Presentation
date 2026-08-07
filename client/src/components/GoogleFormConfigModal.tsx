import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, HelpCircle, Save } from "lucide-react";
import { toast } from "sonner";

export interface GoogleFormConfig {
  formUrl: string;
  phone: string;
  entryCategory: string;
  entryLocation: string;
  entrySize: string;
  entryRate: string;
  entryName: string;
  entryPhone: string;
  entryEmail: string;
}

export const DEFAULT_CONFIG: GoogleFormConfig = {
  formUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfsCGpmQiz-QJCvtA1kHL7zSeWT88PTvvi88KegNwUKW4U_3A/viewform",
  phone: "918074655041",
  entryCategory: "entry.1000001",
  entryLocation: "entry.1000002",
  entrySize: "entry.1000003",
  entryRate: "entry.1000004",
  entryName: "entry.1000005",
  entryPhone: "entry.1000006",
  entryEmail: "entry.1000007",
};

export function getStoredConfig(): GoogleFormConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  const stored = localStorage.getItem("jameenx_google_form_config");
  if (!stored) return DEFAULT_CONFIG;
  try {
    return { ...DEFAULT_CONFIG, ...JSON.parse(stored) };
  } catch (e) {
    return DEFAULT_CONFIG;
  }
}

export function saveStoredConfig(config: GoogleFormConfig) {
  if (typeof window !== "undefined") {
    localStorage.setItem("jameenx_google_form_config", JSON.stringify(config));
  }
}

interface GoogleFormConfigModalProps {
  onSave?: (config: GoogleFormConfig) => void;
}

export default function GoogleFormConfigModal({ onSave }: GoogleFormConfigModalProps) {
  const [config, setConfig] = useState<GoogleFormConfig>(DEFAULT_CONFIG);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setConfig(getStoredConfig());
    }
  }, [isOpen]);

  const handleSave = () => {
    if (!config.formUrl) {
      toast.error("Please enter a Google Form response URL");
      return;
    }
    saveStoredConfig(config);
    if (onSave) {
      onSave(config);
    }
    toast.success("Configuration saved successfully!");
    setIsOpen(false);
  };

  const handleInputChange = (field: keyof GoogleFormConfig, value: string) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 border-gold/40 text-gold hover:bg-gold/10 hover:text-gold-light transition-all duration-300"
        >
          <Settings className="w-4 h-4" />
          <span>Configure API / Form</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto bg-card border-border/80 text-foreground selection:bg-gold/30">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold font-display text-gradient-gold flex items-center gap-2">
            Integration Settings
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Configure your custom Google Form Response URL, entry IDs, and WhatsApp target number to route leads.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 my-4">
          {/* Section 1: Form & WhatsApp Basics */}
          <div className="space-y-4 border-b border-border/50 pb-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-light">
              Destination Endpoints
            </h3>

            <div className="space-y-2">
              <Label htmlFor="formUrl" className="flex items-center gap-1.5 text-sm font-medium">
                Google Form Action URL
                <span className="text-xs text-muted-foreground">(Must end with /formResponse)</span>
              </Label>
              <Input
                id="formUrl"
                placeholder="https://docs.google.com/forms/d/e/.../formResponse"
                value={config.formUrl}
                onChange={(e) => handleInputChange("formUrl", e.target.value)}
                className="bg-secondary/40 border-border text-foreground focus:border-gold focus:ring-1 focus:ring-gold"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-1.5 text-sm font-medium">
                WhatsApp Notification Number
                <span className="text-xs text-muted-foreground">(Include country code, no space or +)</span>
              </Label>
              <Input
                id="phone"
                placeholder="919876543210"
                value={config.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                className="bg-secondary/40 border-border text-foreground focus:border-gold focus:ring-1 focus:ring-gold"
              />
            </div>
          </div>

          {/* Section 2: Form Field Mappings */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-light">
                Google Form entry Mappings
              </h3>
              <a
                href="https://github.com/learn-co-curriculum/react-google-form-submission"
                target="_blank"
                rel="noreferrer"
                className="text-xs text-gold/80 hover:text-gold-light flex items-center gap-1 transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                How to find entry IDs?
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="entryName" className="text-xs font-semibold">Client Name Input ID</Label>
                <Input
                  id="entryName"
                  placeholder="entry.1000005"
                  value={config.entryName}
                  onChange={(e) => handleInputChange("entryName", e.target.value)}
                  className="h-9 bg-secondary/20 text-xs border-border/80 focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="entryPhone" className="text-xs font-semibold">Client Phone Input ID</Label>
                <Input
                  id="entryPhone"
                  placeholder="entry.1000006"
                  value={config.entryPhone}
                  onChange={(e) => handleInputChange("entryPhone", e.target.value)}
                  className="h-9 bg-secondary/20 text-xs border-border/80 focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="entryEmail" className="text-xs font-semibold">Client Email Input ID</Label>
                <Input
                  id="entryEmail"
                  placeholder="entry.1000007"
                  value={config.entryEmail}
                  onChange={(e) => handleInputChange("entryEmail", e.target.value)}
                  className="h-9 bg-secondary/20 text-xs border-border/80 focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="entryCategory" className="text-xs font-semibold">Property Category Input ID</Label>
                <Input
                  id="entryCategory"
                  placeholder="entry.1000001"
                  value={config.entryCategory}
                  onChange={(e) => handleInputChange("entryCategory", e.target.value)}
                  className="h-9 bg-secondary/20 text-xs border-border/80 focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="entryLocation" className="text-xs font-semibold">Location Input ID</Label>
                <Input
                  id="entryLocation"
                  placeholder="entry.1000002"
                  value={config.entryLocation}
                  onChange={(e) => handleInputChange("entryLocation", e.target.value)}
                  className="h-9 bg-secondary/20 text-xs border-border/80 focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="entrySize" className="text-xs font-semibold">Size (sq ft) Input ID</Label>
                <Input
                  id="entrySize"
                  placeholder="entry.1000003"
                  value={config.entrySize}
                  onChange={(e) => handleInputChange("entrySize", e.target.value)}
                  className="h-9 bg-secondary/20 text-xs border-border/80 focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="entryRate" className="text-xs font-semibold">Rate per Sq. Ft. Input ID</Label>
                <Input
                  id="entryRate"
                  placeholder="entry.1000004"
                  value={config.entryRate}
                  onChange={(e) => handleInputChange("entryRate", e.target.value)}
                  className="h-9 bg-secondary/20 text-xs border-border/80 focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 mt-6">
          <Button
            variant="outline"
            onClick={() => setIsOpen(false)}
            className="border-border text-foreground hover:bg-muted"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="bg-gold text-primary-foreground hover:bg-gold-light hover:shadow-gold shadow-sm font-semibold flex items-center gap-1.5 transition-all duration-300"
          >
            <Save className="w-4 h-4" />
            Save Configuration
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
