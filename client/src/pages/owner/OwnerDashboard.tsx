import { useNavigate } from "react-router-dom";

const OwnerDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Owner Dashboard</h1>

      <div className="space-y-2">
        <button onClick={() => navigate("/owner/add-property")}>
        Add Property
      </button>
      </div>

      <div className="space-y-2">
        <button onClick={() => navigate("/owner/properties")}>
          My Properties
        </button>
        </div>
    </div>
  );
};

export default OwnerDashboard;
