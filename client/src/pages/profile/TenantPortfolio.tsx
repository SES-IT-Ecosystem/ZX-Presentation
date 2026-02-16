import { useAuth } from "@/context/AuthContext";
import TenantRequirementsForm from "./TenantRequirementsForm";
import TenantRequirementsList from "./TenantsRequirementsList";

const TenantPortfolio = () => {
  const { user } = useAuth();

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">
          Welcome, {user?.email.split("@")[0]}
        </h1>
        <p className="text-muted-foreground">
          Build your rental requirements and track matching properties
        </p>
      </div>

      {/* Step 1: Create / Update Requirement */}
      <TenantRequirementsForm />

      {/* Step 2: View Saved Requirements */}
      <TenantRequirementsList />
    </div>
  );
};

export default TenantPortfolio;
