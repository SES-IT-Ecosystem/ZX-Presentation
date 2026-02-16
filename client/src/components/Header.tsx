import { useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Menu, X, Building2, Search } from "lucide-react"; // Added Search icon
import { useToast } from "@/hooks/use-toast";
import { useNavigate, useLocation } from "react-router-dom";
import { useDestination } from "@/context/DestinationContext";
import { useAuth } from "@/context/AuthContext";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { destination, setDestination } = useDestination();
  const { user, isAuthenticated, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === "/";

  const handleAction = (action: string) => {
    toast({
      title: "Coming Soon",
      description: `${action} functionality is under development.`,
    });
  };

  const handleNavClick = (target: string) => {
    setIsMenuOpen(false);

    if (target.startsWith("/")) {
      navigate(target);
      return;
    }

    if (target.startsWith("#")) {
      if (!isHome) {
        navigate(`/${target}`);
      } else {
        const el = document.querySelector(target);
        el?.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">

          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <div className="w-10 h-10 rounded-xl gradient-gold flex items-center justify-center shadow-gold">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display text-xl md:text-2xl font-bold">
              Zameen<span className="text-gold">X</span>
            </span>
          </motion.div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            <NavButton onClick={() => handleNavClick("/buy")} active={location.pathname === "/buy"}>Buy</NavButton>
            
            {/* ✅ UPDATED: Rent now points to Marketplace */}
            <NavButton 
              onClick={() => handleNavClick("/marketplace")} 
              active={location.pathname === "/marketplace"}
            >
              Rent
            </NavButton>

            <NavButton onClick={() => handleNavClick("/sell")} active={location.pathname === "/sell"}>Sell</NavButton>
            <NavButton onClick={() => handleNavClick("/lease")} active={location.pathname === "/lease"}>Lease</NavButton>
            <NavButton onClick={() => handleNavClick("#how-it-works")}>How it Works</NavButton>
          </nav>

          {/* Destination + Auth (Desktop) */}
          <LayoutGroup>
            <div className="hidden md:flex items-center gap-4">

              {/* ✅ NEW: Find Homes Button */}
              <Button 
                variant="default" 
                size="sm" 
                className="bg-green-600 hover:bg-green-700 text-white"
                onClick={() => navigate("/marketplace")}
              >
                <Search className="w-4 h-4 mr-2" /> Find Homes
              </Button>

              <AnimatePresence>
                {!isHome && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex items-center bg-secondary rounded-full p-1"
                  >
                    <DestinationButton
                      active={destination === "india"}
                      onClick={() => setDestination("india")}
                      label="India"
                      flag="🇮🇳"
                    />
                    <DestinationButton
                      active={destination === "dubai"}
                      onClick={() => setDestination("dubai")}
                      label="Dubai"
                      flag="🇦🇪"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {!isAuthenticated ? (
                <Button variant="outline" size="sm" onClick={() => navigate("/login")}>
                  Log in
                </Button>
              ) : (
                <>
                  <Button variant="outline" size="sm" onClick={() => navigate("/profile")}>
                    Hi, {user?.email.split("@")[0]}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      logout();
                      navigate("/");
                    }}
                  >
                    Logout
                  </Button>
                </>
              )}
              
              {isAuthenticated && user?.role === "owner" && (
                <Button variant="outline" size="sm" onClick={() => navigate("/owner")}>
                  Owner Dashboard
                </Button>
              )}
            </div>
          </LayoutGroup>

          {/* Mobile Menu Toggle */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-secondary"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-background border-t"
          >
            <div className="container mx-auto px-4 py-6 space-y-4">

              <nav className="flex flex-col gap-2">
                <MobileNavButton onClick={() => handleNavClick("/buy")}>Buy</MobileNavButton>
                
                {/* ✅ UPDATED Mobile Rent Link */}
                <MobileNavButton onClick={() => handleNavClick("/marketplace")}>Rent (Find Homes)</MobileNavButton>
                
                <MobileNavButton onClick={() => handleNavClick("/sell")}>Sell</MobileNavButton>
                <MobileNavButton onClick={() => handleNavClick("/lease")}>Lease</MobileNavButton>
                <MobileNavButton onClick={() => handleNavClick("#how-it-works")}>How it Works</MobileNavButton>
              </nav>

              {!isAuthenticated ? (
                <>
                  <Button className="w-full" onClick={() => navigate("/login")}>Log in</Button>
                  <Button variant="gold" className="w-full" onClick={() => handleAction("Get Started")}>
                    Get Started
                  </Button>
                </>
              ) : (
                <div className="pt-4 border-t space-y-2">
                  <MobileNavButton onClick={() => navigate("/profile")}>Profile</MobileNavButton>
                  <MobileNavButton onClick={() => navigate("/marketplace")}>Marketplace</MobileNavButton>
                  <MobileNavButton
                    onClick={() => {
                      logout();
                      navigate("/");
                    }}
                  >
                    Logout
                  </MobileNavButton>
                </div>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

/* ----------------- Helpers (Unchanged) ----------------- */

const NavButton = ({
  onClick,
  children,
  active,
}: {
  onClick: () => void;
  children: React.ReactNode;
  active?: boolean;
}) => (
  <button
    onClick={onClick}
    className={`relative text-sm font-medium ${
      active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
    }`}
  >
    {children}
    <span
      className={`absolute -bottom-1 left-0 h-0.5 bg-gold transition-all ${
        active ? "w-full" : "w-0 group-hover:w-full"
      }`}
    />
  </button>
);

const MobileNavButton = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    onClick={onClick}
    className="w-full text-left px-4 py-3 rounded-lg hover:bg-secondary"
  >
    {children}
  </button>
);

const DestinationButton = ({
  active,
  onClick,
  label,
  flag,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  flag: string;
}) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-full text-sm flex items-center gap-2 ${
      active
        ? "bg-primary text-primary-foreground"
        : "text-muted-foreground hover:text-foreground"
    }`}
  >
    <span>{flag}</span>
    {label}
  </button>
);

export default Header;