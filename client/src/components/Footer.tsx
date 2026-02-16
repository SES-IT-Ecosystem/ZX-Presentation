import { Building2, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground">
      {/* CTA Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="bg-gradient-to-r from-gold/20 to-gold/10 rounded-3xl p-8 md:p-12 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Ready to Find Your Dream Property?
          </h2>
          <p className="text-primary-foreground/70 mb-8 max-w-2xl mx-auto">
            Join thousands of satisfied customers who found their perfect home with ZameenX's transparent and reliable platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="gold" size="xl">
              Get Started Free
            </Button>
            <Button variant="heroOutline" size="xl">
              Contact Sales
            </Button>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="border-t border-primary-foreground/10">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
            {/* Brand */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-xl gradient-gold flex items-center justify-center shadow-gold">
                  <Building2 className="w-5 h-5 text-primary" />
                </div>
                <span className="font-display text-2xl font-bold">
                  Zameen<span className="text-gold">X</span>
                </span>
              </div>
              <p className="text-primary-foreground/60 mb-6 max-w-sm">
                Hassle-free, transparent, and reliable property platform for rent, buy, sell, and lease across India and Dubai.
              </p>
              <div className="flex gap-4">
                <SocialLink icon={Facebook} href="#" />
                <SocialLink icon={Twitter} href="#" />
                <SocialLink icon={Instagram} href="#" />
                <SocialLink icon={Linkedin} href="#" />
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-3">
                <FooterLink href="#">Buy Property</FooterLink>
                <FooterLink href="#">Rent Property</FooterLink>
                <FooterLink href="#">Sell Property</FooterLink>
                <FooterLink href="#">Lease Property</FooterLink>
                <FooterLink href="#">How it Works</FooterLink>
              </ul>
            </div>

            {/* Locations */}
            <div>
              <h4 className="font-semibold mb-4">Locations</h4>
              <ul className="space-y-3">
                <FooterLink href="#">🇮🇳 Mumbai</FooterLink>
                <FooterLink href="#">🇮🇳 Delhi NCR</FooterLink>
                <FooterLink href="#">🇮🇳 Bangalore</FooterLink>
                <FooterLink href="#">🇦🇪 Dubai Marina</FooterLink>
                <FooterLink href="#">🇦🇪 Downtown Dubai</FooterLink>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold mb-4">Contact Us</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-primary-foreground/60">
                  <Mail className="w-4 h-4" />
                  <span className="text-sm">hello@zameenx.com</span>
                </li>
                <li className="flex items-center gap-2 text-primary-foreground/60">
                  <Phone className="w-4 h-4" />
                  <span className="text-sm">+91 98765 43210</span>
                </li>
                <li className="flex items-start gap-2 text-primary-foreground/60">
                  <MapPin className="w-4 h-4 mt-0.5" />
                  <span className="text-sm">Mumbai, India & Dubai, UAE</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-primary-foreground/10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-primary-foreground/50 text-sm">
              © 2024 ZameenX. All rights reserved.
            </p>
            <div className="flex gap-6">
              <a href="#" className="text-primary-foreground/50 text-sm hover:text-primary-foreground transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-primary-foreground/50 text-sm hover:text-primary-foreground transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-primary-foreground/50 text-sm hover:text-primary-foreground transition-colors">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

const SocialLink = ({ icon: Icon, href }: { icon: any; href: string }) => (
  <a
    href={href}
    className="w-10 h-10 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-gold hover:text-primary transition-all duration-300"
  >
    <Icon className="w-5 h-5" />
  </a>
);

const FooterLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <li>
    <a
      href={href}
      className="text-primary-foreground/60 hover:text-gold transition-colors text-sm"
    >
      {children}
    </a>
  </li>
);

export default Footer;
