import React, { createContext, useContext, useEffect, useState } from "react";
import { Listing, bundledListings, withCover } from "../data/listings";
import { api } from "../lib/api";

interface ListingsState {
  listings: Listing[];
  loading: boolean;
}

const ListingsContext = createContext<ListingsState>({
  listings: [],
  loading: true,
});

export const ListingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<ListingsState>({
    listings: [],
    loading: true,
  });

  useEffect(() => {
    let current = true;
    api
      .listings()
      .then(({ listings }) => listings.map(withCover))
      .catch(() => bundledListings)
      .then((listings) => {
        if (current) setState({ listings, loading: false });
      });
    return () => {
      current = false;
    };
  }, []);

  return (
    <ListingsContext.Provider value={state}>{children}</ListingsContext.Provider>
  );
};

export const useListings = (): ListingsState => useContext(ListingsContext);
