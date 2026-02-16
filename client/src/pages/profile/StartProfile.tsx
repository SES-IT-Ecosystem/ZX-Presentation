import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const StartProfile = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto py-16 px-4 text-center">
      <h1 className="text-3xl font-bold mb-4">
        Let’s build your rental profile
      </h1>

      <p className="text-muted-foreground mb-8">
        Tell us your requirements and we’ll find the best properties for you.
      </p>

      <Button size="lg" onClick={() => navigate("/profile/tenant")}>
        Start
      </Button>
    </div>
  );
};

export default StartProfile;
