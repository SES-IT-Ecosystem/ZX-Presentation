import React, { createContext, useContext, useEffect, useState } from "react";
import { Listing, bundledListings, withCover } from "../data/listings";
import { api } from "../lib/api";

interface ListingsState {
  listings: Listing[];
  loading: boolean;
}

/** The server puts the current listings in every page, so there is no wait. */
const embedded = (): Listing[] | null => {
  if (typeof document === "undefined") return null;
  try {
    const json = document.getElementById("jx-listings")?.textContent;
    return json ? (JSON.parse(json) as Listing[]).map(withCover) : null;
  } catch {
    return null;
  }
};

const ListingsContext = createContext<ListingsState>({
  listings: [],
  loading: true,
});

export const ListingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<ListingsState>(() => {
    const listings = embedded();
    return { listings: listings ?? [], loading: !listings };
  });

  useEffect(() => {
    if (!state.loading) return;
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
  }, [state.loading]);

  return (
    <ListingsContext.Provider value={state}>{children}</ListingsContext.Provider>
  );
};

export const useListings = (): ListingsState => useContext(ListingsContext);
