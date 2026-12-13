import { createContext, useContext } from "react";
import type { UserProfile } from "../hooks/userService";

type UserContextValue = {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  setUser: (user: UserProfile) => void;
  refetchUser: () => void;
};

export const UserContext = createContext<UserContextValue | null>(null);

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used inside <UserProvider>");
  }
  return context;
}
