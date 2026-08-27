import { useState, useEffect } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Menu, X, Sun, Moon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate, useLocation } from "react-router-dom";
import { useDestination } from "@/context/DestinationContext"; // Import Hook
import { useAuth } from "@/context/AuthContext";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { destination, setDestination } = useDestination(); // Use Hook
  const { user, isAuthenticated, logout } = useAuth();

  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("jameenx-theme");
    if (saved === "light" || saved === "dark") return saved;
    return document.documentElement.classList.contains("light") ? "light" : "dark";
  });

  useEffect(() => {
    const saved = localStorage.getItem("jameenx-theme") || "dark";
    if (saved === "light") {
      document.documentElement.classList.add("light");
      setTheme("light");
    } else {
      document.documentElement.classList.remove("light");
      setTheme("dark");
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("jameenx-theme", nextTheme);
    if (nextTheme === "light") {
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
    }
  };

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
        <div className="relative flex items-center justify-center h-16 md:h-20">
          {/* Logo */}
          <motion.div
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-white shadow-gold flex items-center justify-center p-1">
              <img src="/JX_logo.jpeg" alt="JameenX Logo" className="w-full h-full object-contain" />
            </div>
            <span className="font-display text-xl md:text-2xl font-bold text-foreground">
              Jameen<span className="text-gold">X</span>
            </span>
          </motion.div>

          {/* Desktop Navigation */}
          {/* <nav className="hidden lg:flex items-center gap-8">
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

            {user?.role === "admin" && (
              <NavButton onClick={() => handleNavClick("/admin/dashboard")} active={location.pathname === "/admin/dashboard"}>
                Dashboard
              </NavButton>
            )}
            {user?.role === "user" && (
              <>
                <NavButton onClick={() => handleNavClick("/owner/dashboard")} active={location.pathname === "/owner/dashboard"}>
                  Owner Console
                </NavButton>
                <NavButton onClick={() => handleNavClick("/tenant/dashboard")} active={location.pathname === "/tenant/dashboard"}>
                  Tenant Console
                </NavButton>
              </>
            )}
          </nav> */}

          {/* Destination Toggle & CTA */}
          <LayoutGroup>
            <div className="absolute right-4 hidden md:flex items-center gap-4">


              <motion.div layout className="flex gap-4 items-center">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  className="w-9 h-9 text-muted-foreground hover:text-foreground rounded-full"
                  title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
                >
                  {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </Button>
                {isAuthenticated ? (
                  <>
                    <div className="text-xs text-muted-foreground flex flex-col items-end">
                      {user?.name && <span className="font-bold text-foreground">{user?.name}</span>}
                      {/* <span className="text-muted-foreground">{user?.email}</span> */}
                      <span className="text-[10px] text-gold uppercase font-semibold">{user?.role}</span>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => { logout(); navigate("/"); }}>
                      Log out
                    </Button>
                  </>
                ) : null}
              </motion.div>
            </div>
          </LayoutGroup>

          {/* Mobile Menu Button */}
          <button
            className="absolute right-4 lg:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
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

                {user?.role === "admin" && (
                  <MobileNavButton onClick={() => handleNavClick("/admin/dashboard")}>Dashboard</MobileNavButton>
                )}
                {user?.role === "user" && (
                  <>
                    <MobileNavButton onClick={() => handleNavClick("/owner/dashboard")}>Owner Console</MobileNavButton>
                    <MobileNavButton onClick={() => handleNavClick("/tenant/dashboard")}>Tenant Console</MobileNavButton>
                  </>
                )}
              </nav>



              <div className="flex flex-col gap-3 pt-4">
                <div className="flex items-center justify-between px-4 py-2 border border-border/50 rounded-lg">
                  <span className="text-sm font-medium text-foreground">Theme</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={toggleTheme}
                    className="flex items-center gap-2"
                  >
                    {theme === "light" ? (
                      <>
                        <Moon className="w-4 h-4" /> Dark Mode
                      </>
                    ) : (
                      <>
                        <Sun className="w-4 h-4" /> Light Mode
                      </>
                    )}
                  </Button>
                </div>
                {isAuthenticated ? (
                  <>
                    <div className="text-sm text-foreground px-4 py-2 bg-secondary/50 rounded-lg">
                      {user?.name && <div className="font-bold">{user?.name}</div>}
                      <div className="text-xs text-muted-foreground">{user?.email}</div>
                      <div className="text-[10px] text-gold uppercase font-semibold">{user?.role}</div>
                    </div>
                    <Button variant="outline" className="w-full" onClick={() => { logout(); setIsMenuOpen(false); navigate("/"); }}>
                      Log out
                    </Button>
                  </>
                ) : null}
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
      className={`text-sm font-medium transition-colors relative group cursor-pointer ${active ? "text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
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