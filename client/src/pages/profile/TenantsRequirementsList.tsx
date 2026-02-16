import { useQuery } from "@tanstack/react-query";

const fetchRequirements = async () => {
  const token = localStorage.getItem("access_token");

  const res = await fetch("http://localhost:4000/tenant-requirements/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
};

const TenantRequirementsList = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["tenant-requirements"],
    queryFn: fetchRequirements,
  });

  if (isLoading) return <p>Loading requirements...</p>;

  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-lg">Saved Requirements</h2>

      {data?.map((r: any) => (
        <div key={r.id} className="border rounded-lg p-4">
          <p>
            Budget: ₹{r.budget_min} – ₹{r.budget_max}
          </p>
          <p>Type: {r.property_type}</p>
        </div>
      ))}
    </div>
  );
};

export default TenantRequirementsList;
