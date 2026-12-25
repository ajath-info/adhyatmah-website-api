'use client';
import { createContext, useContext } from 'react';

// Carries data fetched by a server layout down to a client page so the page's
// first render (on the server and during hydration) already has it. Used by
// pages that load their data in useEffect and would otherwise ship an empty
// "Loading..." shell to search engines.
const InitialDataContext = createContext(undefined);

export function InitialDataProvider({ value, children }) {
  return <InitialDataContext.Provider value={value}>{children}</InitialDataContext.Provider>;
}

export function useInitialData() {
  return useContext(InitialDataContext);
}
