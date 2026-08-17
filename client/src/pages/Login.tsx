import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Mail, Lock, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // Google Login State
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleEmail, setGoogleEmail] = useState("");
  const [googleName, setGoogleName] = useState("");
  const [isCustomGoogle, setIsCustomGoogle] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate database lookup purely on the frontend
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    // Small delay to simulate API loading
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (cleanEmail === "neha.khan@sesit.in" && cleanPassword === "defaultadmin") {
      login("mock-jwt-token-admin", {
        id: 1,
        email: cleanEmail,
        name: "Neha Khan",
        role: "admin",
      });

      toast({
        title: "Logged in successfully",
        description: "Welcome to the JameenX Admin Console.",
      });

      // Redirect to the correct relative path
      window.location.href = "/admin/dashboard";
    } else {
      // Check registered users in local storage
      const existingStr = localStorage.getItem("jameenx_registered_users") || "[]";
      let usersList: any[] = [];
      try {
        usersList = JSON.parse(existingStr);
      } catch (e) {
        usersList = [];
      }

      const foundUser = usersList.find(u => u.email === cleanEmail && u.passwordHash === cleanPassword);
      if (foundUser) {
        login("mock-jwt-token-user", {
          id: Date.now(),
          email: cleanEmail,
          name: foundUser.name,
          role: "user"
        });

        toast({
          title: "Logged in successfully",
          description: `Welcome to JameenX, ${cleanEmail}.`,
        });

        // Redirect to tenant dashboard by default
        navigate("/tenant/dashboard");
      } else {
        toast({
          title: "Authentication Failed",
          description: "Invalid email or password. Please check your credentials.",
          variant: "destructive",
        });
      }
    }
    setIsLoading(false);
  };

  const handleGoogleLogin = () => {
    setShowGoogleModal(true);
    setIsCustomGoogle(false);
    setIsGoogleLoading(false);
  };

  const handleGoogleSelect = async (selectedName: string, selectedEmail: string) => {
    setIsGoogleLoading(true);
    // Simulated auth check delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    login("mock-jwt-google-token", {
      id: Date.now(),
      email: selectedEmail,
      name: selectedName,
      role: "user"
    });

    toast({
      title: "Logged in with Google",
      description: `Welcome to JameenX, ${selectedName}!`,
    });

    setShowGoogleModal(false);
    setIsGoogleLoading(false);
    navigate("/tenant/dashboard");
  };

  const handleCustomGoogleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleEmail || !googleName) return;
    
    setIsGoogleLoading(true);
    // Simulated auth check delay
    await new Promise((resolve) => setTimeout(resolve, 1200));

    login("mock-jwt-google-token", {
      id: Date.now(),
      email: googleEmail.trim().toLowerCase(),
      name: googleName.trim(),
      role: "user"
    });

    toast({
      title: "Logged in with Google",
      description: `Welcome to JameenX, ${googleName.trim()}!`,
    });

    setShowGoogleModal(false);
    setIsGoogleLoading(false);
    navigate("/tenant/dashboard");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 gradient-hero opacity-50" />
      <div className="absolute top-20 right-10 w-72 h-72 bg-gold/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-card border border-border/50 rounded-2xl shadow-xl overflow-hidden backdrop-blur-sm">
          <div className="p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <Link to="/" className="inline-flex items-center justify-center w-12 h-12 rounded-xl overflow-hidden bg-white shadow-gold mb-4 hover:scale-105 transition-transform p-1.5">
                <img src="/JX_logo.jpeg" alt="JameenX Logo" className="w-full h-full object-contain" />
              </Link>
              <h1 className="font-display text-2xl font-bold text-foreground">Welcome Back</h1>
              <p className="text-muted-foreground mt-2">Enter your credentials to access your account</p>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    className="pl-9 bg-secondary/50 border-border/50 focus:border-gold/50 transition-colors"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <a href="#" className="text-xs text-gold hover:underline">Forgot password?</a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-9 bg-secondary/50 border-border/50 focus:border-gold/50 transition-colors"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>

            {/* <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                </div>
              </div>
              <div className="mt-6">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full border-border hover:bg-secondary/40 font-semibold flex items-center justify-center gap-2 py-5"
                  onClick={handleGoogleLogin}
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                  Continue with Google
                </Button>
              </div>
            </div> */}
          </div>

          {/* <div className="bg-secondary/50 p-4 text-center border-t border-border/50">
              <p className="text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Link to="/register" className="text-gold font-medium hover:underline">
                  Register
                </Link>
              </p>
            </div> */}
          </div>

          <div className="text-center mt-6">
            <Link to="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
          </div>
        </motion.div>

        {/* Mock Google Login Modal */}
        <AnimatePresence>
          {showGoogleModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-card border border-border w-full max-w-sm rounded-2xl shadow-2xl p-6 relative overflow-hidden"
              >
                {/* Header with Google Logo */}
                <div className="text-center mb-6">
                  <svg className="h-6 w-6 mx-auto mb-2" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                  <h3 className="font-display text-lg font-bold text-foreground">Sign in with Google</h3>
                  <p className="text-muted-foreground text-xs mt-1">to continue to JameenX</p>
                </div>

                {isGoogleLoading ? (
                  <div className="flex flex-col items-center justify-center py-10 space-y-3">
                    <Loader2 className="w-8 h-8 animate-spin text-gold" />
                    <span className="text-xs text-muted-foreground">Connecting to Google...</span>
                  </div>
                ) : !isCustomGoogle ? (
                  <div className="space-y-4">
                    {/* Option 1: Hari Kiran Naik */}
                    <button
                      type="button"
                      onClick={() => handleGoogleSelect("Hari Kiran Naik", "harikiran@gmail.com")}
                      className="w-full flex items-center gap-3 p-3 bg-secondary/50 hover:bg-secondary border border-border/60 hover:border-gold/40 rounded-xl transition-all text-left"
                    >
                      <div className="w-8 h-8 rounded-full bg-gold/10 text-gold flex items-center justify-center font-bold text-sm">
                        HK
                      </div>
                      <div>
                        <div className="text-xs font-bold text-foreground">Hari Kiran Naik</div>
                        <div className="text-[10px] text-muted-foreground">harikiran@gmail.com</div>
                      </div>
                    </button>

                    {/* Option 2: Custom input trigger */}
                    <button
                      type="button"
                      onClick={() => setIsCustomGoogle(true)}
                      className="w-full flex items-center gap-3 p-3 bg-secondary/20 hover:bg-secondary/40 border border-dashed border-border hover:border-gold/30 rounded-xl transition-all text-left"
                    >
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center font-bold text-sm text-muted-foreground">
                        +
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-foreground">Use another account</div>
                        <div className="text-[10px] text-muted-foreground">Log in with any other email</div>
                      </div>
                    </button>

                    <div className="pt-4 border-t border-border flex justify-end">
                      <Button variant="ghost" size="sm" className="text-xs" onClick={() => setShowGoogleModal(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleCustomGoogleSubmit} className="space-y-3">
                    <div className="space-y-1">
                      <Label htmlFor="googleName" className="text-xs">Full Name</Label>
                      <Input
                        id="googleName"
                        placeholder="e.g. John Doe"
                        required
                        value={googleName}
                        onChange={(e) => setGoogleName(e.target.value)}
                        className="bg-secondary/50 h-9 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="googleEmail" className="text-xs">Google Email</Label>
                      <Input
                        id="googleEmail"
                        type="email"
                        placeholder="e.g. john@gmail.com"
                        required
                        value={googleEmail}
                        onChange={(e) => setGoogleEmail(e.target.value)}
                        className="bg-secondary/50 h-9 text-xs"
                      />
                    </div>

                    <div className="pt-2 flex justify-between gap-2">
                      <Button type="button" variant="ghost" size="sm" className="text-xs flex-1" onClick={() => setIsCustomGoogle(false)}>
                        Back
                      </Button>
                      <Button type="submit" variant="gold" size="sm" className="text-xs flex-1">
                        Sign in
                      </Button>
                    </div>
                  </form>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
  );
};

export default Login;