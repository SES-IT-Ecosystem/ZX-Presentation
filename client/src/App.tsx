import { Routes, Route } from "react-router-dom";
import Header from "@/components/Header";
import Index from "@/pages/Index";
import Login from "@/pages/Login";
import Buy from "@/pages/Buy";
import Rent from "@/pages/Rent";
import Sell from "@/pages/Sell";
import Lease from "@/pages/Lease";
import NotFound from "@/pages/NotFound";
import Profile from "@/pages/profile/Profile";
import StartProfile from "@/pages/profile/StartProfile";
import TenantProfile from "@/pages/profile/TenantPortfolio";
import TenantRequirements from "@/pages/TenantRequirements";
import ProtectedRoute from "@/components/ProtectedRoute";
import PublicOnlyRoute from "@/components/PublicOnlyRoute";
import RoleGuard from "@/guards/RoleGuard";
import TenantPortfolio from "@/pages/profile/TenantPortfolio";
import OwnerDashboard from "@/pages/owner/OwnerDashboard";
import OwnerProperties from "@/pages/owner/OwnerProperties";
import AddProperty from "@/pages/owner/AddProperty";
import OwnerRoute from "@/routes/OwnerRoutes";
import TenantRequirementsForm from "./pages/profile/TenantRequirementsForm";
import TenantDashboard from "./pages/owner/TenantDashboard";
import Marketplace from "./pages/Marketplace";
import Hero from "@/components/Hero";
import PropertyDetails from "./pages/PropertyDetails";

function App() {
  return (
    <>
      <Header />
      <main className="pt-20">
        <Routes>
          <Route path="/" element={<Index />} />

          {/* ✅ FIX: Hero is ONLY on the Home Page now */}
        <Route path="/" element={
          <>
            <Hero />
            {/* You can add other Home sections here (Features, Footer, etc.) */}
          </>
        } />

          {/* PUBLIC ONLY */}
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <Login />
              </PublicOnlyRoute>
            }
          />

          {/* PUBLIC */}
          <Route path="/buy" element={<Buy />} />
          <Route path="/rent" element={<Rent />} />
          <Route path="/sell" element={<Sell />} />
          <Route path="/lease" element={<Lease />} />

          {/* PROFILE ROOT */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* TENANT */}
          <Route
            path="/profile/tenant"
            element={
              <RoleGuard allowedRoles={["tenant"]}>
                <TenantPortfolio />
              </RoleGuard>
            }
          />

          <Route
            path="/profile/requirements"
            element={
              <RoleGuard allowedRoles={["tenant"]}>
                <TenantRequirements />
              </RoleGuard>
            }
          />

          <Route 
            path="/tenant-requirements" 
            element={
              <ProtectedRoute>
                <TenantRequirementsForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <TenantDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/marketplace"
            element={
              <ProtectedRoute>
                <Marketplace />
              </ProtectedRoute>
            }
          />

          {/* Route for Adding New */}
          <Route
            path="/tenant-requirements/add"
            element={<ProtectedRoute><TenantRequirementsForm /></ProtectedRoute>}
          />

          {/* Route for Editing (notice the :id) */}
          <Route
            path="/tenant-requirements/edit/:id"
            element={<ProtectedRoute><TenantRequirementsForm /></ProtectedRoute>}
          />

          {/* OWNER */}
          <Route
            path="/owner"
            element={
              <RoleGuard allowedRoles={["owner"]}>
                <OwnerDashboard />
              </RoleGuard>
            }
          />

          <Route
            path="/owner/properties"
            element={
              <RoleGuard allowedRoles={["owner"]}>
                <OwnerProperties />
              </RoleGuard>
            }
          />

          <Route
            path="/owner/add-property"
            element={
              <RoleGuard allowedRoles={["owner"]}>
                <AddProperty />
              </RoleGuard>
            }
          />

          <Route
            path="/properties/:id"
            element={<ProtectedRoute><PropertyDetails /></ProtectedRoute>}
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
