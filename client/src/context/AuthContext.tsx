import { createContext, useContext, useEffect, useState } from "react";
import { decodeJwt } from "@/lib/jwt";

// ✅ Define and Export the Role Type
export type UserRole = "tenant" | "owner" | "admin";

type User = {
  id: number;
  email: string;
  role: UserRole; // ✅ Apply strict typing here
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  login: (data: { token: string; user: User }) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) return;

    try {
      const payload = decodeJwt(token);
      // ✅ Validate or Cast the role from the token
      if (payload && payload.role) {
        setUser({
          id: payload.id,
          email: payload.email,
          role: payload.role as UserRole, // Cast to specific type
        });
      }
    } catch (error) {
      console.error("Failed to decode token", error);
      localStorage.removeItem("access_token");
    }
  }, []);

  const login = ({ token, user }: { token: string; user: User }) => {
    localStorage.setItem("access_token", token);
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};