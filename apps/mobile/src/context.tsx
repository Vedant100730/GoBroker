import { createContext, useContext, type PropsWithChildren } from 'react';
import type { AppSession } from './navigation/types';

type AppContextValue = {
  session: AppSession | null;
  setSession: (session: AppSession | null) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({
  value,
  children,
}: PropsWithChildren<{ value: AppContextValue }>) {
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppSession() {
  const value = useContext(AppContext);
  if (!value) throw new Error('App session is not available.');
  return value;
}
