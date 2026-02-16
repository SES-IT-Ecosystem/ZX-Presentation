import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const TenantRequirements = () => {
  const [form, setForm] = useState({
    property_type: "",
    budget_min: "",
    budget_max: "",
    locations: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-xl">
      <h1 className="text-2xl font-bold mb-6">Your Rental Preferences</h1>

      <div className="space-y-4 bg-card p-6 rounded-xl border">
        <div>
          <Label>Property Type</Label>
          <Input name="property_type" onChange={handleChange} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Min Budget</Label>
            <Input name="budget_min" type="number" onChange={handleChange} />
          </div>
          <div>
            <Label>Max Budget</Label>
            <Input name="budget_max" type="number" onChange={handleChange} />
          </div>
        </div>

        <div>
          <Label>Preferred Locations (comma separated)</Label>
          <Input name="locations" onChange={handleChange} />
        </div>

        <Button className="w-full">Save Preferences</Button>
      </div>
    </div>
  );
};

export default TenantRequirements;
