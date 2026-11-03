import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (target: string) => {
    setIsMenuOpen(false);
    navigate(target);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-lg border-b border-slate-800">
      <div className="container mx-auto px-4">
        <div className="relative flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
            <span className="font-serif text-2xl font-bold tracking-tight text-white">
              ZAMEEN<span className="text-amber-500">X</span>
            </span>
            <span className="hidden sm:inline-block text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Living OS
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            <NavButton active={location.pathname === "/living-profile"} onClick={() => handleNavClick("/living-profile")}>
              Profile Engine
            </NavButton>
            <NavButton active={location.pathname === "/rent-vs-buy"} onClick={() => handleNavClick("/rent-vs-buy")}>
              Rent vs Buy
            </NavButton>
            <NavButton active={location.pathname === "/marketplace"} onClick={() => handleNavClick("/marketplace")}>
              Verified Discovery
            </NavButton>
            <NavButton active={location.pathname === "/matchmaking"} onClick={() => handleNavClick("/matchmaking")}>
              Roommate Match
            </NavButton>
            <NavButton active={location.pathname === "/move-in"} onClick={() => handleNavClick("/move-in")}>
              Move-in & Escrow
            </NavButton>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/living-profile")}
              className="border-amber-500/40 text-amber-400 hover:bg-amber-500/10 text-xs"
            >
              My Living Score
            </Button>
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{user?.email}</span>
                <Button variant="ghost" size="sm" onClick={() => { logout(); navigate("/"); }}>
                  Log out
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                onClick={() => navigate("/login")}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs"
              >
                Sign In
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-slate-800 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6 text-white" /> : <Menu className="w-6 h-6 text-white" />}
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
            className="lg:hidden bg-slate-950 border-t border-slate-800"
          >
            <div className="container mx-auto px-4 py-6 space-y-3">
              <MobileNavButton onClick={() => handleNavClick("/living-profile")}>Living Profile Engine</MobileNavButton>
              <MobileNavButton onClick={() => handleNavClick("/rent-vs-buy")}>Rent vs Buy Decision Engine</MobileNavButton>
              <MobileNavButton onClick={() => handleNavClick("/marketplace")}>Verified Marketplace</MobileNavButton>
              <MobileNavButton onClick={() => handleNavClick("/matchmaking")}>Roommate Matchmaking</MobileNavButton>
              <MobileNavButton onClick={() => handleNavClick("/move-in")}>Move-in & Escrow Command Center</MobileNavButton>
              <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
                <Button onClick={() => { setIsMenuOpen(false); navigate("/living-profile"); }} className="w-full bg-amber-500 text-slate-950 font-semibold">
                  Open Living Profile
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

const NavButton = ({ children, onClick, active }: { children: React.ReactNode; onClick: () => void; active?: boolean }) => (
  <button
    onClick={onClick}
    className={`px-3 py-2 text-sm font-medium transition-colors ${
      active ? 'text-amber-400 font-semibold' : 'text-slate-300 hover:text-amber-400'
    }`}
  >
    {children}
  </button>
);

const MobileNavButton = ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => (
  <button
    onClick={onClick}
    className="w-full text-left py-2 text-sm font-medium text-slate-200 hover:text-amber-400 transition-colors"
  >
    {children}
  </button>
);

export default Header;
