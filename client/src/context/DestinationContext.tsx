import React, { createContext, useContext, useState, useEffect } from "react";

type Destination = "india" | "dubai";

interface DestinationContextType {
  destination: Destination;
  setDestination: (dest: Destination) => void;
}

const DestinationContext = createContext<DestinationContextType | undefined>(undefined);

export const DestinationProvider = ({ children }: { children: React.ReactNode }) => {
  const [destination, setDestination] = useState<Destination>("india");

  // This effect updates the HTML/Body attribute whenever destination changes
  useEffect(() => {
    const root = document.documentElement;
    if (destination === "dubai") {
      root.setAttribute("data-theme", "dubai");
    } else {
      root.removeAttribute("data-theme");
    }
  }, [destination]);

  return (
    <DestinationContext.Provider value={{ destination, setDestination }}>
      {children}
    </DestinationContext.Provider>
  );
};

export const useDestination = () => {
  const context = useContext(DestinationContext);
  if (context === undefined) {
    throw new Error("useDestination must be used within a DestinationProvider");
  }
  return context;
};