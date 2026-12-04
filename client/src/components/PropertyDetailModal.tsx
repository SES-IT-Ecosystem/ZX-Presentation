"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { X, MapPin, Bed, Bath, Square, Building2, Phone, Mail, Calendar, Shield, Clock, Tag, DollarSign, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Property } from "@/lib/spreadsheet";
import { getStoredConfig } from "@/components/GoogleFormConfigModal";
import { toast } from "sonner";

interface PropertyDetailModalProps {
  property: Property | null;
  onClose: () => void;
}

export default function PropertyDetailModal({ property, onClose }: PropertyDetailModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [onClose]);

  if (!property) return null;

  const handleWhatsAppInquiry = () => {
    const config = getStoredConfig();
    const inquiryMsg = `*JameenX Property Inquiry*\n\n` +
      `*Property:* ${property.title}\n` +
      `*Location:* ${property.area || property.city}\n` +
      `*Address:* ${property.address || "Not specified"}\n` +
      `*Transaction:* ${property.transactionType}\n` +
      `*Category:* ${property.propertyCategory}\n` +
      `*Sub-Type:* ${property.propertySubType}\n` +
      `*Size:* ${property.sqftRange || `${property.sqft.toLocaleString()} ${property.sizeUnit}`}\n` +
      `*Rate:* ${property.rate || "Contact for info"}\n` +
      `*Price:* ${property.price} ${property.priceType}\n` +
      `*Furnishing:* ${property.furnishing || "Not specified"}\n` +
      `*Floor:* ${property.floorNumber || "N/A"} of ${property.totalFloors || "N/A"}\n` +
      `*Parking:* ${property.parking || "N/A"}\n` +
      `*Lease Term:* ${property.leaseTerm || "N/A"} years\n` +
      `*Lock-in:* ${property.lockinPeriod || "N/A"} years\n` +
      `*Escalation:* ${property.escalation || "N/A"}\n` +
      `*Power Backup:* ${property.powerBackup || "N/A"}\n` +
      `*Certifications:* ${property.certifications || "N/A"}\n\n` +
      `*Contact:* ${property.ownerName}\n` +
      `*Phone:* ${property.contactPhone}\n` +
      `*Email:* ${property.contactEmail}\n\n` +
      `*Description:* ${property.description}`;

    const waLink = `https://wa.me/${config.phone}?text=${encodeURIComponent(inquiryMsg)}`;
    toast.success("Opening WhatsApp...");
    window.open(waLink, "_blank");
  };

  const formatNumber = (num: string | number) => {
    const n = typeof num === "string" ? parseFloat(num) : num;
    return isNaN(n) ? String(num) : n.toLocaleString("en-IN");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-background rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image Gallery */}
        <div className="relative aspect-[16/9] overflow-hidden rounded-t-2xl bg-muted">
          {property.images.length > 0 ? (
            <img
              src={property.images[0]}
              alt={property.title}
              className="w-full h-full object-cover"
              onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"; }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted/50">
              <Building2 className="w-24 h-24 text-muted-foreground/50" />
            </div>
          )}
          
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-background/90 backdrop-blur-sm shadow-lg hover:bg-background transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>

          {/* Badges Overlay */}
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
            <Badge className="bg-primary text-primary-foreground capitalize">
              For {property.transactionType}
            </Badge>
            <Badge className="bg-blue-500/90 text-white">
              {property.propertySubType}
            </Badge>
            <Badge className="bg-secondary text-secondary-foreground">
              {property.propertyCategory}
            </Badge>
            {property.isVerified && (
              <Badge className="bg-gold/90 text-primary">
                Verified
              </Badge>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex-1">
              <h1 id="modal-title" className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                {property.title}
              </h1>
              <div className="mt-2 flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-5 h-5" />
                <span>{property.area || property.city}</span>
                {property.address && (
                  <>
                    <span className="mx-1">·</span>
                    <span>{property.address}</span>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-foreground">{property.price}</span>
              <span className="text-muted-foreground">{property.priceType}</span>
            </div>
          </div>

          {/* Description */}
          {property.description && (
            <div className="border-t border-b border-border py-4">
              <h3 className="font-semibold text-foreground mb-2">Description</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{property.description}</p>
            </div>
          )}

          {/* Highlights */}
          {property.highlights && (
            <div className="border-b border-border pb-4">
              <h3 className="font-semibold text-foreground mb-2">Key Highlights</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{property.highlights}</p>
            </div>
          )}

          {/* Specs Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {/* Size */}
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
              <Square className="w-5 h-5 text-gold" />
              <div>
                <p className="text-xs text-muted-foreground">Size</p>
                <p className="font-medium text-foreground">{property.sqftRange || `${formatNumber(property.sqft)} ${property.sizeUnit}`}</p>
              </div>
            </div>

            {/* BHK - only residential */}
            {(property.propertyCategory.toLowerCase().includes("residential") || property.beds > 0) && (
              <>
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                  <Bed className="w-5 h-5 text-gold" />
                  <div>
                    <p className="text-xs text-muted-foreground">BHK</p>
                    <p className="font-medium text-foreground">{property.beds || "N/A"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                  <Bath className="w-5 h-5 text-gold" />
                  <div>
                    <p className="text-xs text-muted-foreground">Bathrooms</p>
                    <p className="font-medium text-foreground">{property.baths || "N/A"}</p>
                  </div>
                </div>
              </>
            )}

            {/* Floor */}
            {(property.floorNumber || property.totalFloors) && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                <Building2 className="w-5 h-5 text-gold" />
                <div>
                  <p className="text-xs text-muted-foreground">Floor</p>
                  <p className="font-medium text-foreground">
                    {property.floorNumber ? `${property.floorNumber}${property.totalFloors ? ` of ${property.totalFloors}` : ""}` : "N/A"}
                  </p>
                </div>
              </div>
            )}

            {/* Parking */}
            {property.parking && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                <Square className="w-5 h-5 text-gold" />
                <div>
                  <p className="text-xs text-muted-foreground">Parking</p>
                  <p className="font-medium text-foreground">{property.parking}</p>
                </div>
              </div>
            )}

            {/* Furnishing */}
            {property.furnishing && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                <Tag className="w-5 h-5 text-gold" />
                <div>
                  <p className="text-xs text-muted-foreground">Furnishing</p>
                  <p className="font-medium text-foreground">{property.furnishing}</p>
                </div>
              </div>
            )}

            {/* Lease Term */}
            {property.leaseTerm && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                <Calendar className="w-5 h-5 text-gold" />
                <div>
                  <p className="text-xs text-muted-foreground">Lease Term</p>
                  <p className="font-medium text-foreground">{property.leaseTerm} years</p>
                </div>
              </div>
            )}

            {/* Lock-in */}
            {property.lockinPeriod && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                <Shield className="w-5 h-5 text-gold" />
                <div>
                  <p className="text-xs text-muted-foreground">Lock-in</p>
                  <p className="font-medium text-foreground">{property.lockinPeriod} years</p>
                </div>
              </div>
            )}

            {/* Rate */}
            {property.rate && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                <DollarSign className="w-5 h-5 text-gold" />
                <div>
                  <p className="text-xs text-muted-foreground">Rate</p>
                  <p className="font-medium text-foreground">{property.rate}</p>
                </div>
              </div>
            )}
          </div>

          {/* Contact Info */}
          <div className="border-t border-border pt-4">
            <h3 className="font-semibold text-foreground mb-4">Contact Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                <FileText className="w-5 h-5 text-gold" />
                <div>
                  <p className="text-xs text-muted-foreground">Owner/Agent</p>
                  <p className="font-medium text-foreground">{property.ownerName}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                <Phone className="w-5 h-5 text-gold" />
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="font-medium text-foreground">{property.contactPhone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                <Mail className="w-5 h-5 text-gold" />
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="font-medium text-foreground">{property.contactEmail}</p>
                </div>
              </div>
            </div>

            {/* Verification Status */}
            <div className="mt-4 flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
              <Clock className="w-5 h-5 text-gold" />
              <div>
                <p className="text-xs text-muted-foreground">Listed</p>
                <p className="font-medium text-foreground">{property.createdAt} ({property.daysActive} days ago)</p>
              </div>
              {property.isVerified && (
                <>
                  <div className="w-px h-8 bg-border mx-2" />
                  <div className="flex items-center gap-2 text-emerald-600">
                    <Shield className="w-4 h-4" />
                    <span className="text-sm font-medium">Verified Property</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-border">
            <Button
              onClick={handleWhatsAppInquiry}
              className="flex-1 bg-gold text-primary-foreground hover:bg-gold-light font-semibold py-3"
              size="lg"
            >
              <Phone className="w-5 h-5 mr-2" />
              Inquire on WhatsApp
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 py-3"
              size="lg"
            >
              Close
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}