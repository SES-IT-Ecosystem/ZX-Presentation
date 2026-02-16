import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import TenantPreferenceList from "./TenantPreferenceList";

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-4">My Profile</h1>

      <div className="bg-card rounded-xl p-6 border space-y-2">
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Role:</strong> {user?.role}</p>

        <TenantPreferenceList />
          </div>
          <Button onClick={() => navigate("/tenant-requirements")}>
              Update Preferences
          </Button>

    </div>
  );
};

export default Profile;
