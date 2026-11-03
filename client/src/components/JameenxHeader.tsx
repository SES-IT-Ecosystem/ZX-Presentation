import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, MessageCircle, Menu, X, ArrowUpRight, Building2, MapPin } from "lucide-react";

export const BRAND_PHONE = "7702688776";
export const BRAND_PHONE_DISPLAY = "+91 77026 88776";
export const WHATSAPP_LINK = `https://wa.me/917702688776?text=${encodeURIComponent(
  "Hello JameenX Realty, I would like to inquire about property listings."
)}`;

export default function JameenxHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-50 bg-[#0c0905]/95 backdrop-blur-md border-b border-[#c99a45]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo matching the banner */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#c99a45] via-[#ecce8e] to-[#a3792c] p-[2px] shadow-lg shadow-[#c99a45]/20">
            <div className="w-full h-full bg-[#0c0905] rounded-[10px] flex items-center justify-center">
              <span className="font-serif text-lg font-black text-[#ecce8e]">JX</span>
            </div>
          </div>
          <div>
            <div className="flex items-center">
              <span className="font-serif text-2xl font-black tracking-wider text-white">
                JAMEEN<span className="text-[#c99a45]">X</span>
              </span>
            </div>
            <p className="text-[9px] tracking-[0.35em] text-[#ecce8e]/90 font-medium uppercase -mt-1">
              REALTY
            </p>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-widest text-[#f4ecd8]/80">
          <button onClick={() => scrollTo("services")} className="hover:text-[#ecce8e] transition-colors">
            Services
          </button>
          <button onClick={() => scrollTo("listings")} className="hover:text-[#ecce8e] transition-colors">
            Properties
          </button>
          <button onClick={() => scrollTo("why-us")} className="hover:text-[#ecce8e] transition-colors">
            Why Us
          </button>
          <button onClick={() => scrollTo("contact")} className="hover:text-[#ecce8e] transition-colors">
            Contact
          </button>
        </nav>

        {/* CTA Phone Badge */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href={`tel:${BRAND_PHONE}`}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-[#c99a45]/40 bg-[#1a1207] hover:border-[#c99a45] text-white transition-all shadow-md group"
          >
            <div className="w-6 h-6 rounded-full bg-[#25D366] flex items-center justify-center text-white">
              <Phone className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-sm tracking-wide text-[#f4ecd8] group-hover:text-[#ecce8e]">
              {BRAND_PHONE}
            </span>
          </a>

          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#c99a45] to-[#ecce8e] text-[#0c0905] font-bold text-xs uppercase tracking-wider hover:opacity-95 transition-opacity"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            WhatsApp
          </a>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-[#ecce8e] hover:bg-[#1a1207] rounded-lg"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#0c0905] border-b border-[#c99a45]/30 px-6 py-5 space-y-4"
          >
            <div className="flex flex-col gap-3 text-sm uppercase tracking-widest text-[#f4ecd8]">
              <button onClick={() => scrollTo("services")} className="text-left py-2 hover:text-[#ecce8e]">
                Services
              </button>
              <button onClick={() => scrollTo("listings")} className="text-left py-2 hover:text-[#ecce8e]">
                Properties
              </button>
              <button onClick={() => scrollTo("why-us")} className="text-left py-2 hover:text-[#ecce8e]">
                Why Us
              </button>
              <button onClick={() => scrollTo("contact")} className="text-left py-2 hover:text-[#ecce8e]">
                Contact
              </button>
            </div>
            <div className="pt-3 border-t border-[#c99a45]/20 flex flex-col gap-2">
              <a
                href={`tel:${BRAND_PHONE}`}
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#c99a45] to-[#ecce8e] text-[#0c0905] font-bold text-sm tracking-wide"
              >
                <Phone className="w-4 h-4" /> Call {BRAND_PHONE}
              </a>
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#25D366] text-white font-bold text-sm"
              >
                <MessageCircle className="w-4 h-4 fill-current" /> WhatsApp Inquiry
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

