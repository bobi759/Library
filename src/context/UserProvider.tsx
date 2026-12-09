import { useCallback, useEffect, useState, type ReactNode } from "react";
import { mockUser, type UserProfile } from "../data/MockProfile";
import { userService } from "../hooks/userService";
import { UserContext } from "./UserContext";

export default function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<UserProfile>(mockUser);

  useEffect(() => {
    const controller = new AbortController();
    userService
      .getCurrentUser(controller.signal)
      .then((profile) => setUserState(profile))
      .catch(() => {
        // Keep fallback mockUser if API server is not running
      });

    return () => controller.abort();
  }, []);

  const setUser = useCallback((updated: UserProfile) => {
    setUserState(updated);
    userService
      .updateCurrentUser(updated)
      .then((saved) => setUserState(saved))
      .catch(() => {
        // Keep optimistic UI state if persistence fails
      });
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}
