import { createContext, useContext } from "react";
import type { UserProfile } from "../data/MockProfile";

type UserContextValue = {
  user: UserProfile;
  setUser: (user: UserProfile) => void;
};
export const UserContext = createContext<UserContextValue | null>(null);

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used inside <UserProvider>");
  }
  return context;
}
