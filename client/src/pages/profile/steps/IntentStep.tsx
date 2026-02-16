import { Button } from "@/components/ui/button";

const IntentStep = ({ onNext }: { onNext: () => void }) => {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">
        What are you looking for?
      </h2>

      <div className="grid grid-cols-2 gap-4">
        <Button variant="outline" onClick={onNext}>
          Rent
        </Button>
        <Button variant="outline" onClick={onNext}>
          Lease
        </Button>
      </div>
    </div>
  );
};

export default IntentStep;
