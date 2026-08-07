import { useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Menu, X, Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate, useLocation } from "react-router-dom";
import { useDestination } from "@/context/DestinationContext"; // Import Hook
import { useAuth } from "@/context/AuthContext";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { destination, setDestination } = useDestination(); // Use Hook
  const { user, isAuthenticated, logout } = useAuth();
  
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleAction = (action: string) => {
    toast({
      title: "Coming Soon",
      description: `${action} functionality is currently under development.`,
    });
  };

  const isHome = location.pathname === "/";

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
        const element = document.querySelector(target);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <motion.div 
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <div className="w-10 h-10 rounded-xl gradient-gold flex items-center justify-center shadow-gold">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display text-xl md:text-2xl font-bold text-foreground">
              Zameen<span className="text-gold">X</span>
            </span>
          </motion.div>

          {/* Desktop Navigation */} 
          <nav className="hidden lg:flex items-center gap-8">
            <NavButton onClick={() => handleNavClick("/buy")} active={location.pathname === "/buy"}>
              Buy
            </NavButton>
            <NavButton onClick={() => handleNavClick("/rent")} active={location.pathname === "/rent"}>
              Rent
            </NavButton>
            <NavButton onClick={() => handleNavClick("/sell")} active={location.pathname === "/sell"}>
              Sell
            </NavButton>
            <NavButton onClick={() => handleNavClick("/lease")} active={location.pathname === "/lease"}>
              Lease
            </NavButton>
            <NavButton onClick={() => handleNavClick("#how-it-works")}>How it Works</NavButton>
            {user?.role === "owner" && (
              <NavButton onClick={() => handleNavClick("/owner/dashboard")} active={location.pathname === "/owner/dashboard"}>
                Dashboard
              </NavButton>
            )}
            {user?.role === "tenant" && (
              <NavButton onClick={() => handleNavClick("/tenant/dashboard")} active={location.pathname === "/tenant/dashboard"}>
                Dashboard
              </NavButton>
            )}
            {user?.role === "admin" && (
              <NavButton onClick={() => handleNavClick("/admin/dashboard")} active={location.pathname === "/admin/dashboard"}>
                Dashboard
              </NavButton>
            )}
          </nav>

          {/* Destination Toggle & CTA */}
          <LayoutGroup>
            <div className="hidden md:flex items-center gap-4">
              <AnimatePresence mode="popLayout" initial={false}>
                {!isHome && (
                  <motion.div
                    layout
                    initial={{ width: 0, opacity: 0, scale: 0.8 }}
                    animate={{ width: "auto", opacity: 1, scale: 1 }}
                    exit={{ width: 0, opacity: 0, scale: 0.8 }}
                    transition={{ 
                      type: "spring", 
                      stiffness: 400, 
                      damping: 30,
                      opacity: { duration: 0.2 } 
                    }}
                    className="overflow-hidden whitespace-nowrap origin-right"
                  >
                    <div className="flex items-center bg-secondary rounded-full p-1">
                      <button
                        onClick={() => setDestination("india")}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors duration-300 flex items-center gap-2 ${
                          destination === "india"
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <span className="text-lg">🇮🇳</span>
                        India
                      </button>
                      <button
                        onClick={() => setDestination("dubai")}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors duration-300 flex items-center gap-2 ${
                          destination === "dubai"
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <span className="text-lg">🇦🇪</span>
                        Dubai
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div layout className="flex gap-4 items-center">
                {isAuthenticated ? (
                  <>
                    <div className="text-xs text-muted-foreground flex flex-col items-end">
                      <span className="font-medium text-foreground">{user?.email}</span>
                      <span className="text-[10px] text-gold uppercase font-semibold">{user?.role}</span>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => { logout(); navigate("/"); }}>
                      Log out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="outline" size="sm" onClick={() => navigate("/login")}>
                      Log in
                    </Button>
                    <Button variant="gold" size="sm" onClick={() => handleAction("Get Started")}>
                      Get Started
                    </Button>
                  </>
                )}
              </motion.div>
            </div>
          </LayoutGroup>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X className="w-6 h-6 text-foreground" />
            ) : (
              <Menu className="w-6 h-6 text-foreground" />
            )}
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
            className="lg:hidden bg-background border-t border-border"
          >
            <div className="container mx-auto px-4 py-6 space-y-4">
              <nav className="flex flex-col gap-2">
                <MobileNavButton onClick={() => handleNavClick("/buy")}>Buy</MobileNavButton>
                <MobileNavButton onClick={() => handleNavClick("/rent")}>Rent</MobileNavButton>
                <MobileNavButton onClick={() => handleNavClick("/sell")}>Sell</MobileNavButton>
                <MobileNavButton onClick={() => handleNavClick("/lease")}>Lease</MobileNavButton>
                <MobileNavButton onClick={() => handleNavClick("#how-it-works")}>How it Works</MobileNavButton>
                {user?.role === "owner" && (
                  <MobileNavButton onClick={() => handleNavClick("/owner/dashboard")}>Dashboard</MobileNavButton>
                )}
                {user?.role === "tenant" && (
                  <MobileNavButton onClick={() => handleNavClick("/tenant/dashboard")}>Dashboard</MobileNavButton>
                )}
                {user?.role === "admin" && (
                  <MobileNavButton onClick={() => handleNavClick("/admin/dashboard")}>Dashboard</MobileNavButton>
                )}
              </nav>

              {!isHome && (
                <div className="flex items-center bg-secondary rounded-full p-1 w-fit">
                  <button
                    onClick={() => setDestination("india")}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors duration-300 flex items-center gap-2 ${
                      destination === "india"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span className="text-lg">🇮🇳</span>
                    India
                  </button>
                  <button
                    onClick={() => setDestination("dubai")}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors duration-300 flex items-center gap-2 ${
                      destination === "dubai"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span className="text-lg">🇦🇪</span>
                    Dubai
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-3 pt-4">
                {isAuthenticated ? (
                  <>
                    <div className="text-sm text-foreground px-4 py-2 bg-secondary/50 rounded-lg">
                      <div className="font-semibold">{user?.email}</div>
                      <div className="text-xs text-gold uppercase">{user?.role}</div>
                    </div>
                    <Button variant="outline" className="w-full" onClick={() => { logout(); setIsMenuOpen(false); navigate("/"); }}>
                      Log out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="outline" className="w-full" onClick={() => navigate("/login")}>
                      Log in
                    </Button>
                    <Button variant="gold" className="w-full" onClick={() => handleAction("Get Started")}>
                      Get Started
                    </Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

// ... NavButton and MobileNavButton components remain the same ...
const NavButton = ({ onClick, children, active }: { onClick: () => void; children: React.ReactNode; active?: boolean }) => {
  return (
    <button
      onClick={onClick}
      className={`text-sm font-medium transition-colors relative group cursor-pointer ${
        active ? "text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
      <span className={`absolute -bottom-1 left-0 h-0.5 bg-gold transition-all duration-300 ${active ? "w-full" : "w-0 group-hover:w-full"}`} />
    </button>
  );
};

const MobileNavButton = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => {
  return (
    <button
      onClick={onClick}
      className="w-full text-left px-4 py-3 text-base font-medium text-foreground hover:bg-secondary rounded-lg transition-colors cursor-pointer"
    >
      {children}
    </button>
  );
};

export default Header;