import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DestinationProvider } from "@/context/DestinationContext"; // Import Context
import { AuthProvider } from "@/context/AuthContext";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Buy from "./pages/Buy";
import Rent from "./pages/Rent";
import Sell from "./pages/Sell";
import Lease from "./pages/Lease";
import Dashboard from "./pages/owner/Dashboard";
import TenantDashboard from "./pages/tenant/Dashboard";
import AdminPanel from "./pages/AdminPanel";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <DestinationProvider> {/* Add Provider Wrapper */}
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/buy" element={<Buy />} />
              <Route path="/rent" element={<Rent />} />
              <Route path="/sell" element={<Sell />} />
              <Route path="/lease" element={<Lease />} />
              <Route path="/owner/dashboard" element={<Dashboard />} />
              <Route path="/tenant/dashboard" element={<TenantDashboard />} />
              <Route path="admin/dashboard" element={<AdminPanel />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </DestinationProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;